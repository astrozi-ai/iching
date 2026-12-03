import { describe, expect, it } from "bun:test";
import { BirthInputError } from "./birth-input-error.ts";
import { LONGITUDE_CHECK_MOMENT, NOAA_V2_MOMENT, PYEPHEM_REFERENCE } from "./__tests__/fixtures/synthetic/true-solar-time.ts";
import { equationOfTimeSeconds, solarClockOf } from "./true-solar-time.ts";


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
  it(`${NOAA_V2_MOMENT} 与试算表缓存的 V2（−1.71536757846953 分）相差不超过 1e-3 秒`, () => {
    expect(Math.abs(equationOfTimeSeconds(Date.parse(NOAA_V2_MOMENT)) - -1.71536757846953 * 60)).toBeLessThanOrEqual(1e-3);
  });

  for (const { utc, eotSeconds } of PYEPHEM_REFERENCE) {
    it(`${utc} 与 PyEphem 相差不超过 10 秒`, () => {
      expect(Math.abs(equationOfTimeSeconds(Date.parse(utc)) - eotSeconds)).toBeLessThanOrEqual(10);
    });
  }
});

describe("经度只在 solarClockOf 校验", () => {
  const utc = Date.parse(LONGITUDE_CHECK_MOMENT);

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
