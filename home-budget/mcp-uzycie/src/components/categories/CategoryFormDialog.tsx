import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import {
	ACCENT_BUTTON,
	DIALOG_CONTENT,
	INPUT,
	SECONDARY_BUTTON,
} from "#/components/budget/formStyles";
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
	CATEGORY_ERROR,
	type CategoryField,
	type CategoryInput,
	categoryErrorCode,
	MAX_CATEGORY_NAME,
	normalizeCategory,
	suggestCategoryColor,
	validateCategory,
} from "#/lib/budget";
import {
	BUDGET_QUERY_KEY,
	createCategory,
	updateCategory,
} from "#/lib/budget.functions";
import { type MessageKey, useT } from "#/lib/i18n";
import { cn } from "#/lib/utils";

const FIELD_ERRORS: Record<CategoryField, MessageKey> = {
	name: "errorCategoryName",
	color: "errorColor",
};

const SERVER_ERRORS: Partial<Record<string, MessageKey>> = {
	[CATEGORY_ERROR.nameTaken]: "errorCategoryNameTaken",
	[CATEGORY_ERROR.notFound]: "errorCategoryNotFound",
};

interface Category extends CategoryInput {
	id: number;
}

/**
 * "Add category" button (no `category`) or an "Edit" button for an existing one,
 * each opening a dialog with the name and colour fields.
 */
export function CategoryFormDialog({
	category,
	usedColors,
}: {
	category?: Category;
	usedColors: readonly string[];
}) {
	const t = useT();
	const id = useId();
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const [form, setForm] = useState<CategoryInput>(() => initialForm());
	const [errors, setErrors] = useState<CategoryField[]>([]);

	function initialForm(): CategoryInput {
		return category
			? { name: category.name, color: category.color }
			: { name: "", color: suggestCategoryColor(usedColors) };
	}

	const mutation = useMutation({
		mutationFn: (input: CategoryInput) =>
			category
				? updateCategory({ data: { id: category.id, ...input } })
				: createCategory({ data: input }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY });
			setOpen(false);
		},
	});

	function handleOpenChange(next: boolean) {
		if (next) {
			setForm(initialForm());
			setErrors([]);
			mutation.reset();
		}
		setOpen(next);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const input = normalizeCategory(form);
		const fieldErrors = validateCategory(input);
		setErrors(fieldErrors);
		if (fieldErrors.length === 0) mutation.mutate(input);
	}

	const serverError = mutation.isError
		? (SERVER_ERRORS[categoryErrorCode(mutation.error) ?? ""] ??
			"errorCategorySave")
		: null;
	const nameTaken = serverError === "errorCategoryNameTaken";

	const fieldProps = (
		field: CategoryField,
		invalid = errors.includes(field),
	) => ({
		id: `${id}-${field}`,
		"aria-invalid": invalid || undefined,
		"aria-describedby": invalid ? `${id}-${field}-error` : undefined,
	});

	const error = (field: CategoryField) =>
		errors.includes(field) ? (
			<p id={`${id}-${field}-error`} className="m-0 text-xs text-red-300">
				{t(FIELD_ERRORS[field])}
			</p>
		) : null;

	const colorValid = /^#[0-9a-f]{6}$/i.test(form.color.trim());

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				{category ? (
					<button
						type="button"
						className={cn(SECONDARY_BUTTON, "px-3 py-1.5 text-xs")}
						aria-label={`${t("editCategory")}: ${category.name}`}
					>
						<Pencil className="h-3.5 w-3.5" />
						<span className="hidden sm:inline">{t("editCategory")}</span>
					</button>
				) : (
					<button type="button" className={ACCENT_BUTTON}>
						<Plus className="h-4 w-4" />
						{t("addCategory")}
					</button>
				)}
			</DialogTrigger>
			<DialogContent className={DIALOG_CONTENT}>
				<DialogHeader>
					<DialogTitle className="display-title text-2xl">
						{t(category ? "editCategoryTitle" : "addCategoryTitle")}
					</DialogTitle>
					<DialogDescription className="text-white/75">
						{t("categoryFormDescription")}
					</DialogDescription>
				</DialogHeader>

				<form noValidate onSubmit={handleSubmit} className="grid gap-4">
					<div className="grid gap-1.5">
						<label htmlFor={`${id}-name`} className="text-sm font-semibold">
							{t("fieldName")}
						</label>
						<input
							{...fieldProps("name", errors.includes("name") || nameTaken)}
							className={INPUT}
							type="text"
							autoComplete="off"
							maxLength={MAX_CATEGORY_NAME}
							placeholder={t("fieldCategoryNamePlaceholder")}
							value={form.name}
							onChange={(event) =>
								setForm((current) => ({ ...current, name: event.target.value }))
							}
						/>
						{error("name")}
					</div>

					<div className="grid gap-1.5">
						<label htmlFor={`${id}-color`} className="text-sm font-semibold">
							{t("fieldColor")}
						</label>
						<div className="flex items-center gap-3">
							<input
								type="color"
								aria-label={t("fieldColor")}
								value={colorValid ? form.color.trim().toLowerCase() : "#000000"}
								onChange={(event) =>
									setForm((current) => ({
										...current,
										color: event.target.value,
									}))
								}
								className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-[var(--brand-line)] bg-transparent p-1"
							/>
							<input
								{...fieldProps("color")}
								className={cn(INPUT, "font-mono")}
								type="text"
								autoComplete="off"
								spellCheck={false}
								maxLength={7}
								placeholder="#rrggbb"
								value={form.color}
								onChange={(event) =>
									setForm((current) => ({
										...current,
										color: event.target.value,
									}))
								}
							/>
						</div>
						{error("color")}
					</div>

					{serverError && (
						<p role="alert" className="m-0 text-sm text-red-300">
							{t(serverError)}
						</p>
					)}

					<DialogFooter className="gap-2 pt-2">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
							className={SECONDARY_BUTTON}
						>
							{t("cancel")}
						</button>
						<button
							type="submit"
							disabled={mutation.isPending}
							className={ACCENT_BUTTON}
						>
							{mutation.isPending ? t("saving") : t("saveCategory")}
						</button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
