import { useSuspenseQuery } from "@tanstack/react-query";
import { categoryKey, formatPLN, type Period } from "#/lib/budget";
import { monthSummaryQuery, yearSummaryQuery } from "#/lib/budget.functions";
import { useLanguage, useT } from "#/lib/i18n";
import { MonthChart } from "./MonthChart";
import { YearChart } from "./YearChart";

function Stat({ label, value }: { label: string; value: string }) {
	return (
		<div>
			<p className="m-0 text-sm opacity-75">{label}</p>
			<p className="m-0 font-mono text-3xl font-bold text-[var(--brand-accent)] sm:text-4xl">
				{value}
			</p>
		</div>
	);
}

function Empty() {
	const t = useT();
	return (
		<p className="m-0 py-16 text-center opacity-75">{t("noExpensesPeriod")}</p>
	);
}

function MonthSummary({ year, month }: { year: number; month: number }) {
	const t = useT();
	const { language } = useLanguage();
	const { data } = useSuspenseQuery(monthSummaryQuery(year, month));
	const change =
		data.previousTotal > 0
			? ((data.total - data.previousTotal) / data.previousTotal) * 100
			: null;

	return (
		<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
			<div className="space-y-6">
				<Stat label={t("totalSpent")} value={formatPLN(data.total, language)} />
				{change !== null && (
					<p className="m-0 text-sm">
						<span
							className={
								change > 0
									? "font-semibold text-red-300"
									: "font-semibold text-emerald-300"
							}
						>
							{change > 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
						</span>{" "}
						<span className="opacity-75">{t("vsPreviousMonth")}</span>
					</p>
				)}
				<ul className="m-0 list-none space-y-2 p-0">
					{data.byCategory.map((row) => (
						<li
							key={row.categoryId}
							className="flex items-center gap-3 text-sm"
						>
							<span
								className="h-3 w-3 shrink-0 rounded-sm"
								style={{ backgroundColor: row.color }}
							/>
							<span className="flex-1">{row.name}</span>
							<span className="w-12 text-right opacity-70">
								{data.total > 0
									? Math.round((row.total / data.total) * 100)
									: 0}
								%
							</span>
							<span className="w-28 text-right font-mono tabular-nums">
								{formatPLN(row.total, language)}
							</span>
						</li>
					))}
				</ul>
			</div>
			<div>
				<h3 className="mt-0 mb-2 text-sm font-semibold opacity-85">
					{t("byCategory")}
				</h3>
				{data.byCategory.length > 0 ? (
					<MonthChart byCategory={data.byCategory} total={data.total} />
				) : (
					<Empty />
				)}
			</div>
		</div>
	);
}

function YearSummary({ year }: { year: number }) {
	const t = useT();
	const { language } = useLanguage();
	const { data } = useSuspenseQuery(yearSummaryQuery(year));
	const average =
		data.monthsWithData > 0 ? data.total / data.monthsWithData : 0;

	return (
		<div className="space-y-8">
			<div className="flex flex-wrap gap-x-12 gap-y-4">
				<Stat label={t("totalSpent")} value={formatPLN(data.total, language)} />
				<Stat
					label={t("monthlyAverage")}
					value={formatPLN(Math.round(average), language)}
				/>
				<div className="self-end text-sm opacity-75">
					{data.monthsWithData} {t("monthsWithData")}
				</div>
			</div>
			<div>
				<h3 className="mt-0 mb-2 text-sm font-semibold opacity-85">
					{t("byCategoryMonthly")}
				</h3>
				{data.categories.length > 0 ? (
					<YearChart
						key={data.categories.map((c) => categoryKey(c.id)).join()}
						year={year}
						rows={data.rows}
						categories={data.categories}
					/>
				) : (
					<Empty />
				)}
			</div>
		</div>
	);
}

export function SummaryPanel({ period }: { period: Period }) {
	const t = useT();
	return (
		<section className="brand-panel rounded-2xl p-6 sm:p-8">
			<h2 className="display-title mt-0 mb-6 text-2xl">{t("summaryTitle")}</h2>
			{period.view === "month" ? (
				<MonthSummary year={period.year} month={period.month} />
			) : (
				<YearSummary year={period.year} />
			)}
		</section>
	);
}
