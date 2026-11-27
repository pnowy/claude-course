/**
 * Pure, isomorphic helpers for the budget dashboard (no DB access).
 * Amounts are always integers in grosze (1 PLN = 100 grosze).
 */

export type View = "month" | "year";

export interface Period {
	view: View;
	year: number;
	/** 1–12. In the year view it still selects the month for the expense list. */
	month: number;
}

export interface CategoryTotal {
	categoryId: number;
	name: string;
	color: string;
	total: number;
}

export interface MonthCategoryTotal {
	/** 1–12 */
	month: number;
	categoryId: number;
	total: number;
}

/** A Recharts row: `{ month: 1, "cat-3": 12345, ... }`. */
export type YearChartRow = { month: number } & Record<string, number>;

const pad = (value: number) => String(value).padStart(2, "0");

export function currentPeriod(now = new Date()): Period {
	return { view: "month", year: now.getFullYear(), month: now.getMonth() + 1 };
}

/** `YYYY-MM`, the prefix of every `expenses.date` in that month. */
export function monthKey(year: number, month: number) {
	return `${year}-${pad(month)}`;
}

export function previousMonth(year: number, month: number) {
	return month === 1
		? { year: year - 1, month: 12 }
		: { year, month: month - 1 };
}

/** Moves the period by `delta` months (month view) or years (year view). */
export function shiftPeriod(period: Period, delta: number): Period {
	if (period.view === "year") return { ...period, year: period.year + delta };
	const index = period.year * 12 + (period.month - 1) + delta;
	return {
		...period,
		year: Math.floor(index / 12),
		month: (((index % 12) + 12) % 12) + 1,
	};
}

/** True when the period ends after the current month or year, so there is no data yet. */
export function isAfterCurrent(period: Period, now = new Date()) {
	const year = now.getFullYear();
	const month = now.getMonth() + 1;
	if (period.view === "year") return period.year > year;
	return period.year > year || (period.year === year && period.month > month);
}

/** Validates and defaults the `/` route search params. */
export function parsePeriodSearch(
	search: Record<string, unknown>,
	now = new Date(),
): Period {
	const fallback = currentPeriod(now);
	const year = Number(search.year);
	const month = Number(search.month);
	return {
		view: search.view === "year" ? "year" : "month",
		year:
			Number.isInteger(year) && year >= 1970 && year <= 9999
				? year
				: fallback.year,
		month:
			Number.isInteger(month) && month >= 1 && month <= 12
				? month
				: fallback.month,
	};
}

export function categoryKey(categoryId: number) {
	return `cat-${categoryId}`;
}

/** Pivots per-month, per-category totals into 12 chart rows (missing values are 0). */
export function pivotYear(
	totals: MonthCategoryTotal[],
	categoryIds: number[],
): YearChartRow[] {
	const rows: YearChartRow[] = Array.from({ length: 12 }, (_, i) => {
		const row = { month: i + 1 } as YearChartRow;
		for (const id of categoryIds) row[categoryKey(id)] = 0;
		return row;
	});
	for (const { month, categoryId, total } of totals) {
		const row = rows[month - 1];
		if (row) row[categoryKey(categoryId)] = total;
	}
	return rows;
}

export function formatPLN(grosze: number, language = "en") {
	return new Intl.NumberFormat(language === "pl" ? "pl-PL" : "en-US", {
		style: "currency",
		currency: "PLN",
	}).format(grosze / 100);
}

export type PluralForm = "one" | "few" | "many";

/** Picks the noun form for a count: EN uses one/many, PL also needs few (2–4, 22–24, …). */
export function pluralForm(count: number, language = "en"): PluralForm {
	const rule = new Intl.PluralRules(
		language === "pl" ? "pl-PL" : "en-US",
	).select(count);
	if (rule === "one") return "one";
	if (rule === "few") return "few";
	return "many";
}

