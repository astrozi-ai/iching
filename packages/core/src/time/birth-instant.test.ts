import { describe, expect, it } from "vitest";
import { BirthInputError } from "./birth-input-error.ts";
import { resolveBirthInstant, type WallClockTime } from "./birth-instant.ts";

function clock(
	year: number,
	month: number,
	day: number,
	hour: number,
	minute: number,
): WallClockTime {
	return { year, month, day, hour, minute, second: 0 };
}

function codeOf(run: () => unknown): string | undefined {
	try {
		run();
		return undefined;
	} catch (error) {
		expect(error).toBeInstanceOf(BirthInputError);
		return (error as BirthInputError).code;
	}
}

describe("Given a birth clock and an IANA timezone When it is read as a real moment", () => {
	it("Then a New York summer 10:00 is standard time 09:00 with 60 minutes deducted", () => {
		const instant = resolveBirthInstant(
			clock(2024, 7, 15, 10, 0),
			{ timezone: "America/New_York" },
			"none",
		);
		expect(instant.utcMillis).toBe(Date.UTC(2024, 6, 15, 14, 0, 0));
		expect(instant.standardTime).toEqual(clock(2024, 7, 15, 9, 0));
		expect(instant.deductedDstMinutes).toBe(60);
	});

	it("Then Shanghai in June 1943 deducts 60 minutes, though January and July of that year were both +9", () => {
		const instant = resolveBirthInstant(
			clock(1943, 6, 15, 12, 0),
			{ timezone: "Asia/Shanghai" },
			"none",
		);
		expect(instant.standardTime).toEqual(clock(1943, 6, 15, 11, 0));
		expect(instant.deductedDstMinutes).toBe(60);
	});

	it("Then each clock the zone cannot read as one moment is refused by name", () => {
		expect(
			codeOf(() =>
				resolveBirthInstant(clock(2024, 6, 20, 12, 0), { timezone: "Asia/Beijing" }, "none"),
			),
		).toBe("TIMEZONE_UNSUPPORTED");
		expect(
			codeOf(() =>
				resolveBirthInstant(clock(2024, 3, 10, 2, 30), { timezone: "America/New_York" }, "none"),
			),
		).toBe("LOCAL_TIME_NONEXISTENT");
		expect(
			codeOf(() =>
				resolveBirthInstant(clock(2024, 11, 3, 1, 30), { timezone: "America/New_York" }, "none"),
			),
		).toBe("LOCAL_TIME_AMBIGUOUS");
		expect(
			codeOf(() =>
				resolveBirthInstant(clock(2024, 1, 15, 12, 0), { timezone: "Europe/Dublin" }, "none"),
			),
		).toBe("NEGATIVE_DST_UNSUPPORTED");
	});
});

it("rejects explicit negative daylight saving under none and retains it under the solar policies", () => {
	const reading = clock(2024, 1, 15, 12, 0);
	const offsets = { utcOffsetMinutes: 0, standardOffsetMinutes: 60 };
	expect(codeOf(() => resolveBirthInstant(reading, offsets, "none"))).toBe(
		"NEGATIVE_DST_UNSUPPORTED",
	);
	expect(resolveBirthInstant(reading, offsets, "longitude-corrected")).toEqual({
		utcMillis: Date.UTC(2024, 0, 15, 12),
		standardTime: clock(2024, 1, 15, 13, 0),
		deductedDstMinutes: -60,
	});
});
