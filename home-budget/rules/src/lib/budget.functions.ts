import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { and, asc, desc, eq, like, ne, sql } from "drizzle-orm";
import { db } from "#/db";
import { categories, expenses } from "#/db/schema";
import {
	CATEGORY_ERROR,
	type CategoryInput,
	type CategoryTotal,
	monthKey,
	type NewExpenseInput,
	normalizeCategory,
	pivotYear,
	previousMonth,
	validateCategory,
	validateNewExpense,
} from "#/lib/budget";

const sumAmount = sql<number>`coalesce(sum(${expenses.amount}), 0)`.mapWith(
	Number,
);

function countExpenses(datePrefix: string) {
	const row = db
		.select({ count: sql<number>`count(*)`.mapWith(Number) })
		.from(expenses)
		.where(like(expenses.date, `${datePrefix}-%`))
		.get();
	return row?.count ?? 0;
}

function monthTotal(year: number, month: number) {
	const row = db
		.select({ total: sumAmount })
		.from(expenses)
		.where(like(expenses.date, `${monthKey(year, month)}-%`))
		.get();
	return row?.total ?? 0;
}

export const getMonthSummary = createServerFn({ method: "GET" })
	.validator((data: { year: number; month: number }) => data)
	.handler(async ({ data }) => {
		const byCategory: CategoryTotal[] = db
			.select({
				categoryId: categories.id,
				name: categories.name,
				color: categories.color,
				total: sumAmount,
			})
			.from(expenses)
			.innerJoin(categories, eq(expenses.categoryId, categories.id))
			.where(like(expenses.date, `${monthKey(data.year, data.month)}-%`))
			.groupBy(categories.id)
			.orderBy(desc(sumAmount))
			.all();
		const total = byCategory.reduce((sum, row) => sum + row.total, 0);
		const previous = previousMonth(data.year, data.month);
		return {
			total,
			count: countExpenses(monthKey(data.year, data.month)),
			byCategory,
			previousTotal: monthTotal(previous.year, previous.month),
		};
	});

export const getYearSummary = createServerFn({ method: "GET" })
	.validator((data: { year: number }) => data)
	.handler(async ({ data }) => {
		const month = sql<number>`cast(strftime('%m', ${expenses.date}) as integer)`;
		const totals = db
			.select({
				month: month.mapWith(Number),
				categoryId: expenses.categoryId,
				total: sumAmount,
			})
			.from(expenses)
			.where(like(expenses.date, `${data.year}-%`))
			.groupBy(month, expenses.categoryId)
			.all();
		const usedIds = new Set(totals.map((row) => row.categoryId));
		const usedCategories = db
			.select({
				id: categories.id,
				name: categories.name,
				color: categories.color,
			})
			.from(categories)
			.orderBy(asc(categories.name))
			.all()
			.filter((category) => usedIds.has(category.id));
		const monthsWithData = new Set(totals.map((row) => row.month)).size;
		const total = totals.reduce((sum, row) => sum + row.total, 0);
		return {
			total,
			count: countExpenses(String(data.year)),
			monthsWithData,
			categories: usedCategories,
			rows: pivotYear(
				totals,
				usedCategories.map((category) => category.id),
			),
		};
	});

export const getRecentExpenses = createServerFn({ method: "GET" })
	.validator((data: { year: number; month: number; limit?: number }) => data)
	.handler(async ({ data }) => {
		return db
			.select({
				id: expenses.id,
				name: expenses.name,
				date: expenses.date,
				amount: expenses.amount,
				categoryName: categories.name,
				categoryColor: categories.color,
			})
			.from(expenses)
			.innerJoin(categories, eq(expenses.categoryId, categories.id))
			.where(like(expenses.date, `${monthKey(data.year, data.month)}-%`))
			.orderBy(desc(expenses.date), desc(expenses.id))
			.limit(data.limit ?? 10)
			.all();
	});

export const getCategories = createServerFn({ method: "GET" }).handler(
	async () =>
		db
			.select({
				id: categories.id,
				name: categories.name,
				color: categories.color,
			})
			.from(categories)
			.orderBy(asc(categories.name))
			.all(),
);

export const addExpense = createServerFn({ method: "POST" })
	.validator((data: NewExpenseInput) => {
		const input = { ...data, name: String(data.name ?? "").trim() };
		const errors = validateNewExpense(input);
		if (errors.length > 0) {
			throw new Error(`Invalid expense: ${errors.join(", ")}`);
		}
		return input;
	})
	.handler(async ({ data }) => {
		const category = db
			.select({ id: categories.id })
			.from(categories)
			.where(eq(categories.id, data.categoryId))
			.get();
		if (!category) throw new Error("Invalid expense: categoryId");
		const [row] = db
			.insert(expenses)
			.values({
				name: data.name,
				date: data.date,
				amount: data.amount,
				categoryId: data.categoryId,
			})
			.returning({ id: expenses.id })
			.all();
		return row;
	});

