import { useSuspenseQuery } from "@tanstack/react-query";
import { formatDate, formatMonth, formatPLN } from "#/lib/budget";
import { recentExpensesQuery } from "#/lib/budget.functions";
import { useLanguage, useT } from "#/lib/i18n";
import { AddExpenseDialog } from "./AddExpenseDialog";

/** The latest expenses of the selected month (shown in both views). */
export function RecentExpenses({
	year,
	month,
}: {
	year: number;
	month: number;
}) {
	const t = useT();
	const { language } = useLanguage();
	const { data } = useSuspenseQuery(recentExpensesQuery(year, month));

	return (
		<section className="brand-panel rounded-2xl p-6 sm:p-8">
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<h2 className="display-title m-0 text-2xl">
					{t("recentExpenses")}{" "}
					<span className="text-base font-normal capitalize opacity-75">
						· {formatMonth(year, month, language)}
					</span>
				</h2>
				<AddExpenseDialog year={year} month={month} />
			</div>
			{data.length === 0 ? (
				<p className="m-0 opacity-75">{t("noExpensesMonth")}</p>
			) : (
				<table className="w-full border-collapse text-sm">
					<thead>
						<tr className="border-b border-[var(--brand-line)] text-left opacity-70">
							<th className="pb-2 font-semibold">{t("columnDate")}</th>
							<th className="pb-2 font-semibold">{t("columnName")}</th>
							<th className="hidden pb-2 font-semibold sm:table-cell">
								{t("columnCategory")}
							</th>
							<th className="pb-2 text-right font-semibold">
								{t("columnAmount")}
							</th>
						</tr>
					</thead>
					<tbody>
						{data.map((expense) => (
							<tr
								key={expense.id}
								className="border-b border-[var(--brand-line)] last:border-0"
							>
								<td className="py-2.5 pr-3 whitespace-nowrap opacity-80">
									{formatDate(expense.date, language)}
								</td>
								<td className="py-2.5 pr-3">
									{expense.name}
									<span className="mt-0.5 flex items-center gap-1.5 text-xs opacity-70 sm:hidden">
										<span
											className="h-2 w-2 rounded-full"
											style={{ backgroundColor: expense.categoryColor }}
										/>
										{expense.categoryName}
									</span>
								</td>
								<td className="hidden py-2.5 pr-3 sm:table-cell">
									<span className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-line)] px-2.5 py-0.5 text-xs">
										<span
											className="h-2 w-2 rounded-full"
											style={{ backgroundColor: expense.categoryColor }}
										/>
										{expense.categoryName}
									</span>
								</td>
								<td className="py-2.5 text-right font-mono whitespace-nowrap tabular-nums">
									{formatPLN(expense.amount, language)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</section>
	);
}
