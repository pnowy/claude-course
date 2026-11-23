/**
 * Seeds the database with categories and 12 months of sample household expenses
 * (the current month up to today). Deterministic and idempotent: it wipes
 * `expenses` and `categories` first.
 *
 * Run with `npm run db:seed`.
 */
import { db } from "./index.ts";
import { categories, expenses, type NewExpense } from "./schema.ts";

const CATEGORIES = [
	{ name: "Food", color: "#f59e0b" },
	{ name: "Bills", color: "#3b82f6" },
	{ name: "Transport", color: "#10b981" },
	{ name: "Mortgage", color: "#8b5cf6" },
	{ name: "Health", color: "#ef4444" },
	{ name: "Entertainment", color: "#ec4899" },
	{ name: "Shopping", color: "#14b8a6" },
] as const;

type CategoryName = (typeof CATEGORIES)[number]["name"];

// mulberry32: tiny seeded PRNG so the sample data is the same on every run.
function createRandom(seed: number) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const random = createRandom(20261120);
const between = (min: number, max: number) => min + random() * (max - min);
const pick = <T>(items: readonly T[]) =>
	items[Math.floor(random() * items.length)];
/** PLN → grosze, rounded to whole grosze. */
const pln = (value: number) => Math.round(value * 100);
const pad = (value: number) => String(value).padStart(2, "0");

const today = new Date();
const todayYear = today.getFullYear();
const todayMonth = today.getMonth() + 1;
const todayDay = today.getDate();

function buildMonth(
	year: number,
	month: number,
	categoryId: Record<CategoryName, number>,
): NewExpense[] {
	const daysInMonth = new Date(year, month, 0).getDate();
	const isCurrent = year === todayYear && month === todayMonth;
	const lastDay = isCurrent ? todayDay : daysInMonth;
	const rows: NewExpense[] = [];

	const add = (
		category: CategoryName,
		name: string,
		day: number,
		amount: number,
	) => {
		if (day > lastDay) return;
		rows.push({
			name,
			date: `${year}-${pad(month)}-${pad(Math.min(day, daysInMonth))}`,
			amount: pln(amount),
			categoryId: categoryId[category],
		});
	};
	const randomDay = () => 1 + Math.floor(random() * lastDay);

	// Fixed monthly costs.
	add("Mortgage", "Mortgage installment", 5, 3150);
	add("Bills", "Electricity", 10, between(180, 340));
	add("Bills", "Internet", 12, 79.99);
	add("Bills", "Mobile phone", 15, 59.99);
	// Gas heating costs more in the cold months.
	const heating = [11, 12, 1, 2, 3].includes(month);
	add("Bills", "Gas", 20, heating ? between(380, 520) : between(70, 130));
	add("Bills", "Water and waste", 25, between(110, 160));
	add("Entertainment", "Streaming subscriptions", 3, 72.99);

	// Food: groceries several times a week plus some eating out.
	const shops = ["Biedronka", "Lidl", "Żabka", "Carrefour", "Local market"];
	const groceryTrips = 12 + Math.floor(random() * 8);
	for (let i = 0; i < groceryTrips; i++) {
		add("Food", `Groceries — ${pick(shops)}`, randomDay(), between(35, 260));
	}
	const eatingOut = ["Pizza", "Sushi", "Lunch at work", "Coffee and cake"];
	const meals = 2 + Math.floor(random() * 4);
	for (let i = 0; i < meals; i++) {
		add("Food", pick(eatingOut), randomDay(), between(30, 180));
	}

	// Transport.
	const fuelings = 2 + Math.floor(random() * 2);
	for (let i = 0; i < fuelings; i++) {
		add("Transport", "Fuel", randomDay(), between(220, 330));
	}
	add("Transport", "Public transport pass", 1, 110);
	if (random() < 0.3) add("Transport", "Car wash", randomDay(), 45);
	if (month === 4) add("Transport", "Tyre change", 8, 180);
	if (month === 10) add("Transport", "Car service", 14, between(650, 900));

	// Health.
	add("Health", "Pharmacy", randomDay(), between(25, 120));
	if (random() < 0.4) add("Health", "Doctor visit", randomDay(), 250);
	if (random() < 0.2) add("Health", "Dentist", randomDay(), between(200, 450));

	// Entertainment.
	if (random() < 0.6) add("Entertainment", "Cinema", randomDay(), 64);
	if (random() < 0.3) add("Entertainment", "Concert tickets", randomDay(), 260);
	if ([7, 8].includes(month)) {
		add("Entertainment", "Summer holiday", 12, between(2200, 3200));
	}

	// Shopping.
	const shoppingTrips = 1 + Math.floor(random() * 3);
	const shoppingItems = ["Clothes", "Household goods", "Books", "Shoes"];
	for (let i = 0; i < shoppingTrips; i++) {
		add("Shopping", pick(shoppingItems), randomDay(), between(60, 420));
	}
	if (month === 12) add("Shopping", "Christmas presents", 18, 1250);

	return rows;
}

function seed() {
	db.transaction((tx) => {
		tx.delete(expenses).run();
		tx.delete(categories).run();

		const inserted = tx
			.insert(categories)
			.values([...CATEGORIES])
			.returning({ id: categories.id, name: categories.name })
			.all();
		const categoryId = Object.fromEntries(
			inserted.map((row) => [row.name, row.id]),
		) as Record<CategoryName, number>;

		const rows: NewExpense[] = [];
		for (let offset = 11; offset >= 0; offset--) {
			const date = new Date(todayYear, todayMonth - 1 - offset, 1);
			rows.push(
				...buildMonth(date.getFullYear(), date.getMonth() + 1, categoryId),
			);
		}
		tx.insert(expenses).values(rows).run();

		console.log(
			`Seeded ${inserted.length} categories and ${rows.length} expenses.`,
		);
	});
}

seed();
