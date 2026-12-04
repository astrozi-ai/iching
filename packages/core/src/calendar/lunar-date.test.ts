import { describe, expect, it } from "vitest";
import { BirthInputError } from "../time/birth-input-error.ts";
import type { WallClockTime } from "../time/birth-instant.ts";
import { hourBranchOf, shichenOf } from "./birth-input.ts";
import { lunarDateOf } from "./lunar-date.ts";

function clock(year: number, month: number, day: number, hour: number): WallClockTime {
  return { year, month, day, hour, minute: 30, second: 0 };
}

describe("Given a clock inside a leap month (2001-06-15 is 闰四月廿四)", () => {
  it("When it is read as a lunar date Then it is the leap month, and the next month is 五月", () => {
    expect(lunarDateOf(clock(2001, 6, 15, 12), "late-zi-same-day")).toEqual({
      year: 2001,
      month: 4,
      isLeapMonth: true,
      day: 24,
      nextMonth: 5,
      yearGanZhi: { stem: "辛", branch: "巳" },
    });
  });
});

describe("Given a month followed by its own leap month (1990 五月, then 闰五月)", () => {
  it("When it is read Then the next month carries the leap month's number", () => {
    expect(lunarDateOf(clock(1990, 6, 15, 12), "late-zi-same-day")).toMatchObject({ month: 5, isLeapMonth: false, day: 23, nextMonth: 5 });
  });
});

describe("Given a clock in 腊月 before 春节 (2024-01-15 is 2023 腊月初五)", () => {
  it("When it is read Then the year is the lunar year 2023 癸卯 and the next month is 正月", () => {
    expect(lunarDateOf(clock(2024, 1, 15, 12), "late-zi-same-day")).toEqual({
      year: 2023,
      month: 12,
      isLeapMonth: false,
      day: 5,
      nextMonth: 1,
      yearGanZhi: { stem: "癸", branch: "卯" },
    });
  });
});

describe("Given 除夕 at 23:30 (2024-02-09; 春节 is 2024-02-10)", () => {
  const eve = clock(2024, 2, 9, 23);

  it("When the day boundary is late-zi-same-day or midnight-00 Then it is still 除夕 of 癸卯", () => {
    for (const rule of ["late-zi-same-day", "midnight-00"] as const) {
      expect(lunarDateOf(eve, rule)).toMatchObject({ year: 2023, month: 12, day: 30, yearGanZhi: { stem: "癸", branch: "卯" } });
    }
  });

  it("When the day boundary is zi-hour-23 Then it is already 正月初一 of 甲辰", () => {
    expect(lunarDateOf(eve, "zi-hour-23")).toMatchObject({ year: 2024, month: 1, day: 1, yearGanZhi: { stem: "甲", branch: "辰" } });
  });

  it("When the hour is not 23 Then every day boundary reads the calendar day", () => {
    const before = clock(2024, 2, 9, 22);
    expect(lunarDateOf(before, "zi-hour-23")).toEqual(lunarDateOf(before, "late-zi-same-day"));
  });
});

describe("Given an hour of the day", () => {
  it("When its 时辰 branch is read Then 23:00 and 00:00 are both 子 and each branch spans two hours", () => {
    expect([0, 1, 2, 11, 12, 13, 22, 23].map(hourBranchOf)).toEqual(["子", "丑", "丑", "午", "午", "未", "亥", "子"]);
    expect(shichenOf(23)).toBe(`${hourBranchOf(23)}时`);
  });

  it("When the hour is out of range Then it is refused", () => {
    expect(() => hourBranchOf(24)).toThrow(BirthInputError);
    expect(() => hourBranchOf(1.5)).toThrow(BirthInputError);
  });
});