/** Every category with the number of expenses that use it (a used category cannot be deleted). */
export const getCategoriesWithUsage = createServerFn({ method: "GET" }).handler(
	async () =>
		db
			.select({
				id: categories.id,
				name: categories.name,
				color: categories.color,
				expenseCount: sql<number>`count(${expenses.id})`.mapWith(Number),
			})
			.from(categories)
			.leftJoin(expenses, eq(expenses.categoryId, categories.id))
			.groupBy(categories.id)
			.orderBy(asc(categories.name))
			.all(),
);

function parseCategory(data: CategoryInput) {
	const input = normalizeCategory(data);
	const errors = validateCategory(input);
	if (errors.length > 0) {
		throw new Error(`Invalid category: ${errors.join(", ")}`);
	}
	return input;
}

function parseCategoryId(id: unknown) {
	if (!Number.isInteger(id) || (id as number) <= 0) {
		throw new Error("Invalid category: id");
	}
	return id as number;
}

/**
 * The unique index is case-sensitive, so also reject names that differ only in case.
 * better-sqlite3 is one synchronous connection, so inside `db.transaction` this runs in the transaction.
 */
function assertNameAvailable(name: string, exceptId?: number) {
	const sameName = sql`lower(${categories.name}) = lower(${name})`;
	const clash = db
		.select({ id: categories.id })
		.from(categories)
		.where(exceptId ? and(sameName, ne(categories.id, exceptId)) : sameName)
		.get();
	if (clash) throw new Error(CATEGORY_ERROR.nameTaken);
}

export const createCategory = createServerFn({ method: "POST" })
	.validator((data: CategoryInput) => parseCategory(data))
	.handler(async ({ data }) =>
		db.transaction((tx) => {
			assertNameAvailable(data.name);
			const [row] = tx
				.insert(categories)
				.values(data)
				.returning({ id: categories.id })
				.all();
			return row;
		}),
	);

export const updateCategory = createServerFn({ method: "POST" })
	.validator((data: CategoryInput & { id: number }) => ({
		id: parseCategoryId(data.id),
		...parseCategory(data),
	}))
	.handler(async ({ data: { id, name, color } }) =>
		db.transaction((tx) => {
			assertNameAvailable(name, id);
			const [row] = tx
				.update(categories)
				.set({ name, color })
				.where(eq(categories.id, id))
				.returning({ id: categories.id })
				.all();
			if (!row) throw new Error(CATEGORY_ERROR.notFound);
			return row;
		}),
	);

export const deleteCategory = createServerFn({ method: "POST" })
	.validator((data: { id: number }) => ({ id: parseCategoryId(data.id) }))
	.handler(async ({ data: { id } }) =>
		db.transaction((tx) => {
			const used = tx
				.select({ id: expenses.id })
				.from(expenses)
				.where(eq(expenses.categoryId, id))
				.limit(1)
				.get();
			if (used) throw new Error(CATEGORY_ERROR.inUse);
			const [row] = tx
				.delete(categories)
				.where(eq(categories.id, id))
				.returning({ id: categories.id })
				.all();
			if (!row) throw new Error(CATEGORY_ERROR.notFound);
			return row;
		}),
	);

/** Prefix shared by every budget query key, so one invalidation refreshes the whole dashboard. */
export const BUDGET_QUERY_KEY = ["budget"] as const;

/** Lives under the budget prefix, so saving an expense also refreshes the counts. */
export const categoriesWithUsageQuery = () =>
	queryOptions({
		queryKey: ["budget", "categories", "usage"],
		queryFn: () => getCategoriesWithUsage(),
	});

export const categoriesQuery = () =>
	queryOptions({
		queryKey: ["budget", "categories"],
		queryFn: () => getCategories(),
		staleTime: 5 * 60 * 1000,
	});

export const monthSummaryQuery = (year: number, month: number) =>
	queryOptions({
		queryKey: ["budget", "month-summary", year, month],
		queryFn: () => getMonthSummary({ data: { year, month } }),
	});

export const yearSummaryQuery = (year: number) =>
	queryOptions({
		queryKey: ["budget", "year-summary", year],
		queryFn: () => getYearSummary({ data: { year } }),
	});

export const recentExpensesQuery = (year: number, month: number) =>
	queryOptions({
		queryKey: ["budget", "recent-expenses", year, month],
		queryFn: () => getRecentExpenses({ data: { year, month } }),
	});
