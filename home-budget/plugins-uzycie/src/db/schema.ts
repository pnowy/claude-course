import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const todos = sqliteTable("todos", {
	id: integer({ mode: "number" }).primaryKey({
		autoIncrement: true,
	}),
	title: text().notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).default(
		sql`(unixepoch())`,
	),
});

export const categories = sqliteTable("categories", {
	id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
	name: text().notNull().unique(),
	/** Hex colour used by charts and category badges. */
	color: text().notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).default(
		sql`(unixepoch())`,
	),
});

export const expenses = sqliteTable(
	"expenses",
	{
		id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
		name: text().notNull(),
		/** Calendar date as `YYYY-MM-DD` (no time zone). */
		date: text().notNull(),
		/** Amount in grosze (1 PLN = 100 grosze). */
		amount: integer().notNull(),
		categoryId: integer("category_id")
			.notNull()
			.references(() => categories.id, { onDelete: "restrict" }),
		createdAt: integer("created_at", { mode: "timestamp" }).default(
			sql`(unixepoch())`,
		),
	},
	(table) => [
		index("expenses_date_idx").on(table.date),
		index("expenses_category_idx").on(table.categoryId),
	],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
	expenses: many(expenses),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
	category: one(categories, {
		fields: [expenses.categoryId],
		references: [categories.id],
	}),
}));

export type Category = typeof categories.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
