/**
 * 二十四节气：某个钟面所在的节气，只经 tyme4ts 算一次。排盘包从这里取节气，不直接调 tyme4ts。
 *
 * 交节当天怎么算有两种口径，调用方必须指名，这里不给默认：
 * - `term-day`：交节那一天整天都算新节气（tyme4ts `SolarDay.getTerm`）。
 * - `term-moment`：到交节时刻才换新节气（tyme4ts `SolarTime.getTerm`）。
 *
 * 节气时刻是 tyme4ts 的北京时间，`clock` 要写成同一时刻的北京时间（同 `fourPillarsOf` 的 `solarTermClock`）。
 * 出处：两种口径都没有书面出处，状态 `unresolved`。`term-day` 是 astrozi-ai/qimen `LunarUtil.節氣`（ab1f4ad）
 * 原有的口径，随 @iching/qimen 迁入（fortune-algo #505）；`term-moment` 是 tyme4ts 提供的另一档。
 */
import { SolarTime } from "tyme4ts";
import type { WallClockTime } from "../time/birth-instant.ts";

/** 二十四节气，tyme4ts 的顺序：冬至为 0。 */
export const SOLAR_TERMS = [
  "冬至",
  "小寒",
  "大寒",
  "立春",
  "雨水",
  "惊蛰",
  "春分",
  "清明",
  "谷雨",
  "立夏",
  "小满",
  "芒种",
  "夏至",
  "小暑",
  "大暑",
  "立秋",
  "处暑",
  "白露",
  "秋分",
  "寒露",
  "霜降",
  "立冬",
  "小雪",
  "大雪",
] as const;

export type SolarTermName = (typeof SOLAR_TERMS)[number];

/** 交节当天的两种口径。 */
export type SolarTermBoundary = "term-day" | "term-moment";

function isSolarTermName(name: string): name is SolarTermName {
  return (SOLAR_TERMS as readonly string[]).includes(name);
}

/** `clock` 所在的节气。 */
export function solarTermOf(clock: WallClockTime, boundary: SolarTermBoundary): SolarTermName {
  const time = SolarTime.fromYmdHms(clock.year, clock.month, clock.day, clock.hour, clock.minute, clock.second);
  const name = (boundary === "term-day" ? time.getSolarDay().getTerm() : time.getTerm()).getName();
  if (!isSolarTermName(name)) throw new Error(`tyme4ts 给了不认识的节气名：${name}`);
  return name;
}
