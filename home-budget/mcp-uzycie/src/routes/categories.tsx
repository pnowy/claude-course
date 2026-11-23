import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useExpenseCount } from "#/components/budget/SummaryPanel";
import { CategoryFormDialog } from "#/components/categories/CategoryFormDialog";
import { DeleteCategoryDialog } from "#/components/categories/DeleteCategoryDialog";
import { categoriesWithUsageQuery } from "#/lib/budget.functions";
import { useT } from "#/lib/i18n";

export const Route = createFileRoute("/categories")({
	loader: ({ context: { queryClient } }) =>
		queryClient.ensureQueryData(categoriesWithUsageQuery()),
	component: CategoriesPage,
});

function CategoriesPage() {
	const t = useT();
	const expenseCount = useExpenseCount();
	const { data } = useSuspenseQuery(categoriesWithUsageQuery());
	const usedColors = data.map((category) => category.color);

	return (
		<main className="page-wrap space-y-8 px-4 pt-12 pb-20">
			<header className="rise-in flex flex-wrap items-end justify-between gap-6">
				<div>
					<h1 className="display-title m-0 text-4xl leading-tight sm:text-5xl">
						{t("categoriesTitle")}{" "}
						<span className="accent-underline">
							{t("categoriesTitleAccent")}
						</span>
					</h1>
					<p className="mt-2 mb-0 opacity-85">{t("categoriesSubtitle")}</p>
				</div>
				<CategoryFormDialog usedColors={usedColors} />
			</header>

			<section
				className="rise-in brand-panel rounded-2xl p-6 sm:p-8"
				style={{ animationDelay: "0.15s" }}
			>
				{data.length === 0 ? (
					<p className="m-0 opacity-75">{t("noCategories")}</p>
				) : (
					<table className="w-full border-collapse text-sm">
						<thead>
							<tr className="border-b border-[var(--brand-line)] text-left opacity-70">
								<th className="pb-2 font-semibold">{t("fieldCategory")}</th>
								<th className="pb-2 text-right font-semibold">
									{t("columnExpenses")}
								</th>
								<th className="pb-2 text-right font-semibold">
									<span className="sr-only">{t("columnActions")}</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{data.map((category) => (
								<tr
									key={category.id}
									className="border-b border-[var(--brand-line)] last:border-0"
								>
									<td className="py-3 pr-3">
										<span className="inline-flex items-center gap-2.5">
											<span
												className="h-3.5 w-3.5 shrink-0 rounded-full"
												style={{ backgroundColor: category.color }}
											/>
											<span className="font-semibold">{category.name}</span>
											<span className="hidden font-mono text-xs opacity-60 sm:inline">
												{category.color}
											</span>
										</span>
									</td>
									<td className="py-3 pr-3 text-right whitespace-nowrap tabular-nums opacity-80">
										{expenseCount(category.expenseCount)}
									</td>
									<td className="py-3">
										<div className="flex justify-end gap-2">
											<CategoryFormDialog
												category={category}
												usedColors={usedColors}
											/>
											<DeleteCategoryDialog category={category} />
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</section>
		</main>
	);
}
