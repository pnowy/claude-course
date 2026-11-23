import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ban, Trash2 } from "lucide-react";
import { useState } from "react";
import {
	DANGER_BUTTON,
	DIALOG_CONTENT,
	SECONDARY_BUTTON,
} from "#/components/budget/formStyles";
import { useExpenseCount } from "#/components/budget/SummaryPanel";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { CATEGORY_ERROR, categoryErrorCode } from "#/lib/budget";
import { BUDGET_QUERY_KEY, deleteCategory } from "#/lib/budget.functions";
import { useT } from "#/lib/i18n";
import { cn } from "#/lib/utils";

/**
 * "Delete" button with a confirmation dialog. A category that still has expenses
 * cannot be deleted, so the dialog explains why instead of offering to delete it.
 */
export function DeleteCategoryDialog({
	category,
}: {
	category: { id: number; name: string; color: string; expenseCount: number };
}) {
	const t = useT();
	const expenseCount = useExpenseCount();
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);

	const mutation = useMutation({
		mutationFn: () => deleteCategory({ data: { id: category.id } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY });
			setOpen(false);
		},
		onError: (error) => {
			// Someone added an expense (or deleted the category) meanwhile: refresh the list.
			if (categoryErrorCode(error)) {
				queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY });
			}
		},
	});

	const errorCode = mutation.isError ? categoryErrorCode(mutation.error) : null;
	const blocked =
		category.expenseCount > 0 || errorCode === CATEGORY_ERROR.inUse;

	function handleOpenChange(next: boolean) {
		if (next) mutation.reset();
		setOpen(next);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<button
					type="button"
					className={cn(
						SECONDARY_BUTTON,
						"px-3 py-1.5 text-xs hover:border-red-300 hover:text-red-300",
					)}
					aria-label={`${t("deleteCategory")}: ${category.name}`}
				>
					<Trash2 className="h-3.5 w-3.5" />
					<span className="hidden sm:inline">{t("deleteCategory")}</span>
				</button>
			</DialogTrigger>
			<DialogContent className={DIALOG_CONTENT}>
				<DialogHeader>
					<DialogTitle className="display-title flex items-center gap-2 text-2xl">
						{blocked && <Ban className="h-5 w-5 shrink-0 text-red-300" />}
						{t(blocked ? "deleteCategoryBlockedTitle" : "deleteCategoryTitle")}
					</DialogTitle>
					<DialogDescription className="text-white/75">
						{t(blocked ? "deleteCategoryBlocked" : "deleteCategoryConfirm")}
					</DialogDescription>
				</DialogHeader>

				<p className="m-0 inline-flex items-center gap-2 text-sm">
					<span
						className="h-3 w-3 rounded-full"
						style={{ backgroundColor: category.color }}
					/>
					<span className="font-semibold">{category.name}</span>
					{category.expenseCount > 0 && (
						<span className="opacity-75">
							· {expenseCount(category.expenseCount)}
						</span>
					)}
				</p>

				{mutation.isError && !blocked && (
					<p role="alert" className="m-0 text-sm text-red-300">
						{t(
							errorCode === CATEGORY_ERROR.notFound
								? "errorCategoryNotFound"
								: "errorCategoryDelete",
						)}
					</p>
				)}

				<DialogFooter className="gap-2 pt-2">
					<button
						type="button"
						onClick={() => handleOpenChange(false)}
						className={SECONDARY_BUTTON}
					>
						{t(blocked ? "close" : "cancel")}
					</button>
					{!blocked && (
						<button
							type="button"
							disabled={mutation.isPending}
							onClick={() => mutation.mutate()}
							className={DANGER_BUTTON}
						>
							<Trash2 className="h-4 w-4" />
							{mutation.isPending ? t("deleting") : t("deleteCategory")}
						</button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
