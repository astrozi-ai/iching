/**
 * 历法到干支：四柱干支和起运节气间隔，只经 tyme4ts 算一次。排盘包从这里取干支，不直接调 tyme4ts。
 *
 * 规则出处（自 @iching/bazi `chart/FourPillarsCalculator.ts`、`chart/MajorPeriodCalculator.ts` 原样迁入，地基方案阶段 2）：
 * - 年柱、月柱、起运按真实时刻和节气时刻做绝对比较；日柱、时柱读出生地标准时间或真太阳时钟面，且必须取自同一钟面
 *   （时干由日干推出）：`author_guidance: AstroZi, 2026-11-08`（Q1「C」）；`author_guidance: AstroZi, 2026-11-09`
 *   （fortune-algo #63 裁定 1（评论 6731954492））。
 * - 子初换日两档都是 tyme4ts 的 provider：`zi-hour-23` 是 `LunarHour` 自带的默认 provider，`late-zi-same-day`
 *   每次新建 `LunarSect2EightCharProvider`（`author_guidance: AstroZi, 2026-11-08`「用户可调整，子初是否换日」）。
 *   不给 `LunarHour.provider` 赋值：它是进程级状态，并发排盘会互相串档。
 * - 起运用 tyme4ts `ChildLimit`（`IMPLEMENTED_CALCULATION_CONVENTIONS.qiyunMethod`）。
 * - 年干支与流月（`yearGanZhiOf`、`monthPillarsOf`）自 astrozi-ai/bazi `packages/bazi/src/paipan/calendar.ts` 迁入
 *   （地基方案阶段 2）：都读 tyme4ts `SixtyCycleYear`，月以节起（立春起寅月），节气时刻按 tyme4ts 的北京时间。
 * - 流月的节日在 1900–2240 年读 `./month-term-days.ts`：那张表由 tyme4ts 原样导出，`--check` 核对漂移；表外年份照旧
 *   现算（fortune-algo #651）。月柱干支两种情况都读 tyme4ts。
 */
import {
	ChildLimit,
	EightChar,
	Gender,
	LunarSect2EightCharProvider,
	type SixtyCycle,
	type SixtyCycleMonth,
	SixtyCycleYear,
	SolarTime,
} from "tyme4ts";
import type { ImplementedDayBoundaryRule } from "../conventions.ts";
import type { BranchName, GenderType, StemName } from "../core-types.ts";
import type { WallClockTime } from "../time/birth-instant.ts";
import { monthTermDaysOf } from "./month-term-days.ts";
import { SOLAR_TERMS } from "./solar-term.ts";

/** 一柱干支。 */
export interface GanZhi {
	stem: StemName;
	branch: BranchName;
}

/** 四柱干支。 */
export interface FourPillarGanZhi {
	year: GanZhi;
	month: GanZhi;
	day: GanZhi;
	hour: GanZhi;
}

function solarTimeOf(time: WallClockTime): SolarTime {
	return SolarTime.fromYmdHms(time.year, time.month, time.day, time.hour, time.minute, time.second);
}

function wallClockOf(time: SolarTime): WallClockTime {
	return {
		year: time.getYear(),
		month: time.getMonth(),
		day: time.getDay(),
		hour: time.getHour(),
		minute: time.getMinute(),
		second: time.getSecond(),
	};
}

/** tyme4ts 的一个干支读成 `GanZhi`（包内共用，不从入口导出）。 */
export function ganZhiOf(cycle: SixtyCycle): GanZhi {
	return {
		stem: cycle.getHeavenStem().getName() as StemName,
		branch: cycle.getEarthBranch().getName() as BranchName,
	};
}

/**
 * 校验一个钟面读数是不是存在的公历时刻；不存在时抛 tyme4ts 的错误（例如 2023-02-29）。
 * 排盘包在读时区之前先过这一关。
 */
export function assertGregorianClock(time: WallClockTime): void {
	solarTimeOf(time);
}

/**
 * 四柱干支。`solarTermClock` 是真实时刻的任一种写法，只用来和节气时刻比（年柱、月柱）；
 * `dayHourClock` 是日柱、时柱读的钟面。
 */
export function fourPillarsOf(
	solarTermClock: WallClockTime,
	dayHourClock: WallClockTime,
	dayBoundaryRule: ImplementedDayBoundaryRule,
): FourPillarGanZhi {
	const solarTerm = solarTimeOf(solarTermClock).getLunarHour().getEightChar();
	const localHour = solarTimeOf(dayHourClock).getLunarHour();
	const local =
		dayBoundaryRule === "late-zi-same-day"
			? new LunarSect2EightCharProvider().getEightChar(localHour)
			: localHour.getEightChar();
	const eightChar = new EightChar(
		solarTerm.getYear(),
		solarTerm.getMonth(),
		local.getDay(),
		local.getHour(),
	);
	return {
		year: ganZhiOf(eightChar.getYear()),
		month: ganZhiOf(eightChar.getMonth()),
		day: ganZhiOf(eightChar.getDay()),
		hour: ganZhiOf(eightChar.getHour()),
	};
}

