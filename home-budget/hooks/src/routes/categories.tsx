import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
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

type CategoryRow = { id: number; color: string; expenseCount: number };

/**
 * The whole palette as one strip, each segment as wide as the category's share
 * of all expenses. Decorative: the same numbers are in the table below.
 */
function PaletteStrip({ categories }: { categories: CategoryRow[] }) {
	const total = categories.reduce((sum, c) => sum + c.expenseCount, 0);
	return (
		<div aria-hidden="true" className="palette-strip flex h-3 gap-0.5">
			{categories.map((category, index) => (
				<span
					key={category.id}
					className="min-w-1.5"
					style={
						{
							"--i": index,
							flexGrow: total > 0 ? category.expenseCount : 1,
							flexBasis: 0,
							backgroundColor: category.color,
						} as CSSProperties
					}
				/>
			))}
		</div>
	);
}

function CategoriesPage() {
	const t = useT();
	const expenseCount = useExpenseCount();
	const { data } = useSuspenseQuery(categoriesWithUsageQuery());
	const usedColors = data.map((category) => category.color);
	const maxCount = Math.max(1, ...data.map((c) => c.expenseCount));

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
				className="rise-in brand-panel overflow-hidden rounded-2xl"
				style={{ animationDelay: "0.15s" }}
			>
				{data.length === 0 ? (
					<p className="m-0 p-6 opacity-75 sm:p-8">{t("noCategories")}</p>
				) : (
					<>
						<PaletteStrip categories={data} />
						<div className="px-3 pt-5 pb-3 sm:px-5 sm:pt-6 sm:pb-4">
							<table className="w-full border-collapse text-sm">
								<thead>
									<tr className="text-left text-xs opacity-60">
										<th className="px-3 pb-3 font-semibold">
											{t("fieldCategory")}
										</th>
										<th className="px-3 pb-3 font-semibold sm:w-[38%]">
											{t("columnExpenses")}
										</th>
										<th className="px-3 pb-3 text-right font-semibold">
											<span className="sr-only">{t("columnActions")}</span>
										</th>
									</tr>
								</thead>
								<tbody>
									{data.map((category) => (
										<tr
											key={category.id}
											className="category-row"
											style={{ "--cat": category.color } as CSSProperties}
										>
											<td className="rounded-l-xl py-3 pr-2 pl-3">
												<span className="flex items-center gap-3.5">
													<span
														className="category-chip h-10 w-10 shrink-0 rounded-[10px] sm:h-11 sm:w-11"
														style={{ backgroundColor: category.color }}
													/>
													<span className="min-w-0">
														<span className="display-title block truncate text-base leading-snug sm:text-lg">
															{category.name}
														</span>
														<span className="block font-mono text-xs opacity-55">
															{category.color}
														</span>
													</span>
												</span>
											</td>
											<td className="px-3 py-3">
												<span className="flex flex-col gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-4">
													<span className="whitespace-nowrap tabular-nums opacity-85 sm:w-28 sm:text-right">
														{expenseCount(category.expenseCount)}
													</span>
													<span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-white/10 sm:block">
														<span
															className="block h-full rounded-full"
															style={{
																width: `${(category.expenseCount / maxCount) * 100}%`,
																backgroundColor: category.color,
															}}
														/>
													</span>
												</span>
											</td>
											<td className="rounded-r-xl py-3 pr-3 pl-2">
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
						</div>
					</>
				)}
			</section>
		</main>
	);
}