export function formatMonth(
	year: number,
	month: number,
	language = "en",
	style: "long" | "short" = "long",
) {
	return new Intl.DateTimeFormat(language === "pl" ? "pl-PL" : "en-US", {
		month: style,
		...(style === "long" ? { year: "numeric" } : {}),
		timeZone: "UTC",
	}).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function formatDate(date: string, language = "en") {
	const [year, month, day] = date.split("-").map(Number);
	return new Intl.DateTimeFormat(language === "pl" ? "pl-PL" : "en-US", {
		day: "numeric",
		month: "short",
		timeZone: "UTC",
	}).format(new Date(Date.UTC(year, month - 1, day)));
}

export interface NewExpenseInput {
	name: string;
	/** `YYYY-MM-DD` */
	date: string;
	categoryId: number;
	/** Grosze, > 0 */
	amount: number;
}

export type ExpenseField = keyof NewExpenseInput;

export const MAX_EXPENSE_NAME = 120;
/** 10 million PLN, a sanity cap for a household expense. */
export const MAX_EXPENSE_AMOUNT = 10_000_000_00;

/**
 * Parses a PLN amount typed by the user ("12,50", "1 234.5", "99") into grosze.
 * Returns `null` when it is not a positive amount with at most 2 decimal places.
 */
export function parseAmountToGrosze(input: string): number | null {
	const normalized = input.replace(/\s/g, "").replace(",", ".");
	if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
	const [whole, fraction = ""] = normalized.split(".");
	const grosze = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
	return grosze > 0 && grosze <= MAX_EXPENSE_AMOUNT ? grosze : null;
}

export function isValidDate(date: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
	const [year, month, day] = date.split("-").map(Number);
	const parsed = new Date(Date.UTC(year, month - 1, day));
	return (
		parsed.getUTCFullYear() === year &&
		parsed.getUTCMonth() === month - 1 &&
		parsed.getUTCDate() === day
	);
}

/** Returns the invalid fields (empty when the input is valid). Shared by the form and the server. */
export function validateNewExpense(input: NewExpenseInput): ExpenseField[] {
	const errors: ExpenseField[] = [];
	const name = input.name.trim();
	if (!name || name.length > MAX_EXPENSE_NAME) errors.push("name");
	if (!isValidDate(input.date)) errors.push("date");
	if (!Number.isInteger(input.categoryId) || input.categoryId <= 0) {
		errors.push("categoryId");
	}
	if (
		!Number.isInteger(input.amount) ||
		input.amount <= 0 ||
		input.amount > MAX_EXPENSE_AMOUNT
	) {
		errors.push("amount");
	}
	return errors;
}

/** Default date for a new expense: today when viewing the current month, otherwise the 1st of the selected month. */
export function defaultExpenseDate(
	year: number,
	month: number,
	now = new Date(),
) {
	if (year === now.getFullYear() && month === now.getMonth() + 1) {
		return `${monthKey(year, month)}-${pad(now.getDate())}`;
	}
	return `${monthKey(year, month)}-01`;
}

export interface CategoryInput {
	name: string;
	/** Hex colour, `#rrggbb`. */
	color: string;
}

export type CategoryField = keyof CategoryInput;

export const MAX_CATEGORY_NAME = 40;

/** Error codes thrown by the category server functions and mapped to messages in the UI. */
export const CATEGORY_ERROR = {
	nameTaken: "CATEGORY_NAME_TAKEN",
	inUse: "CATEGORY_IN_USE",
	notFound: "CATEGORY_NOT_FOUND",
} as const;

export type CategoryErrorCode =
	(typeof CATEGORY_ERROR)[keyof typeof CATEGORY_ERROR];

/** Colours offered to new categories, in order. */
export const CATEGORY_PALETTE = [
	"#f59e0b",
	"#3b82f6",
	"#10b981",
	"#8b5cf6",
	"#ef4444",
	"#ec4899",
	"#14b8a6",
	"#f97316",
	"#84cc16",
	"#06b6d4",
	"#6366f1",
	"#eab308",
] as const;

/** Trims the name and lower-cases the colour, so the form and the server store the same value. */
export function normalizeCategory(input: CategoryInput): CategoryInput {
	return {
		name: String(input.name ?? "").trim(),
		color: String(input.color ?? "")
			.trim()
			.toLowerCase(),
	};
}

/** Returns the invalid fields (empty when the input is valid). Expects normalized input. */
export function validateCategory(input: CategoryInput): CategoryField[] {
	const errors: CategoryField[] = [];
	if (!input.name || input.name.length > MAX_CATEGORY_NAME) errors.push("name");
	if (!/^#[0-9a-f]{6}$/.test(input.color)) errors.push("color");
	return errors;
}

/** The first palette colour no category uses yet, or the first palette colour when all are taken. */
export function suggestCategoryColor(usedColors: readonly string[]) {
	const used = new Set(usedColors.map((color) => color.toLowerCase()));
	return (
		CATEGORY_PALETTE.find((color) => !used.has(color)) ?? CATEGORY_PALETTE[0]
	);
}

/** Maps an error thrown by a category server function to its code, if it is one of ours. */
export function categoryErrorCode(error: unknown): CategoryErrorCode | null {
	const message = error instanceof Error ? error.message : String(error ?? "");
	return (
		Object.values(CATEGORY_ERROR).find((code) => message.includes(code)) ?? null
	);
}