/** 起运：出生到下一个（顺）或上一个（逆）节的间隔，按 tyme4ts `ChildLimit` 折算。 */
export interface ChildLimitSpan {
	forward: boolean;
	years: number;
	months: number;
	days: number;
	hours: number;
	minutes: number;
	/** 折算的起点和终点，钟面与 `solarTermClock` 同一种写法。 */
	startTime: WallClockTime;
	endTime: WallClockTime;
}

/** 起运间隔。`solarTermClock` 同 `fourPillarsOf`。 */
export function childLimitOf(solarTermClock: WallClockTime, gender: GenderType): ChildLimitSpan {
	const limit = ChildLimit.fromSolarTime(
		solarTimeOf(solarTermClock),
		gender === "male" ? Gender.MAN : Gender.WOMAN,
	);
	return {
		forward: limit.isForward(),
		years: limit.getYearCount(),
		months: limit.getMonthCount(),
		days: limit.getDayCount(),
		hours: limit.getHourCount(),
		minutes: limit.getMinuteCount(),
		startTime: wallClockOf(limit.getStartTime()),
		endTime: wallClockOf(limit.getEndTime()),
	};
}

/** 一个干支年里的一个月：以哪个节起、节落在哪天（"M/D"，北京时间）、月柱干支。 */
export interface MonthPillar extends GanZhi {
	/** 1 起：1 是寅月（立春起），12 是丑月（小寒起，落在下一个公历年）。 */
	month: number;
	/** 起这个月的节，例如 `立春`。 */
	solarTerm: string;
	/** 节那天的公历月日，`M/D`。 */
	dateStr: string;
}

/** tyme4ts 收的年份范围；范围外不换算、不夹取。 */
function sixtyCycleYearOf(year: number): SixtyCycleYear {
	if (!Number.isInteger(year) || year < 1 || year > 9999) {
		throw new RangeError(`干支年份必须是 1-9999 的整数，收到 ${year}`);
	}
	return SixtyCycleYear.fromYear(year);
}

/** 公历年 `year` 所标的干支年（立春起的那一年）的干支，例如 2008 → 戊子。 */
export function yearGanZhiOf(year: number): GanZhi {
	return ganZhiOf(sixtyCycleYearOf(year).getSixtyCycle());
}

function computedMonthPillarOf(month: SixtyCycleMonth, index: number): MonthPillar {
	const day = month.getFirstDay().getSolarDay();
	const term = day.getTerm();
	if (!term.isJie())
		throw new Error(`tyme4ts 给的 ${month.getName()} 首日不是节：${term.getName()}`);
	return {
		...ganZhiOf(month.getSixtyCycle()),
		month: index + 1,
		solarTerm: term.getName(),
		dateStr: `${day.getMonth()}/${day.getDay()}`,
	};
}

/**
 * 每个月起月的节落在的公历月，寅月起：立春 2 月 … 大雪 12 月，小寒在次年 1 月。只用于表内年份，
 * 生成脚本逐年核对过（`open/core/scripts/generate-month-term-days.ts`）。
 */
export const JIE_GREGORIAN_MONTHS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1] as const;

/** 第 `index` 个月（0 = 寅月）起月的节：tyme4ts 的节气序号 `3 + 2 × index`（冬至为 0），与 `getFirstDay` 同一个序号。 */
export function jieOfMonth(index: number): string {
	const name = SOLAR_TERMS[(3 + 2 * index) % SOLAR_TERMS.length];
	if (name === undefined) throw new RangeError(`月序必须是 0-11，收到 ${index}`);
	return name;
}

function tabulatedMonthPillarOf(
	month: SixtyCycleMonth,
	index: number,
	days: readonly number[],
): MonthPillar {
	const day = days[index];
	if (day === undefined) throw new Error(`节日表缺第 ${index + 1} 月`);
	return {
		...ganZhiOf(month.getSixtyCycle()),
		month: index + 1,
		solarTerm: jieOfMonth(index),
		dateStr: `${JIE_GREGORIAN_MONTHS[index]}/${day}`,
	};
}

function monthsOfYear(year: number): SixtyCycleMonth[] {
	const months = sixtyCycleYearOf(year).getMonths();
	if (months.length !== 12) throw new Error(`tyme4ts 给 ${year} 年 ${months.length} 个月，不是 12`);
	return months;
}

/** 十二个流月，节日全部由 tyme4ts 现算。节日表由它导出，也拿它核对表。 */
export function computedMonthPillarsOf(year: number): MonthPillar[] {
	return monthsOfYear(year).map(computedMonthPillarOf);
}

/** 干支年 `year` 的十二个流月，寅月起：每月的节、节日和月柱。节日在表内年份读表，表外现算；月柱都读 tyme4ts 的月对象。 */
export function monthPillarsOf(year: number): MonthPillar[] {
	const months = monthsOfYear(year);
	const days = monthTermDaysOf(year);
	if (days === null) return months.map(computedMonthPillarOf);
	return months.map((month, index) => tabulatedMonthPillarOf(month, index, days));
}
