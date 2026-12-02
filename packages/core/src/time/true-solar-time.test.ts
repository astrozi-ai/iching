import { describe, expect, it } from "bun:test";
import { BirthInputError } from "./birth-input-error.ts";
import { equationOfTimeSeconds, solarClockOf } from "./true-solar-time.ts";

/** PyEphem 4.2.1 参考值，脚本与来源见 docs/researches/20261109-true-solar-time-eot-reference.md。 */
const PYEPHEM_REFERENCE = [
  { utc: "1900-02-11T12:00:00Z", eotSeconds: -867.259 },
  { utc: "1921-11-09T07:00:00Z", eotSeconds: 966.667 },
  { utc: "2023-03-14T16:30:00Z", eotSeconds: -550.916 },
  { utc: "2024-02-11T15:05:00Z", eotSeconds: -851.663 },
  { utc: "2024-07-04T16:00:00Z", eotSeconds: -273.95 },
  { utc: "2024-11-03T15:05:00Z", eotSeconds: 986.919 },
  { utc: "2100-11-03T12:00:00Z", eotSeconds: 989.085 },
];

function codeOf(run: () => unknown): string | undefined {
  try {
    run();
    return undefined;
  } catch (error) {
    expect(error).toBeInstanceOf(BirthInputError);
    return (error as BirthInputError).code;
  }
}

describe("均时差（NOAA 试算表 I2–V2）", () => {
  it("2010-06-21T07:06Z 与试算表缓存的 V2（−1.71536757846953 分）相差不超过 1e-3 秒", () => {
    expect(Math.abs(equationOfTimeSeconds(Date.parse("2010-06-21T07:06:00Z")) - -1.71536757846953 * 60)).toBeLessThanOrEqual(1e-3);
  });

  for (const { utc, eotSeconds } of PYEPHEM_REFERENCE) {
    it(`${utc} 与 PyEphem 相差不超过 10 秒`, () => {
      expect(Math.abs(equationOfTimeSeconds(Date.parse(utc)) - eotSeconds)).toBeLessThanOrEqual(10);
    });
  }
});

describe("经度只在 solarClockOf 校验", () => {
  const utc = Date.parse("2024-02-11T15:05:00Z");

  it("真太阳时档缺经度：LONGITUDE_REQUIRED", () => {
    expect(codeOf(() => solarClockOf(utc, "longitude-corrected", undefined))).toBe("LONGITUDE_REQUIRED");
  });

  it("经度越界或不是有限数：LONGITUDE_OUT_OF_RANGE", () => {
    expect(codeOf(() => solarClockOf(utc, "longitude-and-equation-of-time", 180.5))).toBe("LONGITUDE_OUT_OF_RANGE");
    expect(codeOf(() => solarClockOf(utc, "longitude-corrected", Number.NaN))).toBe("LONGITUDE_OUT_OF_RANGE");
  });

  it("none 档给了经度：LONGITUDE_WITHOUT_SOLAR_POLICY", () => {
    expect(codeOf(() => solarClockOf(utc, "none", 116.4))).toBe("LONGITUDE_WITHOUT_SOLAR_POLICY");
  });
});
