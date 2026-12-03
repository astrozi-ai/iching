import { describe, expect, it } from "vitest";
import type { WallClockTime } from "../time/birth-instant.ts";
import { SOLAR_TERMS, solarTermOf } from "./solar-term.ts";

function clock(year: number, month: number, day: number, hour: number, minute = 0): WallClockTime {
  return { year, month, day, hour, minute, second: 0 };
}

describe("Given the solar-term table", () => {
  it("Then it lists 24 terms starting from 冬至 in tyme4ts order", () => {
    expect(SOLAR_TERMS).toHaveLength(24);
    expect(new Set(SOLAR_TERMS).size).toBe(24);
    expect([SOLAR_TERMS[0], SOLAR_TERMS[3], SOLAR_TERMS[12]]).toEqual(["冬至", "立春", "夏至"]);
  });
});

describe("Given a clock on the day 立夏 begins (2024-05-05, about 08:10 Beijing)", () => {
  it("When the boundary is term-day Then the whole day is already 立夏", () => {
    expect(solarTermOf(clock(2024, 5, 5, 0, 30), "term-day")).toBe("立夏");
  });

  it("When the boundary is term-moment Then it is still 谷雨 before the moment and 立夏 after", () => {
    expect(solarTermOf(clock(2024, 5, 5, 0, 30), "term-moment")).toBe("谷雨");
    expect(solarTermOf(clock(2024, 5, 5, 12, 0), "term-moment")).toBe("立夏");
  });
});

describe("Given a clock in the middle of a term", () => {
  it("Then both boundaries agree", () => {
    const mid = clock(2024, 5, 10, 14, 30);
    expect(solarTermOf(mid, "term-day")).toBe("立夏");
    expect(solarTermOf(mid, "term-moment")).toBe("立夏");
  });
});
