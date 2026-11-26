import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";

export type Language = "en" | "pl";

const en = {
	brand: "Home budget",
	navHome: "Home",
	navAbout: "About",
	navDocs: "Docs",
	themeLight: "Light",
	themeDark: "Dark",
	themeAuto: "System",
	languageSwitch: "Przełącz na polski",
	dashboardTitle: "Household",
	dashboardTitleAccent: "budget",
	dashboardSubtitle: "Where did the money go?",
	viewMonth: "Month",
	viewYear: "Year",
	previousPeriod: "Previous period",
	nextPeriod: "Next period",
	summaryTitle: "Summary",
	totalSpent: "Total spent",
	vsPreviousMonth: "vs previous month",
	monthlyAverage: "Monthly average",
	expenseCountOne: "expense",
	expenseCountFew: "expenses",
	expenseCountMany: "expenses",
	monthsWithData: "months with expenses",
	byCategory: "Spending by category",
	byCategoryMonthly: "Spending by category, month by month",
	noExpensesPeriod: "No expenses in this period.",
	recentExpenses: "Recent expenses",
	noExpensesMonth: "No expenses recorded for this month.",
	columnDate: "Date",
	columnName: "Expense",
	columnCategory: "Category",
	columnAmount: "Amount",
	addExpense: "Add expense",
	addExpenseTitle: "New expense",
	addExpenseDescription: "Record a household expense. Amounts are in PLN.",
	fieldName: "Name",
	fieldNamePlaceholder: "e.g. Groceries — Lidl",
	fieldDate: "Date",
	fieldCategory: "Category",
	fieldCategoryPlaceholder: "Choose a category",
	fieldAmount: "Amount (PLN)",
	errorName: "Enter a name (up to 120 characters).",
	errorDate: "Enter a valid date.",
	errorCategory: "Choose a category.",
	errorAmount: "Enter a positive amount, e.g. 12.50.",
	errorSave: "Could not save the expense. Please try again.",
	cancel: "Cancel",
	save: "Save expense",
	saving: "Saving…",
	navCategories: "Categories",
	categoriesTitle: "Expense",
	categoriesTitleAccent: "categories",
	categoriesSubtitle: "Group your spending and pick the colour used in charts.",
	noCategories: "No categories yet. Add the first one.",
	columnExpenses: "Expenses",
	columnActions: "Actions",
	addCategory: "Add category",
	addCategoryTitle: "New category",
	editCategoryTitle: "Edit category",
	categoryFormDescription:
		"Choose a unique name and the colour used in charts and badges.",
	fieldCategoryNamePlaceholder: "e.g. Pets",
	fieldColor: "Colour",
	errorCategoryName: "Enter a name (up to 40 characters).",
	errorColor: "Choose a colour in #rrggbb format.",
	errorCategoryNameTaken: "A category with this name already exists.",
	errorCategoryNotFound:
		"This category no longer exists. Refresh the page and try again.",
	errorCategorySave: "Could not save the category. Please try again.",
	errorCategoryDelete: "Could not delete the category. Please try again.",
	saveCategory: "Save category",
	editCategory: "Edit",
	deleteCategory: "Delete",
	deleteCategoryTitle: "Delete this category?",
	deleteCategoryConfirm:
		"The category will be removed permanently. This cannot be undone.",
	deleteCategoryBlockedTitle: "This category cannot be deleted",
	deleteCategoryBlocked:
		"It still has expenses assigned to it. Only a category with no expenses can be deleted.",
	deleting: "Deleting…",
	close: "Close",
	aboutTitleAccent: "About",
	aboutTitle: "this starter",
	aboutIntro: "Starter project for the course",
	courseName: "Claude Code in a nutshell — for programmers and beyond",
	rights: "All rights reserved.",
	builtWith: "Built with TanStack Start",
};

export type MessageKey = keyof typeof en;

