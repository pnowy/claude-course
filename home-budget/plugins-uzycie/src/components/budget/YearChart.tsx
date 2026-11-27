import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import { categoryKey, formatMonth, type YearChartRow } from "#/lib/budget";
import { useLanguage } from "#/lib/i18n";
import {
	buildCategoryConfig,
	CHART_ON_PANEL,
	type ChartCategory,
	plnTooltipFormatter,
} from "./chartUtils";

/** Year view: stacked bars, one per month, split by category. */
export function YearChart({
	year,
	rows,
	categories,
}: {
	year: number;
	rows: YearChartRow[];
	categories: ChartCategory[];
}) {
	const { language } = useLanguage();
	const config = buildCategoryConfig(categories);
	const shortMonth = (month: number) =>
		formatMonth(year, month, language, "short");
	const compact = new Intl.NumberFormat(language === "pl" ? "pl-PL" : "en-US", {
		notation: "compact",
		maximumFractionDigits: 1,
	});

	return (
		<ChartContainer
			config={config}
			className={`aspect-auto h-80 w-full ${CHART_ON_PANEL}`}
		>
			<BarChart accessibilityLayer data={rows}>
				<CartesianGrid vertical={false} />
				<XAxis
					dataKey="month"
					tickLine={false}
					axisLine={false}
					tickMargin={8}
					tickFormatter={shortMonth}
				/>
				<YAxis
					tickLine={false}
					axisLine={false}
					width={44}
					tickFormatter={(value: number) => compact.format(value / 100)}
				/>
				<ChartTooltip
					content={
						<ChartTooltipContent
							labelFormatter={(_, payload) => {
								const month = payload?.[0]?.payload?.month;
								return typeof month === "number"
									? formatMonth(year, month, language)
									: null;
							}}
							formatter={plnTooltipFormatter(config, language)}
						/>
					}
				/>
				<ChartLegend
					content={<ChartLegendContent />}
					className="flex-wrap gap-y-1 text-white/85"
				/>
				{categories.map((category, index) => (
					<Bar
						key={category.id}
						dataKey={categoryKey(category.id)}
						stackId="a"
						fill={`var(--color-${categoryKey(category.id)})`}
						radius={index === categories.length - 1 ? [4, 4, 0, 0] : 0}
					/>
				))}
			</BarChart>
		</ChartContainer>
	);
}
