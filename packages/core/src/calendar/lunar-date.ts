/**
 * 钟面 → 农历日：农历年月日、是否闰月、下一个农历月、农历年干支，只经 tyme4ts 算一次。
 *
 * 自 @iching/ziwei `src/chart.ts` 的 `lunarFactsOf` 迁入（地基方案阶段 2，紫微改用 core 历法）：
 * - 换日按 `dayBoundaryRule`：只有 `zi-hour-23`（子初换日）在 23 点读次日；`midnight-00`、`late-zi-same-day`
 *   都读钟面当日（见 `conventions.ts` 三档的定义）。
 * - 年取农历日所在的农历年（正月初一换年），年干支是这一农历年的干支。
 * - `nextMonth` 是紧接这个农历月的下一个月的月份；闰月的下一个月由 tyme4ts 给，不在本地推算。
 */
import { SolarDay } from "tyme4ts";
import type { DayBoundaryRule } from "../conventions.ts";
import type { WallClockTime } from "../time/birth-instant.ts";
import { type GanZhi, ganZhiOf } from "./sexagenary.ts";

/** 一个钟面读成的农历日。 */
export interface LunarDate {
  /** 农历年（正月初一换年）。 */
  year: number;
  /** 农历月份 1-12；闰月写它所闰的月份。 */
  month: number;
  isLeapMonth: boolean;
  day: number;
  /** 紧接这个月的下一个农历月的月份：闰四月的下一个月是五月；下一个月若是闰月，写它所闰的月份（1990 年五月的下一个月是闰五月，写 5）。 */
  nextMonth: number;
  /** 农历年的干支。 */
  yearGanZhi: GanZhi;
}

/**
 * 钟面所在的农历日。`clock` 须是存在的公历时刻（先过 `assertGregorianClock`）；
 * `dayBoundaryRule` 只决定 23 点那一个钟头读当日还是次日。
 */
export function lunarDateOf(clock: WallClockTime, dayBoundaryRule: DayBoundaryRule): LunarDate {
  const calendarDay = SolarDay.fromYmd(clock.year, clock.month, clock.day);
  const readDay = dayBoundaryRule === "zi-hour-23" && clock.hour === 23 ? calendarDay.next(1) : calendarDay;
  const lunarDay = readDay.getLunarDay();
  const lunarMonth = lunarDay.getLunarMonth();
  return {
    year: lunarMonth.getLunarYear().getYear(),
    month: lunarMonth.getMonth(),
    isLeapMonth: lunarMonth.isLeap(),
    day: lunarDay.getDay(),
    nextMonth: lunarMonth.next(1).getMonth(),
    yearGanZhi: ganZhiOf(lunarMonth.getLunarYear().getSixtyCycle()),
  };
}
