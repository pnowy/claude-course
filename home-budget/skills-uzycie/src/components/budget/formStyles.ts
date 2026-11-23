/** Shared styling for the budget dialogs and forms. */

/** Same pill styling as the Month/Year toggle. */
export const ACCENT_BUTTON =
	"inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-sm font-semibold text-black transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";

export const SECONDARY_BUTTON =
	"inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-line)] px-4 py-2 text-sm font-semibold opacity-85 transition hover:opacity-100 disabled:pointer-events-none disabled:opacity-50";

export const DANGER_BUTTON =
	"inline-flex items-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";

export const INPUT =
	"w-full rounded-lg border border-[var(--brand-line)] bg-black/25 px-3 py-2 text-sm text-[var(--brand-ink)] outline-none placeholder:text-white/45 focus:border-[var(--brand-accent)] focus:ring-2 focus:ring-[var(--brand-accent)]/40 aria-invalid:border-red-300 [color-scheme:dark]";

export const DIALOG_CONTENT =
	"border-[var(--brand-line)] text-[var(--brand-ink)] [background:linear-gradient(var(--brand-panel),var(--brand-panel)),var(--brand)]";
