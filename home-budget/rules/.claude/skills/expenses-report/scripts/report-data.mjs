// Monthly spending data for the expenses-report skill.
// Usage: node report-data.mjs --months | node report-data.mjs YYYY-MM
// Reads dev.db in the current directory (the project root). Amounts are in grosze.
import Database from "better-sqlite3";

const db = new Database("dev.db", { readonly: true });
const arg = process.argv[2];

if (arg === "--months") {
	const rows = db
		.prepare("SELECT substr(date, 1, 7) AS month, count(*) AS count FROM expenses GROUP BY month ORDER BY month")
		.all();
	console.log(rows.map((r) => `${r.month} (${r.count} expenses)`).join("\n"));
	process.exit(0);
}

if (!/^\d{4}-\d{2}$/.test(arg ?? "")) {
	console.error("Usage: node report-data.mjs --months | YYYY-MM");
	process.exit(1);
}

const [year, month] = arg.split("-").map(Number);
const previous = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
const inMonth = "substr(e.date, 1, 7) = ?";

const total = (m) => db.prepare(`SELECT coalesce(sum(e.amount), 0) AS t FROM expenses e WHERE ${inMonth}`).get(m).t;
const count = db.prepare(`SELECT count(*) AS n FROM expenses e WHERE ${inMonth}`).get(arg).n;
const categories = db
	.prepare(
		`SELECT c.name, sum(e.amount) AS amount, count(*) AS count FROM expenses e
		 JOIN categories c ON c.id = e.category_id WHERE ${inMonth} GROUP BY c.id ORDER BY amount DESC`,
	)
	.all(arg);
const biggest = db
	.prepare(
		`SELECT e.date, e.name, c.name AS category, e.amount FROM expenses e
		 JOIN categories c ON c.id = e.category_id WHERE ${inMonth} ORDER BY e.amount DESC LIMIT 5`,
	)
	.all(arg);

const days = new Date(year, month, 0).getDate();
console.log(
	JSON.stringify(
		{
			month: arg,
			previousMonth: previous,
			total: total(arg),
			previousTotal: total(previous),
			count,
			daysInMonth: days,
			dailyAverage: Math.round(total(arg) / days),
			categories,
			biggest,
		},
		null,
		2,
	),
);
