/**
 * 出生时刻输入的错误：公历、农历换算（`calendar/`）和时区、真太阳时（`time/`）共用一个错误类型。
 * 自 @iching/bazi `src/input/birth-input.ts` 原样迁入（地基方案阶段 2）。
 */
export class BirthInputError extends Error {
  constructor(
    readonly code:
      | "INVALID_DATE"
      | "INVALID_TIME"
      | "LEAP_MONTH_ON_GREGORIAN"
      | "LEAP_MONTH_REQUIRED"
      | "INVALID_BIRTH_TIMEZONE"
      | "TIMEZONE_DATA_NOT_INITIALIZED"
      | "TIMEZONE_UNSUPPORTED"
      | "LOCAL_TIME_NONEXISTENT"
      | "LOCAL_TIME_AMBIGUOUS"
      | "NEGATIVE_DST_UNSUPPORTED"
      | "LONGITUDE_REQUIRED"
      | "LONGITUDE_OUT_OF_RANGE"
      | "LONGITUDE_WITHOUT_SOLAR_POLICY",
    message: string,
  ) {
    super(message);
    this.name = "BirthInputError";
  }
}
