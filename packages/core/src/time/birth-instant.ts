/**
 * 出生钟点 + IANA 时区或固定偏移 → 真实时刻（UTC）与出生地标准时间。
 *
 * 规则出处：
 * - 年柱、月柱、起运按真实时刻和节气时刻做绝对比较（写成北京时间只是表示方式，不是换算成北京时间）；
 *   `none` 档日柱、时柱按出生地标准时间（钟点扣掉夏令时）：
 *   `author_guidance: AstroZi, 2026-11-08`（Q1「C」）；统一方案第 1 节「历法」一行 `author_guidance: AstroZi, 2026-11-06`。
 * - 夏令时要扣，并且要标签：`author_guidance: AstroZi, 2026-11-08`（Q3「要扣，并且要标签夏令时」，作者选 (iii)）。
 * - 真太阳时两档从真实时刻换算（`true-solar-time.ts`），负夏令时在这两档放宽：真实时刻由时区库的总偏移得出，
 *   标准时间不进日柱、时柱。`none` 档照旧拒收：`author_guidance: AstroZi, 2026-11-09`（#63 裁定 2，https://github.com/Ancienttwo/fortune-algo/issues/63#issuecomment-6731954492）。
 *
 * IANA 路径只读宿主交给 `timezonecomplete` 的时区数据。固定偏移由宿主提供，utc 定真实时刻，
 * standard 定出生地标准时间（author_guidance: AstroZi, 2026-11-25，#262）。
 */
import { TzDatabase } from "timezonecomplete";
import { birthTimezoneSchema, type ImplementedTrueSolarTimePolicy } from "../conventions.ts";
import { BirthInputError } from "./birth-input-error.ts";

/** 一个钟面读数，没有时区含义。 */
export interface WallClockTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface BirthInstant {
  /** 出生的真实时刻，Unix 毫秒。 */
  utcMillis: number;
  /** 出生地标准时间的钟点：真实时刻加这个时区当时的标准偏移（不含夏令时）。 */
  standardTime: WallClockTime;
  /** 从钟点里扣掉的夏令时分钟数；0 表示当时不在夏令时。负值只出现在真太阳时两档（负夏令时）。 */
  deductedDstMinutes: number;
}

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
let timezoneDatabase: TzDatabase | undefined;

/** Supply tzdata before the first IANA calculation. The first successful initialization wins. */
export function initTimezoneData(tzdata: unknown): void {
  if (timezoneDatabase) return;
  if (!tzdata || typeof tzdata !== "object") {
    throw new TypeError("initTimezoneData requires a tzdata object");
  }
  TzDatabase.init(tzdata);
  timezoneDatabase = TzDatabase.instance();
}

function asUtcMillis(time: WallClockTime): number {
  return Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute, time.second);
}

export function wallClockAt(millis: number): WallClockTime {
  const date = new Date(millis);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
  };
}

function label(time: WallClockTime): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${time.year}-${pad(time.month)}-${pad(time.day)} ${pad(time.hour)}:${pad(time.minute)}:${pad(time.second)}`;
}

/**
 * The real moments whose local clock in `timezone` reads `wallTime`. Offsets in force a day
 * either side bound every transition near the reading; each candidate offset is kept only if
 * it is the zone's actual offset at the moment it implies.
 */
function momentsReading(db: TzDatabase, timezone: string, wallTime: WallClockTime): number[] {
  const local = asUtcMillis(wallTime);
  const offsets = new Set(
    [local - DAY_MS, local, local + DAY_MS].map((probe) => db.totalOffset(timezone, probe).milliseconds()),
  );
  const moments = [...offsets]
    .map((offset) => local - offset)
    .filter((utc) => db.totalOffset(timezone, utc).milliseconds() === local - utc);
  return [...new Set(moments)];
}

function resolveIanaTime(wallTime: WallClockTime, timezone: string): {
  utcMillis: number;
  utcOffset: number;
  standardOffset: number;
} {
  const db = timezoneDatabase;
  if (!db) {
    throw new BirthInputError(
      "TIMEZONE_DATA_NOT_INITIALIZED",
      "IANA 时区排盘前须调用 initTimezoneData(tzdata)",
    );
  }
  if (!db.exists(timezone)) {
    throw new BirthInputError("TIMEZONE_UNSUPPORTED", `时区 ${timezone} 不在 IANA 时区库里`);
  }
  const moments = momentsReading(db, timezone, wallTime);
  if (moments.length === 0) {
    throw new BirthInputError(
      "LOCAL_TIME_NONEXISTENT",
      `${timezone} 的 ${label(wallTime)} 在当地不存在（钟点被时区或夏令时调整跳过）`,
    );
  }
  if (moments.length > 1) {
    throw new BirthInputError(
      "LOCAL_TIME_AMBIGUOUS",
      `${timezone} 的 ${label(wallTime)} 在当地出现两次（钟点回拨），无法确定是哪一个时刻`,
    );
  }
  const utcMillis = moments[0]!;
  return {
    utcMillis,
    utcOffset: db.totalOffset(timezone, utcMillis).milliseconds(),
    standardOffset: db.standardOffset(timezone, utcMillis).milliseconds(),
  };
}

export function resolveBirthInstant(
  wallTime: WallClockTime,
  timezoneInput: unknown,
  trueSolarTimePolicy: ImplementedTrueSolarTimePolicy,
): BirthInstant {
  const parsed = birthTimezoneSchema.safeParse(timezoneInput);
  if (!parsed.success) {
    throw new BirthInputError(
      "INVALID_BIRTH_TIMEZONE",
      "出生时区须提供 IANA timezone 或一对整数分钟偏移（utcOffsetMinutes、standardOffsetMinutes）",
    );
  }
  const zone = parsed.data;
  const { utcMillis, utcOffset, standardOffset } = zone.timezone !== undefined
    ? resolveIanaTime(wallTime, zone.timezone)
    : {
        utcMillis: asUtcMillis(wallTime) - zone.utcOffsetMinutes * MINUTE_MS,
        utcOffset: zone.utcOffsetMinutes * MINUTE_MS,
        standardOffset: zone.standardOffsetMinutes * MINUTE_MS,
      };
  const standardMillis = utcMillis + standardOffset;
  if (!Number.isFinite(new Date(utcMillis).getTime()) || !Number.isFinite(new Date(standardMillis).getTime())) {
    throw new BirthInputError("INVALID_BIRTH_TIMEZONE", "出生偏移超出可表示的时刻范围");
  }
  const deductedDstMinutes = (utcOffset - standardOffset) / MINUTE_MS;
  if (deductedDstMinutes < 0 && trueSolarTimePolicy === "none") {
    const place = zone.timezone ?? "固定偏移";
    throw new BirthInputError(
      "NEGATIVE_DST_UNSUPPORTED",
      `${place} 的 ${label(wallTime)} 处于负夏令时（比标准时间慢 ${-deductedDstMinutes} 分钟），扣法待作者裁定`,
    );
  }
  return { utcMillis, standardTime: wallClockAt(standardMillis), deductedDstMinutes };
}
