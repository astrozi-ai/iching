/**
 * Synthetic astronomy reference inputs for the true-solar-time tests. None of them is a
 * person's birth: they are UTC moments spread across the supported range at which the
 * equation of time was evaluated by an independent reference.
 */

/** PyEphem 4.2.1 参考值，脚本与来源见 docs/researches/20261109-true-solar-time-eot-reference.md。 */
export const PYEPHEM_REFERENCE = [
  { utc: "1900-02-11T12:00:00Z", eotSeconds: -867.259 },
  { utc: "1921-11-09T07:00:00Z", eotSeconds: 966.667 },
  { utc: "2023-03-14T16:30:00Z", eotSeconds: -550.916 },
  { utc: "2024-02-11T15:05:00Z", eotSeconds: -851.663 },
  { utc: "2024-07-04T16:00:00Z", eotSeconds: -273.95 },
  { utc: "2024-11-03T15:05:00Z", eotSeconds: 986.919 },
  { utc: "2100-11-03T12:00:00Z", eotSeconds: 989.085 },
] as const;

/** The moment whose V2 value the NOAA spreadsheet caches. */
export const NOAA_V2_MOMENT = "2010-06-21T07:06:00Z";

/** Any valid UTC moment; the longitude checks do not depend on it. */
export const LONGITUDE_CHECK_MOMENT = "2024-02-11T15:05:00Z";
