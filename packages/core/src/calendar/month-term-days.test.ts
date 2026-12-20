/**
 * 流月节日表（#651）：表内每一年读表的结果必须与 tyme4ts 现算逐项相同（节名、`M/D`、干、支、月序，连键序一起比）；
 * 表外年份照旧现算。
 */
import { describe, expect, it } from "vitest";
import { monthPillarsOf } from "./index.ts";
import {
	MONTH_TERM_DAYS_FIRST_YEAR,
	MONTH_TERM_DAYS_LAST_YEAR,
	monthTermDaysOf,
} from "./month-term-days.ts";
import { computedMonthPillarsOf } from "./sexagenary.ts";

const tableYears = Array.from(
	{ length: MONTH_TERM_DAYS_LAST_YEAR - MONTH_TERM_DAYS_FIRST_YEAR + 1 },
	(_, offset) => MONTH_TERM_DAYS_FIRST_YEAR + offset,
);

describe("Given every year the 节日 table covers When its twelve 流月 are read", () => {
	it("Then the table and tyme4ts give byte-identical rows for 1900–2240", () => {
		const mismatches = tableYears.filter(
			(year) =>
				JSON.stringify(monthPillarsOf(year)) !== JSON.stringify(computedMonthPillarsOf(year)),
		);
		expect(tableYears.length).toBe(341);
		expect(mismatches).toEqual([]);
	});

	it("Then each year in the table has twelve one-digit days", () => {
		for (const year of tableYears) {
			const days = monthTermDaysOf(year);
			expect(days).toHaveLength(12);
			expect(days?.every((day) => day >= 1 && day <= 9)).toBe(true);
		}
	});
});

describe("Given a year outside the 节日 table When its 流月 are read", () => {
	it("Then the table has no row and tyme4ts computes the same rows as before", () => {
		for (const year of [1, 1582, 1899, 2241, 3000, 9998]) {
			expect(monthTermDaysOf(year)).toBeNull();
			expect(JSON.stringify(monthPillarsOf(year))).toBe(
				JSON.stringify(computedMonthPillarsOf(year)),
			);
		}
	});

	it("Then a non-integer year has no table row and is still refused", () => {
		expect(monthTermDaysOf(2026.5)).toBeNull();
		expect(() => monthPillarsOf(2026.5)).toThrow(RangeError);
	});
});
