import type { ChartConfig } from "#/components/ui/chart";
import { categoryKey, formatPLN } from "#/lib/budget";

export interface ChartCategory {
	id: number;
	name: string;
	color: string;
}

/** One shadcn `ChartConfig` entry per category, keyed `cat-<id>`. */
export function buildCategoryConfig(categories: ChartCategory[]): ChartConfig {
	return Object.fromEntries(
		categories.map((category) => [
			categoryKey(category.id),
			{ label: category.name, color: category.color },
		]),
	);
}

/** Overrides shadcn's axis and grid colours so they stay readable on the dark brand panels. */
export const CHART_ON_PANEL =
	"[&_.recharts-cartesian-axis-tick_text]:fill-white/75! [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-white/15! [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-white/10!";

/** `formatter` for `ChartTooltipContent`: a colour dot, the category label, and the amount in PLN. */
export function plnTooltipFormatter(config: ChartConfig, language: string) {
	return (value: unknown, name: unknown) => {
		const key = String(name);
		if (!value) return null;
		return (
			<div className="flex w-full items-center gap-2">
				<span
					className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
					style={{ backgroundColor: `var(--color-${key})` }}
				/>
				<span className="text-muted-foreground">
					{config[key]?.label ?? key}
				</span>
				<span className="ml-auto pl-3 font-mono font-medium text-foreground tabular-nums">
					{formatPLN(Number(value), language)}
				</span>
			</div>
		);
	};
}
