/**
 * Synthetic calendar reference inputs for the sexagenary tests. None of them is a person's
 * birth: each is a wall-clock moment picked to exercise a pillar or 起运 case, with expected
 * values cross-checked against the same example in @iching/bazi.
 */
import type { WallClockTime } from "../../../../time/birth-instant.ts";

/** 1990-07-02 12:00 Beijing: 庚午 壬午 戊辰 戊午. */
export const BEIJING_NOON: WallClockTime = {
	year: 1990,
	month: 7,
	day: 2,
	hour: 12,
	minute: 0,
	second: 0,
};

/**
 * Shanghai 1990-07-02 12:00 was under daylight saving time, so the real moment written in
 * Beijing time is 11:00; @iching/bazi gives startAgeExact 1.7524 for the same case.
 */
export const SHANGHAI_DST_NOON_AS_BEIJING: WallClockTime = { ...BEIJING_NOON, hour: 11 };

/** Writes a wall clock as `YYYY-MM-DD HH:MM` for test titles. */
export function clockLabel({ year, month, day, hour, minute }: WallClockTime): string {
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:${pad(minute)}`;
}
