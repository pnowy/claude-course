import type { Register } from 'claude-code'

// Runs inside Node (built-in node:sqlite, read-only). Prints JSON:
// { month: "YYYY-MM", total: <grosze>, count: <n> }
const QUERY = `
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(process.argv[1], { readOnly: true });
const now = new Date();
const month = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
const row = db
  .prepare("SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM expenses WHERE date >= ? AND date < ?")
  .get(month + "-01", month + "-32");
process.stdout.write(JSON.stringify({ month, total: Number(row.total), count: Number(row.count) }));
`

const formatPLN = (grosze: number) => {
	const sign = grosze < 0 ? '-' : ''
	const abs = Math.abs(grosze)
	const zl = Math.floor(abs / 100)
		.toString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
	const gr = String(abs % 100).padStart(2, '0')
	return `${sign}${zl},${gr} zł`
}

export const register: Register = (on, options) => {
	const dbPath = String(options.dbPath ?? '/home/ubuntu/code/home-budget/dev.db')

	on('session.start', async ($, e, next) => {
		await $.command.register({
			name: 'spent',
			description: "Show this month's total spending (home budget)",
		})
		return next(e)
	})

	on('command.run', { command: 'spent' }, async $ => {
		const run = await $.process.run(
			['node', '--no-warnings', '-e', QUERY, dbPath],
			{ timeoutMs: 10_000 },
		)
		if (run.exitCode !== 0) {
			const why = run.stderr.trim().split('\n').pop() ?? 'unknown error'
			return { text: `Could not read ${dbPath}: ${why}`, isTextDisplayOnly: true }
		}
		const { month, total, count } = JSON.parse(run.stdout) as {
			month: string
			total: number
			count: number
		}
		return {
			text: `Spent in ${month}: ${formatPLN(total)} (${count} expense${count === 1 ? '' : 's'})`,
			isTextDisplayOnly: true,
		}
	})
}
