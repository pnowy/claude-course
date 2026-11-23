import {
	createFileRoute,
	type SearchSchemaInput,
} from "@tanstack/react-router";
import { PeriodSwitcher } from "#/components/budget/PeriodSwitcher";
import { RecentExpenses } from "#/components/budget/RecentExpenses";
import { SummaryPanel } from "#/components/budget/SummaryPanel";
import { type Period, parsePeriodSearch } from "#/lib/budget";
import {
	monthSummaryQuery,
	recentExpensesQuery,
	yearSummaryQuery,
} from "#/lib/budget.functions";
import { useT } from "#/lib/i18n";

export const Route = createFileRoute("/")({
	// All params are optional in links; missing or invalid ones default to the current month.
	validateSearch: (search: Partial<Period> & SearchSchemaInput) =>
		parsePeriodSearch(search),
	loaderDeps: ({ search }) => search,
	loader: async ({ context: { queryClient }, deps }) => {
		await Promise.all([
			deps.view === "month"
				? queryClient.ensureQueryData(monthSummaryQuery(deps.year, deps.month))
				: queryClient.ensureQueryData(yearSummaryQuery(deps.year)),
			queryClient.ensureQueryData(recentExpensesQuery(deps.year, deps.month)),
		]);
	},
	component: Dashboard,
});

function Dashboard() {
	const t = useT();
	const period = Route.useSearch();

	return (
		<main className="page-wrap space-y-8 px-4 pt-12 pb-20">
			<header className="rise-in flex flex-wrap items-end justify-between gap-6">
				<div>
					<h1 className="display-title m-0 text-4xl leading-tight sm:text-5xl">
						{t("dashboardTitle")}{" "}
						<span className="accent-underline">
							{t("dashboardTitleAccent")}
						</span>
					</h1>
					<p className="mt-2 mb-0 opacity-85">{t("dashboardSubtitle")}</p>
				</div>
				<PeriodSwitcher period={period} />
			</header>

			<div className="rise-in" style={{ animationDelay: "0.15s" }}>
				<SummaryPanel period={period} />
			</div>

			<div className="rise-in" style={{ animationDelay: "0.3s" }}>
				<RecentExpenses year={period.year} month={period.month} />
			</div>
		</main>
	);
}
