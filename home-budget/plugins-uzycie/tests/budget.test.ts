import { describe, expect, it } from "vitest";
import {
	CATEGORY_ERROR,
	CATEGORY_PALETTE,
	categoryErrorCode,
	defaultExpenseDate,
	formatPLN,
	isAfterCurrent,
	MAX_CATEGORY_NAME,
	monthKey,
	normalizeCategory,
	parseAmountToGrosze,
	parsePeriodSearch,
	pivotYear,
	pluralForm,
	previousMonth,
	shiftPeriod,
	suggestCategoryColor,
	validateCategory,
	validateNewExpense,
} from "#/lib/budget";

const NOW = new Date(2026, 10, 20); // 20 Nov 2026

describe("formatPLN", () => {
	it("formats grosze as PLN in both languages", () => {
		expect(formatPLN(1234567, "pl").replace(/\s/g, " ")).toBe("12 345,67 zł");
		expect(formatPLN(123456, "en").replace(/\s/g, " ")).toBe("PLN 1,234.56");
	});
});

describe("period helpers", () => {
	it("builds the month key used as a date prefix", () => {
		expect(monthKey(2026, 3)).toBe("2026-03");
	});

	it("wraps previous month across years", () => {
		expect(previousMonth(2026, 1)).toEqual({ year: 2025, month: 12 });
		expect(previousMonth(2026, 5)).toEqual({ year: 2026, month: 4 });
	});

	it("shifts by months in the month view and by years in the year view", () => {
		expect(shiftPeriod({ view: "month", year: 2026, month: 12 }, 1)).toEqual({
			view: "month",
			year: 2027,
			month: 1,
		});
		expect(shiftPeriod({ view: "month", year: 2026, month: 1 }, -1)).toEqual({
			view: "month",
			year: 2025,
			month: 12,
		});
		expect(shiftPeriod({ view: "year", year: 2026, month: 4 }, -1)).toEqual({
			view: "year",
			year: 2025,
			month: 4,
		});
	});

	it("detects periods after the current one", () => {
		expect(isAfterCurrent({ view: "month", year: 2026, month: 12 }, NOW)).toBe(
			true,
		);
		expect(isAfterCurrent({ view: "month", year: 2026, month: 11 }, NOW)).toBe(
			false,
		);
		expect(isAfterCurrent({ view: "year", year: 2026, month: 12 }, NOW)).toBe(
			false,
		);
		expect(isAfterCurrent({ view: "year", year: 2027, month: 1 }, NOW)).toBe(
			true,
		);
	});
});

describe("parsePeriodSearch", () => {
	it("defaults to the current month", () => {
		expect(parsePeriodSearch({}, NOW)).toEqual({
			view: "month",
			year: 2026,
			month: 11,
		});
	});

	it("accepts valid params and rejects invalid ones", () => {
		expect(
			parsePeriodSearch({ view: "year", year: 2025, month: 3 }, NOW),
		).toEqual({ view: "year", year: 2025, month: 3 });
		expect(
			parsePeriodSearch({ view: "week", year: "abc", month: 13 }, NOW),
		).toEqual({ view: "month", year: 2026, month: 11 });
	});
});

describe("pivotYear", () => {
	it("creates 12 rows with zeros for missing months and categories", () => {
		const rows = pivotYear(
			[
				{ month: 1, categoryId: 1, total: 100 },
				{ month: 1, categoryId: 2, total: 50 },
				{ month: 12, categoryId: 2, total: 75 },
			],
			[1, 2],
		);
		expect(rows).toHaveLength(12);
		expect(rows[0]).toEqual({ month: 1, "cat-1": 100, "cat-2": 50 });
		expect(rows[5]).toEqual({ month: 6, "cat-1": 0, "cat-2": 0 });
		expect(rows[11]).toEqual({ month: 12, "cat-1": 0, "cat-2": 75 });
	});
});

