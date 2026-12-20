/**
 * @iching/core/time：出生钟点 → 真实时刻、出生地标准时间、真太阳时钟面。
 * 时区数据由宿主经 `initTimezoneData` 提供。
 */
export { BirthInputError } from "./birth-input-error.ts";
export { initTimezoneData, resolveBirthInstant, wallClockAt } from "./birth-instant.ts";
export type { BirthInstant, WallClockTime } from "./birth-instant.ts";
export {
	equationOfTimeSeconds,
	solarClockOf,
	sourceRef as trueSolarTimeSourceRef,
} from "./true-solar-time.ts";
export type { TrueSolarTime } from "./true-solar-time.ts";