// Typed against `en`, so a missing Polish translation is a compile error.
const pl: Record<MessageKey, string> = {
	brand: "Budżet domowy",
	navHome: "Start",
	navAbout: "O projekcie",
	navDocs: "Dokumentacja",
	themeLight: "Jasny",
	themeDark: "Ciemny",
	themeAuto: "Systemowy",
	languageSwitch: "Switch to English",
	dashboardTitle: "Budżet",
	dashboardTitleAccent: "domowy",
	dashboardSubtitle: "Na co poszły pieniądze?",
	viewMonth: "Miesiąc",
	viewYear: "Rok",
	previousPeriod: "Poprzedni okres",
	nextPeriod: "Następny okres",
	summaryTitle: "Podsumowanie",
	totalSpent: "Wydano łącznie",
	vsPreviousMonth: "względem poprzedniego miesiąca",
	monthlyAverage: "Średnio miesięcznie",
	expenseCountOne: "wydatek",
	expenseCountFew: "wydatki",
	expenseCountMany: "wydatków",
	monthsWithData: "miesięcy z wydatkami",
	byCategory: "Wydatki według kategorii",
	byCategoryMonthly: "Wydatki według kategorii, miesiąc po miesiącu",
	noExpensesPeriod: "Brak wydatków w tym okresie.",
	recentExpenses: "Ostatnie wydatki",
	noExpensesMonth: "Brak wydatków w tym miesiącu.",
	columnDate: "Data",
	columnName: "Wydatek",
	columnCategory: "Kategoria",
	columnAmount: "Kwota",
	addExpense: "Dodaj wydatek",
	addExpenseTitle: "Nowy wydatek",
	addExpenseDescription: "Zapisz wydatek domowy. Kwoty podawane są w PLN.",
	fieldName: "Nazwa",
	fieldNamePlaceholder: "np. Zakupy — Lidl",
	fieldDate: "Data",
	fieldCategory: "Kategoria",
	fieldCategoryPlaceholder: "Wybierz kategorię",
	fieldAmount: "Kwota (PLN)",
	errorName: "Podaj nazwę (maks. 120 znaków).",
	errorDate: "Podaj poprawną datę.",
	errorCategory: "Wybierz kategorię.",
	errorAmount: "Podaj dodatnią kwotę, np. 12,50.",
	errorSave: "Nie udało się zapisać wydatku. Spróbuj ponownie.",
	cancel: "Anuluj",
	save: "Zapisz wydatek",
	saving: "Zapisywanie…",
	navCategories: "Kategorie",
	categoriesTitle: "Kategorie",
	categoriesTitleAccent: "wydatków",
	categoriesSubtitle: "Grupuj wydatki i wybierz kolor używany na wykresach.",
	noCategories: "Brak kategorii. Dodaj pierwszą.",
	columnExpenses: "Wydatki",
	columnActions: "Akcje",
	addCategory: "Dodaj kategorię",
	addCategoryTitle: "Nowa kategoria",
	editCategoryTitle: "Edytuj kategorię",
	categoryFormDescription:
		"Wybierz unikalną nazwę i kolor używany na wykresach i etykietach.",
	fieldCategoryNamePlaceholder: "np. Zwierzęta",
	fieldColor: "Kolor",
	errorCategoryName: "Podaj nazwę (maks. 40 znaków).",
	errorColor: "Wybierz kolor w formacie #rrggbb.",
	errorCategoryNameTaken: "Kategoria o tej nazwie już istnieje.",
	errorCategoryNotFound:
		"Ta kategoria już nie istnieje. Odśwież stronę i spróbuj ponownie.",
	errorCategorySave: "Nie udało się zapisać kategorii. Spróbuj ponownie.",
	errorCategoryDelete: "Nie udało się usunąć kategorii. Spróbuj ponownie.",
	saveCategory: "Zapisz kategorię",
	editCategory: "Edytuj",
	deleteCategory: "Usuń",
	deleteCategoryTitle: "Usunąć tę kategorię?",
	deleteCategoryConfirm:
		"Kategoria zostanie trwale usunięta. Tej operacji nie można cofnąć.",
	deleteCategoryBlockedTitle: "Tej kategorii nie można usunąć",
	deleteCategoryBlocked:
		"Ma przypisane wydatki. Usunąć można tylko kategorię bez wydatków.",
	deleting: "Usuwanie…",
	close: "Zamknij",
	aboutTitleAccent: "O",
	aboutTitle: "starterze",
	aboutIntro: "Projekt startowy do kursu",
	courseName: "Claude Code w pigułce — dla programistów i nie tylko",
	rights: "Wszelkie prawa zastrzeżone.",
	builtWith: "Zbudowane na TanStack Start",
};

const messages: Record<Language, Record<MessageKey, string>> = { en, pl };

const LanguageContext = createContext<{
	language: Language;
	setLanguage: (language: Language) => void;
}>({ language: "en", setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
	const [language, setLanguageState] = useState<Language>("en");

	// SSR always renders English; the stored or browser language is applied after hydration.
	useEffect(() => {
		const stored = window.localStorage.getItem("language");
		const initial =
			stored === "pl" || stored === "en"
				? stored
				: navigator.language.startsWith("pl")
					? "pl"
					: "en";
		setLanguageState(initial);
	}, []);

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	function setLanguage(next: Language) {
		setLanguageState(next);
		window.localStorage.setItem("language", next);
	}

	return (
		<LanguageContext.Provider value={{ language, setLanguage }}>
			{children}
		</LanguageContext.Provider>
	);
}

export function useLanguage() {
	return useContext(LanguageContext);
}

export function useT() {
	const { language } = useLanguage();
	return (key: MessageKey) => messages[language][key];
}
