import { describe, expect, it } from "bun:test";
import type { WallClockTime } from "../time/birth-instant.ts";
import { BEIJING_NOON, clockLabel, SHANGHAI_DST_NOON_AS_BEIJING } from "./__tests__/fixtures/synthetic/sexagenary.ts";
import { assertGregorianClock, childLimitOf, fourPillarsOf, type GanZhi } from "./sexagenary.ts";

function clock(year: number, month: number, day: number, hour: number, minute = 0, second = 0): WallClockTime {
  return { year, month, day, hour, minute, second };
}

const text = ({ stem, branch }: GanZhi) => `${stem}${branch}`;

describe("Given a birth moment When its four pillars are read", () => {
  it(`Then ${clockLabel(BEIJING_NOON)} Beijing is 庚午 壬午 戊辰 戊午`, () => {
    const noon = BEIJING_NOON;
    const pillars = fourPillarsOf(noon, noon, "zi-hour-23");
    expect([pillars.year, pillars.month, pillars.day, pillars.hour].map(text)).toEqual(["庚午", "壬午", "戊辰", "戊午"]);
  });

  it("Then the year and month pillars change at 立春 by the solar-term clock, not by the day-hour clock", () => {
    // 2024 立春在 2024-02-04 16 时许（北京时间）；前后各取一小时，避开秒级差异。
    const before = fourPillarsOf(clock(2024, 2, 4, 15), clock(2024, 2, 4, 15), "zi-hour-23");
    const after = fourPillarsOf(clock(2024, 2, 4, 18), clock(2024, 2, 4, 15), "zi-hour-23");
    expect([text(before.year), text(before.month)]).toEqual(["癸卯", "乙丑"]);
    expect([text(after.year), text(after.month)]).toEqual(["甲辰", "丙寅"]);
    expect(after.day).toEqual(before.day);
    expect(after.hour).toEqual(before.hour);
  });

  it("Then the day and hour pillars follow the day-hour clock alone", () => {
    const solarTerm = clock(2024, 6, 15, 12);
    const morning = fourPillarsOf(solarTerm, clock(2024, 6, 15, 8), "zi-hour-23");
    const nextDay = fourPillarsOf(solarTerm, clock(2024, 6, 16, 8), "zi-hour-23");
    expect(morning.year).toEqual(nextDay.year);
    expect(morning.month).toEqual(nextDay.month);
    expect(text(morning.day)).not.toBe(text(nextDay.day));
    expect(morning.hour.branch).toBe("辰");
  });

  it("Then at 23:30 子初换日 moves the day and 子初不换日 keeps it, both in a 子 hour", () => {
    const late = clock(2024, 6, 15, 23, 30);
    const zi23 = fourPillarsOf(late, late, "zi-hour-23");
    const sameDay = fourPillarsOf(late, late, "late-zi-same-day");
    const evening = fourPillarsOf(late, clock(2024, 6, 15, 21), "zi-hour-23");
    expect(zi23.hour.branch).toBe("子");
    expect(sameDay.hour.branch).toBe("子");
    expect(sameDay.day).toEqual(evening.day);
    expect(zi23.day).not.toEqual(evening.day);
  });

  it("Then a provider choice on one call does not leak into the next", () => {
    const late = clock(2024, 6, 15, 23, 30);
    const first = fourPillarsOf(late, late, "zi-hour-23");
    fourPillarsOf(late, late, "late-zi-same-day");
    expect(fourPillarsOf(late, late, "zi-hour-23")).toEqual(first);
  });
});

describe("Given a birth moment and a gender When 起运 is read", () => {
  // SHANGHAI_DST_NOON_AS_BEIJING: 夏令时下的上海正午写成北京时间；@iching/bazi 的同一例给 startAgeExact 1.7524。
  it(`Then a 庚午 (yang) year male born ${clockLabel(SHANGHAI_DST_NOON_AS_BEIJING)} Beijing runs forward, 1 year 9 months 0 days 56 minutes`, () => {
    const limit = childLimitOf(SHANGHAI_DST_NOON_AS_BEIJING, "male");
    expect(limit.forward).toBe(true);
    expect([limit.years, limit.months, limit.days, limit.hours, limit.minutes]).toEqual([1, 9, 0, 0, 56]);
    expect(limit.startTime).toEqual(SHANGHAI_DST_NOON_AS_BEIJING);
  });

  it("Then the same birth for a female runs backward", () => {
    expect(childLimitOf(SHANGHAI_DST_NOON_AS_BEIJING, "female").forward).toBe(false);
  });

  it("Then the end time lies after the start time by the counted span", () => {
    const { startTime, endTime } = childLimitOf(SHANGHAI_DST_NOON_AS_BEIJING, "male");
    const millis = (time: WallClockTime) =>
      Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute, time.second);
    const years = (millis(endTime) - millis(startTime)) / (365.2422 * 86_400_000);
    expect(Number(years.toFixed(4))).toBe(1.7524);
  });
});

describe("Given a clock When it is checked as a Gregorian date", () => {
  it("Then a real date passes", () => {
    expect(() => assertGregorianClock(clock(2024, 2, 29, 12))).not.toThrow();
  });

  it("Then a date that does not exist is refused", () => {
    expect(() => assertGregorianClock(clock(2023, 2, 29, 12))).toThrow();
  });
});