describe("parseAmountToGrosze", () => {
	it("accepts comma or dot decimals and spaces", () => {
		expect(parseAmountToGrosze("12,50")).toBe(1250);
		expect(parseAmountToGrosze("12.5")).toBe(1250);
		expect(parseAmountToGrosze("1 234,56")).toBe(123456);
		expect(parseAmountToGrosze("99")).toBe(9900);
		expect(parseAmountToGrosze("0,01")).toBe(1);
	});

	it("rejects invalid, zero, negative and over-precise amounts", () => {
		for (const input of ["", "abc", "0", "0,00", "-5", "1,234", "1.2.3"]) {
			expect(parseAmountToGrosze(input)).toBeNull();
		}
	});
});

describe("validateNewExpense", () => {
	const valid = {
		name: "Groceries",
		date: "2026-11-20",
		categoryId: 1,
		amount: 1250,
	};

	it("accepts a valid expense", () => {
		expect(validateNewExpense(valid)).toEqual([]);
	});

	it("reports each invalid field", () => {
		expect(
			validateNewExpense({
				name: "   ",
				date: "2026-02-30",
				categoryId: 0,
				amount: Number.NaN,
			}),
		).toEqual(["name", "date", "categoryId", "amount"]);
	});
});

describe("defaultExpenseDate", () => {
	it("uses today for the current month, otherwise the 1st", () => {
		expect(defaultExpenseDate(2026, 11, NOW)).toBe("2026-11-20");
		expect(defaultExpenseDate(2026, 3, NOW)).toBe("2026-03-01");
	});
});

describe("pluralForm", () => {
	it("uses one/many in English", () => {
		expect(pluralForm(1, "en")).toBe("one");
		expect(pluralForm(0, "en")).toBe("many");
		expect(pluralForm(3, "en")).toBe("many");
	});

	it("uses one/few/many in Polish", () => {
		expect(pluralForm(1, "pl")).toBe("one");
		expect([2, 3, 4, 22, 104].map((n) => pluralForm(n, "pl"))).toEqual(
			Array(5).fill("few"),
		);
		expect(
			[0, 5, 11, 12, 14, 21, 25, 112].map((n) => pluralForm(n, "pl")),
		).toEqual(Array(8).fill("many"));
	});
});

describe("category helpers", () => {
	it("normalizes name and colour", () => {
		expect(normalizeCategory({ name: "  Pets ", color: " #ABCDEF " })).toEqual({
			name: "Pets",
			color: "#abcdef",
		});
	});

	it("validates name and colour", () => {
		expect(validateCategory({ name: "Pets", color: "#a1b2c3" })).toEqual([]);
		expect(validateCategory({ name: "", color: "#a1b2c3" })).toEqual(["name"]);
		expect(
			validateCategory({
				name: "x".repeat(MAX_CATEGORY_NAME + 1),
				color: "#a1b2c3",
			}),
		).toEqual(["name"]);
		expect(validateCategory({ name: "Pets", color: "red" })).toEqual(["color"]);
		expect(validateCategory({ name: "Pets", color: "#abc" })).toEqual([
			"color",
		]);
	});

	it("suggests the first unused palette colour", () => {
		expect(suggestCategoryColor([])).toBe(CATEGORY_PALETTE[0]);
		expect(suggestCategoryColor([CATEGORY_PALETTE[0].toUpperCase()])).toBe(
			CATEGORY_PALETTE[1],
		);
		expect(suggestCategoryColor([...CATEGORY_PALETTE])).toBe(
			CATEGORY_PALETTE[0],
		);
	});

	it("extracts category error codes from server errors", () => {
		expect(
			categoryErrorCode(new Error(`Invalid: ${CATEGORY_ERROR.inUse}`)),
		).toBe(CATEGORY_ERROR.inUse);
		expect(categoryErrorCode(new Error("boom"))).toBeNull();
		expect(categoryErrorCode(undefined)).toBeNull();
	});
});
