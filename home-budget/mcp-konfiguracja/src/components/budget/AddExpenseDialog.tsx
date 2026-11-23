import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import {
	defaultExpenseDate,
	type ExpenseField,
	MAX_EXPENSE_NAME,
	parseAmountToGrosze,
	validateNewExpense,
} from "#/lib/budget";
import {
	addExpense,
	BUDGET_QUERY_KEY,
	categoriesQuery,
} from "#/lib/budget.functions";
import { type MessageKey, useT } from "#/lib/i18n";
import { cn } from "#/lib/utils";

const FIELD_ERRORS: Record<ExpenseField, MessageKey> = {
	name: "errorName",
	date: "errorDate",
	categoryId: "errorCategory",
	amount: "errorAmount",
};

/** Same pill styling as the Month/Year toggle. */
const ACCENT_BUTTON =
	"inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-sm font-semibold text-black transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";

const INPUT =
	"w-full rounded-lg border border-[var(--brand-line)] bg-black/25 px-3 py-2 text-sm text-[var(--brand-ink)] outline-none placeholder:text-white/45 focus:border-[var(--brand-accent)] focus:ring-2 focus:ring-[var(--brand-accent)]/40 aria-invalid:border-red-300 [color-scheme:dark]";

interface FormState {
	name: string;
	date: string;
	categoryId: string;
	amount: string;
}

/** "Add expense" button plus a dialog with the form (name, date, category, amount in PLN). */
export function AddExpenseDialog({
	year,
	month,
}: {
	year: number;
	month: number;
}) {
	const t = useT();
	const id = useId();
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const [form, setForm] = useState<FormState>(() => emptyForm(year, month));
	const [errors, setErrors] = useState<ExpenseField[]>([]);

	const categories = useQuery({ ...categoriesQuery(), enabled: open });

	const mutation = useMutation({
		mutationFn: addExpense,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY });
			setOpen(false);
		},
	});

	function handleOpenChange(next: boolean) {
		if (next) {
			setForm(emptyForm(year, month));
			setErrors([]);
			mutation.reset();
		}
		setOpen(next);
	}

	function update(field: keyof FormState, value: string) {
		setForm((current) => ({ ...current, [field]: value }));
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const input = {
			name: form.name.trim(),
			date: form.date,
			categoryId: Number(form.categoryId),
			amount: parseAmountToGrosze(form.amount) ?? Number.NaN,
		};
		const fieldErrors = validateNewExpense(input);
		setErrors(fieldErrors);
		if (fieldErrors.length === 0) mutation.mutate({ data: input });
	}

	const fieldProps = (field: ExpenseField) => {
		const invalid = errors.includes(field);
		return {
			id: `${id}-${field}`,
			"aria-invalid": invalid || undefined,
			"aria-describedby": invalid ? `${id}-${field}-error` : undefined,
			className: INPUT,
		};
	};

	const label = (field: ExpenseField, key: MessageKey) => (
		<label htmlFor={`${id}-${field}`} className="text-sm font-semibold">
			{t(key)}
		</label>
	);

	const error = (field: ExpenseField) =>
		errors.includes(field) ? (
			<p id={`${id}-${field}-error`} className="m-0 text-xs text-red-300">
				{t(FIELD_ERRORS[field])}
			</p>
		) : null;

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<button type="button" className={ACCENT_BUTTON}>
					<Plus className="h-4 w-4" />
					{t("addExpense")}
				</button>
			</DialogTrigger>
			<DialogContent className="border-[var(--brand-line)] text-[var(--brand-ink)] [background:linear-gradient(var(--brand-panel),var(--brand-panel)),var(--brand)]">
				<DialogHeader>
					<DialogTitle className="display-title text-2xl">
						{t("addExpenseTitle")}
					</DialogTitle>
					<DialogDescription className="text-white/75">
						{t("addExpenseDescription")}
					</DialogDescription>
				</DialogHeader>

				<form noValidate onSubmit={handleSubmit} className="grid gap-4">
					<div className="grid gap-1.5">
						{label("name", "fieldName")}
						<input
							{...fieldProps("name")}
							type="text"
							autoComplete="off"
							maxLength={MAX_EXPENSE_NAME}
							placeholder={t("fieldNamePlaceholder")}
							value={form.name}
							onChange={(event) => update("name", event.target.value)}
						/>
						{error("name")}
					</div>

					<div className="grid gap-4 sm:grid-cols-2">
						<div className="grid gap-1.5">
							{label("date", "fieldDate")}
							<input
								{...fieldProps("date")}
								type="date"
								value={form.date}
								onChange={(event) => update("date", event.target.value)}
							/>
							{error("date")}
						</div>
						<div className="grid gap-1.5">
							{label("amount", "fieldAmount")}
							<input
								{...fieldProps("amount")}
								type="text"
								inputMode="decimal"
								autoComplete="off"
								placeholder="0,00"
								value={form.amount}
								onChange={(event) => update("amount", event.target.value)}
								className={cn(INPUT, "font-mono tabular-nums")}
							/>
							{error("amount")}
						</div>
					</div>

					<div className="grid gap-1.5">
						{label("categoryId", "fieldCategory")}
						<select
							{...fieldProps("categoryId")}
							value={form.categoryId}
							disabled={!categories.data}
							onChange={(event) => update("categoryId", event.target.value)}
						>
							<option value="" disabled>
								{t("fieldCategoryPlaceholder")}
							</option>
							{categories.data?.map((category) => (
								<option key={category.id} value={category.id}>
									{category.name}
								</option>
							))}
						</select>
						{error("categoryId")}
					</div>

					{mutation.isError && (
						<p role="alert" className="m-0 text-sm text-red-300">
							{t("errorSave")}
						</p>
					)}

					<DialogFooter className="gap-2 pt-2">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
							className="rounded-full border border-[var(--brand-line)] px-4 py-2 text-sm font-semibold opacity-85 transition hover:opacity-100"
						>
							{t("cancel")}
						</button>
						<button
							type="submit"
							disabled={mutation.isPending}
							className={ACCENT_BUTTON}
						>
							{mutation.isPending ? t("saving") : t("save")}
						</button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

function emptyForm(year: number, month: number): FormState {
	return {
		name: "",
		date: defaultExpenseDate(year, month),
		categoryId: "",
		amount: "",
	};
}
