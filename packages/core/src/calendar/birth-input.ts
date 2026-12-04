/**
 * 输入层：用户填的出生时刻 → 引擎收的公历时刻。
 *
 * 公历、农历（闰月必须显式）都只经 tyme4ts 换算一次；引擎从不见到农历数字。换算不了的
 * 输入（不存在的日期、该年没有的闰月、农历没说是不是闰月）抛 `BirthInputError`，不猜、不就近取。
 *
 * 自 @iching/bazi `src/input/birth-input.ts` 原样迁入（地基方案阶段 2）。
 * sourceRef: astrozi-ai/bazi `packages/bazi/src/input/birth-input.ts` @ 6072a43401099b896a4ba98e595200154aead0d3
 * 与上游的差异：
 * - `second` 必填并原样带进排盘（上游写死 0）：宿主请求带秒，立春等节气边界差几秒就换柱。
 * - `isLeapMonth` 可省：农历省略时抛 `LEAP_MONTH_REQUIRED`（上游无此码）；公历省略等同 false。
 */
import { LunarDay, LunarYear, SolarDay, SolarTime, SolarYear } from "tyme4ts";
import type { BranchName, GenderType } from "../core-types.ts";
import { BirthInputError } from "../time/birth-input-error.ts";

export type BirthCalendar = "gregorian" | "chinese-lunar";

export interface BirthInput {
  calendar: BirthCalendar;
  year: number;
  month: number;
  day: number;
  /** 农历必填：这个月是不是闰月。公历省略或为 false。 */
  isLeapMonth?: boolean;
  hour: number;
  minute: number;
  second: number;
  gender: GenderType;
}

function requireInteger(value: number, min: number, max: number, what: string): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new BirthInputError("INVALID_TIME", `${what} 必须是 ${min}-${max} 的整数，收到 ${value}`);
  }
}

function solarDayOf(input: BirthInput, isLeapMonth: boolean): SolarDay {
  try {
    if (input.calendar === "gregorian") return SolarDay.fromYmd(input.year, input.month, input.day);
    const month = isLeapMonth ? -input.month : input.month;
    return LunarDay.fromYmd(input.year, month, input.day).getSolarDay();
  } catch (cause) {
    const label = input.calendar === "gregorian" ? "公历" : `农历${isLeapMonth ? "闰" : ""}`;
    throw new BirthInputError(
      "INVALID_DATE",
      `${label} ${input.year} 年 ${input.month} 月 ${input.day} 日不存在（${(cause as Error).message}）`,
    );
  }
}

function leapMonthOf(input: BirthInput): boolean {
  if (input.calendar === "gregorian") {
    if (input.isLeapMonth === true) throw new BirthInputError("LEAP_MONTH_ON_GREGORIAN", "公历没有闰月");
    return false;
  }
  if (typeof input.isLeapMonth !== "boolean") {
    throw new BirthInputError("LEAP_MONTH_REQUIRED", "农历输入必须写明 isLeapMonth（是否闰月）");
  }
  return input.isLeapMonth;
}

/** A Gregorian birth clock and gender: a chart input before its timezone, solar policy and day-boundary rule are named. */
export interface GregorianBirth {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  gender: GenderType;
}

/** The Gregorian clock a chart engine takes, converted by tyme4ts. */
export function toGregorianBirth(input: BirthInput): GregorianBirth {
  const isLeapMonth = leapMonthOf(input);
  requireInteger(input.hour, 0, 23, "时");
  requireInteger(input.minute, 0, 59, "分");
  requireInteger(input.second, 0, 59, "秒");
  const day = solarDayOf(input, isLeapMonth);
  return {
    year: day.getYear(),
    month: day.getMonth(),
    day: day.getDay(),
    hour: input.hour,
    minute: input.minute,
    second: input.second,
    gender: input.gender,
  };
}

/** The same moment, read back as a lunar date (for the info line). */
export function lunarLabelOf(input: Pick<GregorianBirth, "year" | "month" | "day">): {
  year: number;
  month: number;
  isLeap: boolean;
  day: number;
  label: string;
} {
  const lunar = SolarDay.fromYmd(input.year, input.month, input.day).getLunarDay();
  const month = lunar.getLunarMonth();
  return {
    year: month.getLunarYear().getYear(),
    month: Math.abs(month.getMonth()),
    isLeap: month.isLeap(),
    day: lunar.getDay(),
    label: `${month.getName()}${lunar.getName()}`,
  };
}

/** One month a birth form can offer: its number, whether it is a leap month, its name and its length. */
export interface CalendarMonth {
  month: number;
  isLeap: boolean;
  label: string;
  days: number;
}

/**
 * The months of `year` in `calendar`, in order, from tyme4ts: twelve for 公历; for 农历 twelve or
 * thirteen, the leap month after the month it repeats (闰四月 after 四月).
 */
export function monthsOf(calendar: BirthCalendar, year: number): CalendarMonth[] {
  if (calendar === "gregorian") {
    return SolarYear.fromYear(year).getMonths().map((month) => ({
      month: month.getMonth(),
      isLeap: false,
      label: `${month.getMonth()}月`,
      days: month.getDayCount(),
    }));
  }
  return LunarYear.fromYear(year).getMonths().map((month) => ({
    month: Math.abs(month.getMonthWithLeap()),
    isLeap: month.isLeap(),
    label: month.getName(),
    days: month.getDayCount(),
  }));
}

/** The branch of the 时辰 an hour falls in (23:00 and 00:00 are both 子), from tyme4ts. */
export function hourBranchOf(hour: number): BranchName {
  requireInteger(hour, 0, 23, "时");
  return SolarTime.fromYmdHms(2000, 1, 1, hour, 0, 0).getLunarHour().getSixtyCycle().getEarthBranch().getName() as BranchName;
}

/** The 时辰 an hour falls in (23:00 and 00:00 are both 子时), from tyme4ts. */
export function shichenOf(hour: number): string {
  return `${hourBranchOf(hour)}时`;
}
