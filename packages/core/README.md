# @iching/core

Shared primitives for Chinese metaphysics: stems and branches (干支), five phases (五行), yin and yang, and the explicit calculation conventions every chart states.

Two subpaths carry the calendar and the birth moment:

- `@iching/core/calendar`: Gregorian and Chinese lunar dates, the four pillars (`fourPillarsOf`) and 起运 (`childLimitOf`), computed with tyme4ts.
- `@iching/core/time`: the birth instant from a wall clock and a time zone or fixed offsets, daylight saving, and true solar time (`solarClockOf`). Call `initTimezoneData(tzdata)` once before the first IANA time zone calculation; fixed offsets need no time zone data.

```ts
import { STEMS, generates } from "@iching/core";
import { fourPillarsOf } from "@iching/core/calendar";

const clock = { year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 0 };
const pillars = fourPillarsOf(clock, clock, "zi-hour-23");
```

Every table carries its source and status. ESM only; types included.

By [AstroZi](https://astrozi.ai) · MIT
