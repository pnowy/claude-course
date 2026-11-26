import { Label, Pie, PieChart } from "recharts";
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import { type CategoryTotal, categoryKey, formatPLN } from "#/lib/budget";
import { useLanguage } from "#/lib/i18n";
import { buildCategoryConfig, plnTooltipFormatter } from "./chartUtils";

/** Month view: donut chart of spending by category, with the total in the middle. */
export function MonthChart({
	byCategory,
	total,
}: {
	byCategory: CategoryTotal[];
	total: number;
}) {
	const { language } = useLanguage();
	const config = buildCategoryConfig(
		byCategory.map((row) => ({
			id: row.categoryId,
			name: row.name,
			color: row.color,
		})),
	);
	const data = byCategory.map((row) => ({
		key: categoryKey(row.categoryId),
		total: row.total,
		fill: `var(--color-${categoryKey(row.categoryId)})`,
	}));

	return (
		<ChartContainer config={config} className="mx-auto aspect-square max-h-80">
			<PieChart>
				<ChartTooltip
					cursor={false}
					content={
						<ChartTooltipContent
							hideLabel
							nameKey="key"
							formatter={plnTooltipFormatter(config, language)}
						/>
					}
				/>
				<Pie
					data={data}
					dataKey="total"
					nameKey="key"
					innerRadius="58%"
					strokeWidth={2}
					stroke="var(--brand-panel)"
				>
					<Label
						content={({ viewBox }) => {
							if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) {
								return null;
							}
							return (
								<text
									x={viewBox.cx}
									y={viewBox.cy}
									textAnchor="middle"
									dominantBaseline="middle"
									className="fill-white font-mono text-base font-bold"
								>
									{formatPLN(total, language)}
								</text>
							);
						}}
					/>
				</Pie>
				<ChartLegend
					content={<ChartLegendContent nameKey="key" />}
					className="flex-wrap gap-y-1 text-white/85"
				/>
			</PieChart>
		</ChartContainer>
	);
}
