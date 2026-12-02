/**
 * 真太阳时：出生的真实时刻（UTC）→ 出生地的太阳钟面，只给日柱、时柱用。
 *
 * 规则出处：
 * - 日柱、时柱用出生地真太阳时（UTC＋经度修正＋均时差）；年柱、月柱、起运照旧拿真实时刻和节气时刻做
 *   绝对比较：`author_guidance: AstroZi, 2026-11-09`（#63 裁定 1，https://github.com/Ancienttwo/fortune-algo/issues/63#issuecomment-6731954492）。
 * - 均时差逐项照 NOAA Solar Calculator 试算表实现（含 R2 章动修正），见 `sourceRef`：
 *   `author_guidance: AstroZi, 2026-11-09`（「三件照建議」，https://github.com/Ancienttwo/fortune-algo/issues/63#issuecomment-6734103307）。
 *
 * 经度修正以格林威治子午线为基准（东经为正，每度 240 秒），不以时区的中央子午线为基准，所以时区只决定
 * 钟点换哪个真实时刻，不影响太阳钟面。快照只存整数秒：不同 JS 引擎的 `Math.sin`／`Math.tan` 末位可能不同，
 * 存浮点会让 chartHash 随运行环境漂移。
 */
import type { ImplementedTrueSolarTimePolicy } from "../conventions.ts";
import { BirthInputError } from "./birth-input-error.ts";
import { wallClockAt, type WallClockTime } from "./birth-instant.ts";

export const sourceRef = Object.freeze({
  equationOfTime: Object.freeze({
    primary:
      "NOAA Global Monitoring Laboratory, Solar Calculator spreadsheet `NOAA_Solar_Calculations_day.xls`, " +
      "https://gml.noaa.gov/grad/solcalc/NOAA_Solar_Calculations_day.xls（取用 2026-11-09，" +
      "sha256 1def11406d4548aba852aa303d9c9ac35f0896f55eeaeb6cc9b7bef4a1b90a99），" +
      "Calculations 表单元格 I2（太阳几何平黄经）、J2（平近点角）、K2（轨道偏心率）、Q2（平黄赤交角）、" +
      "R2（章动修正后的黄赤交角）、U2（var y）、V2（均时差，分钟）",
    secondary:
      "Jean Meeus, Astronomical Algorithms, 2nd ed. (Willmann-Bell, 1998), 式 28.3（Smart 级数）；未对书核",
    verification: "docs/researches/20261109-true-solar-time-eot-reference.md（PyEphem 参考值与脚本）",
  }),
  ruling: Object.freeze({
    authorRulings: "author_guidance: AstroZi, 2026-11-09（#63 裁定 1–4，https://github.com/Ancienttwo/fortune-algo/issues/63#issuecomment-6731954492）",
    noaaFormula: "author_guidance: AstroZi, 2026-11-09（「三件照建議」：NOAA 逐项实现、含 R2，https://github.com/Ancienttwo/fortune-algo/issues/63#issuecomment-6734103307）",
  }),
});

const DAY_MS = 86_400_000;
const UNIX_EPOCH_JD = 2_440_587.5;
const J2000_JD = 2_451_545;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;
/** 试算表的 `MOD`：结果与除数同号。 */
const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
/** 四舍五入到整数秒；`+ 0` 把 `-0` 归成 `0`，免得同一个值有两种序列化前的身份。 */
const wholeSeconds = (seconds: number) => Math.round(seconds) + 0;

/**
 * 均时差（视太阳时 − 平太阳时），秒，未取整。T 用 UTC 的儒略世纪代替力学时：1900–2100 年 ΔT 不过一两分钟，
 * 换到均时差上不到 0.01 秒。
 */
export function equationOfTimeSeconds(utcMillis: number): number {
  const G = (utcMillis / DAY_MS + UNIX_EPOCH_JD - J2000_JD) / 36525;
  const I = mod(280.46646 + G * (36000.76983 + G * 0.0003032), 360);
  const J = 357.52911 + G * (35999.05029 - 0.0001537 * G);
  const K = 0.016708634 - G * (0.000042037 + 0.0000001267 * G);
  const Q = 23 + (26 + (21.448 - G * (46.815 + G * (0.00059 - G * 0.001813))) / 60) / 60;
  const R = Q + 0.00256 * Math.cos(rad(125.04 - 1934.136 * G));
  const U = Math.tan(rad(R / 2)) * Math.tan(rad(R / 2));
  const minutes =
    4 *
    deg(
      U * Math.sin(2 * rad(I)) -
        2 * K * Math.sin(rad(J)) +
        4 * K * U * Math.sin(rad(J)) * Math.cos(2 * rad(I)) -
        0.5 * U * U * Math.sin(4 * rad(I)) -
        1.25 * K * K * Math.sin(2 * rad(J)),
    );
  return minutes * 60;
}

/** 真太阳时换算：经度、两项修正（整数秒）和换出来的太阳钟面。 */
export interface TrueSolarTime {
  longitude: number;
  longitudeOffsetSeconds: number;
  /** `longitude-corrected` 档不加均时差，为 null。 */
  equationOfTimeSeconds: number | null;
  solarTime: WallClockTime;
}

/**
 * 经度的唯一校验点：`none` 档不收经度（`LONGITUDE_WITHOUT_SOLAR_POLICY`），另外两档必须给
 * （`LONGITUDE_REQUIRED`），且须是 [-180, 180] 的有限数（`LONGITUDE_OUT_OF_RANGE`）。`none` 档返回 null。
 */
export function solarClockOf(
  utcMillis: number,
  policy: ImplementedTrueSolarTimePolicy,
  longitude: number | undefined,
): TrueSolarTime | null {
  if (policy === "none") {
    if (longitude !== undefined) {
      throw new BirthInputError(
        "LONGITUDE_WITHOUT_SOLAR_POLICY",
        `真太阳时策略是 none，却给了经度 ${longitude}：这一档不用经度，收下会让请求里有一项输出看不出来的信息`,
      );
    }
    return null;
  }
  if (longitude === undefined) {
    throw new BirthInputError("LONGITUDE_REQUIRED", `真太阳时策略 ${policy} 需要出生地经度`);
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new BirthInputError("LONGITUDE_OUT_OF_RANGE", `经度必须是 -180 到 180 之间的数（东经为正），收到 ${longitude}`);
  }
  const longitudeOffsetSeconds = wholeSeconds(longitude * 240);
  const equationOfTime =
    policy === "longitude-and-equation-of-time" ? wholeSeconds(equationOfTimeSeconds(utcMillis)) : null;
  return {
    longitude,
    longitudeOffsetSeconds,
    equationOfTimeSeconds: equationOfTime,
    solarTime: wallClockAt(utcMillis + (longitudeOffsetSeconds + (equationOfTime ?? 0)) * 1000),
  };
}
