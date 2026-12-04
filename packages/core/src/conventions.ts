import { z } from "zod";

// ===== 计算约定 =====

/** 输入日期用的是哪本历。 */
export const calendarSchema = z.enum(["gregorian", "chinese-lunar"]);

/**
 * 真太阳时策略：
 * - `none`：日柱、时柱用出生地标准时间，不做经度或均时差修正
 * - `longitude-corrected`：只做经度时差修正
 * - `longitude-and-equation-of-time`：经度时差 + 均时差
 */
export const trueSolarTimePolicySchema = z.enum([
  "none",
  "longitude-corrected",
  "longitude-and-equation-of-time",
]);

/**
 * 换日规则：
 * - `zi-hour-23`：子初换日（23:00 起算次日）
 * - `midnight-00`：子正换日（00:00 起算次日）
 * - `late-zi-same-day`：晚子时不换日（23:00-24:00 仍作当日）
 */
export const dayBoundaryRuleSchema = z.enum(["zi-hour-23", "midnight-00", "late-zi-same-day"]);

/**
 * 起运法：
 * - `tyme4ts-child-limit`：tyme4ts `ChildLimit`（精确到时分的节气间隔折算）
 * - `three-days-one-year`：三天折一岁的整数近似
 * - `exact-solar-term-interval`：自算节气间隔，不走 tyme4ts
 */
export const qiyunMethodSchema = z.enum([
  "tyme4ts-child-limit",
  "three-days-one-year",
  "exact-solar-term-interval",
]);

const ianaTimezone = {
  /** IANA 时区名，例如 `Asia/Shanghai`。 */
  timezone: z.string().regex(/^[A-Za-z]+(?:[_+-][A-Za-z0-9]+)*(?:\/[A-Za-z0-9]+(?:[_+-][A-Za-z0-9]+)*)+$/, {
    error: "timezone must be an IANA zone name such as 'Asia/Shanghai'",
  }),
};

// zod 4 `.int()` already rejects unsafe integers; the explicit bounds keep them in the projected JSON Schema.
const offsetMinutesSchema = z.number().int().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER);
const fixedOffsets = {
  utcOffsetMinutes: offsetMinutesSchema,
  standardOffsetMinutes: offsetMinutesSchema,
};

/** 出生地时区或宿主冻结的总偏移和标准偏移（分钟，UTC 以东为正）。 */
export type BirthTimezone =
  | { timezone: string; utcOffsetMinutes?: never; standardOffsetMinutes?: never }
  | { timezone?: never; utcOffsetMinutes: number; standardOffsetMinutes: number };

export const birthTimezoneSchema: z.ZodType<BirthTimezone> = z.union([
  z.object({ timezone: z.string() }).strict(),
  z.object(fixedOffsets).strict(),
]);

const otherConventions = {
  trueSolarTimePolicy: trueSolarTimePolicySchema,
  dayBoundaryRule: dayBoundaryRuleSchema,
  qiyunMethod: qiyunMethodSchema,
};

export type CalculationConventions = BirthTimezone & {
  calendar: Calendar;
  trueSolarTimePolicy: TrueSolarTimePolicy;
  dayBoundaryRule: DayBoundaryRule;
  qiyunMethod: QiyunMethod;
};

export const calculationConventionsSchema: z.ZodType<CalculationConventions> = z.union([
  z.object({ calendar: calendarSchema, ...ianaTimezone, ...otherConventions }).strict(),
  z.object({ calendar: calendarSchema, ...fixedOffsets, ...otherConventions }).strict(),
]);
type Calendar = z.infer<typeof calendarSchema>;
type TrueSolarTimePolicy = z.infer<typeof trueSolarTimePolicySchema>;
export type DayBoundaryRule = z.infer<typeof dayBoundaryRuleSchema>;
type QiyunMethod = z.infer<typeof qiyunMethodSchema>;

/**
 * The one authority for what this repository's chart path actually computes; hosts and
 * school manifests read it instead of keeping their own lists. The engine takes Gregorian
 * input only (a lunar date is converted by the Host, once, before the chart). 日柱、时柱 read the
 * birthplace standard clock (`none`) or its true solar clock, longitude only or longitude plus the
 * equation of time (`author_guidance: AstroZi, 2026-11-09`, fortune-algo #63 裁定 1（评论 6731954492）); 起运 comes from tyme4ts
 * `ChildLimit`. Day boundary has two implemented choices, both tyme4ts providers:
 * `zi-hour-23` (子初换日) and `late-zi-same-day` (子初不换日,
 * `author_guidance: AstroZi, 2026-11-08`「用户可调整，子初是否换日」).
 */
export const IMPLEMENTED_CALCULATION_CONVENTIONS = Object.freeze({
  calendar: Object.freeze(["gregorian"] as const satisfies readonly Calendar[]),
  trueSolarTimePolicy: Object.freeze([
    "none",
    "longitude-corrected",
    "longitude-and-equation-of-time",
  ] as const satisfies readonly TrueSolarTimePolicy[]),
  dayBoundaryRule: Object.freeze(["zi-hour-23", "late-zi-same-day"] as const satisfies readonly DayBoundaryRule[]),
  qiyunMethod: Object.freeze(["tyme4ts-child-limit"] as const satisfies readonly QiyunMethod[]),
});

/** 真太阳时策略里本仓库实现了的档：时间层和排盘层都只收这几档。 */
export type ImplementedTrueSolarTimePolicy = (typeof IMPLEMENTED_CALCULATION_CONVENTIONS.trueSolarTimePolicy)[number];

/** 换日规则里本仓库实现了的档。 */
export type ImplementedDayBoundaryRule = (typeof IMPLEMENTED_CALCULATION_CONVENTIONS.dayBoundaryRule)[number];
