import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
	formatMonth,
	isAfterCurrent,
	type Period,
	shiftPeriod,
	type View,
} from "#/lib/budget";
import { useLanguage, useT } from "#/lib/i18n";
import { cn } from "#/lib/utils";

const VIEWS: View[] = ["month", "year"];

/** Month/Year toggle plus previous/next navigation. All state lives in the URL search. */
export function PeriodSwitcher({ period }: { period: Period }) {
	const t = useT();
	const { language } = useLanguage();
	const previous = shiftPeriod(period, -1);
	const next = shiftPeriod(period, 1);
	const nextDisabled = isAfterCurrent(next);
	const label =
		period.view === "month"
			? formatMonth(period.year, period.month, language)
			: String(period.year);

	const arrowClass =
		"brand-panel inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:-translate-y-0.5";

	return (
		<div className="flex flex-wrap items-center gap-3">
			<div
				role="tablist"
				aria-label={`${t("viewMonth")} / ${t("viewYear")}`}
				className="brand-panel inline-flex rounded-full p-1"
			>
				{VIEWS.map((view) => (
					<Link
						key={view}
						to="/"
						search={{ ...period, view }}
						role="tab"
						aria-selected={period.view === view}
						className={cn(
							"rounded-full px-4 py-1.5 text-sm font-semibold no-underline transition",
							period.view === view
								? "bg-[var(--brand-accent)] text-black"
								: "opacity-80 hover:opacity-100",
						)}
					>
						{view === "month" ? t("viewMonth") : t("viewYear")}
					</Link>
				))}
			</div>

			<div className="flex items-center gap-2">
				<Link
					to="/"
					search={previous}
					aria-label={t("previousPeriod")}
					className={arrowClass}
				>
					<ChevronLeft className="h-5 w-5" />
				</Link>
				<span className="display-title min-w-44 text-center text-xl capitalize sm:text-2xl">
					{label}
				</span>
				{nextDisabled ? (
					<span
						aria-disabled="true"
						className={cn(arrowClass, "pointer-events-none opacity-40")}
					>
						<ChevronRight className="h-5 w-5" />
					</span>
				) : (
					<Link
						to="/"
						search={next}
						aria-label={t("nextPeriod")}
						className={arrowClass}
					>
						<ChevronRight className="h-5 w-5" />
					</Link>
				)}
			</div>
		</div>
	);
}
