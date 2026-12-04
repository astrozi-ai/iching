// Test setup (vitest.config.ts): the host supplies pinned tzdata before the first IANA calculation, as an app would.
import tzdata from "tzdata/timezone-data.json";
import { initTimezoneData } from "../packages/core/src/time/index.ts";

initTimezoneData(tzdata);
