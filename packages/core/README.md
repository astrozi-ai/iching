# @iching/core

Shared primitives for Chinese metaphysics charts: the ten stems and twelve branches (干支), the five phases (五行) and their cycles, yin and yang, the calendar (Gregorian and Chinese lunar dates, the 24 solar terms, the four pillars and 起运), birth instants with daylight saving and true solar time, and the calculation conventions every chart states.

术数排盘共用的原语：十天干十二地支、五行及其生克、阴阳，历法（公历与农历、二十四节气、四柱、起运），含夏令时与真太阳时的出生时刻，以及每张盘都要写明的计算约定。

It computes facts only. It holds no readings, scores or judgements.

只算事实，不含断语、分数或吉凶。

## Install · 安装

```sh
npm install @iching/core zod
```

`zod` (`^4.6.0`) is a peer dependency. The package is ESM only and ships its TypeScript types.

`zod`（`^4.6.0`）是 peer dependency。本包只提供 ESM，自带 TypeScript 类型。

IANA time zones need time zone data from the host: install `tzdata` and call `initTimezoneData(tzdata)` once before the first IANA calculation. Fixed UTC offsets need no time zone data.

IANA 时区要由宿主提供时区数据：安装 `tzdata`，在第一次用 IANA 时区计算前调用一次 `initTimezoneData(tzdata)`。固定 UTC 偏移不需要时区数据。

## Usage · 用法

```ts
import { STEM_ELEMENTS, generates } from "@iching/core";
import { childLimitOf, fourPillarsOf } from "@iching/core/calendar";
import { resolveBirthInstant, solarClockOf, wallClockAt } from "@iching/core/time";

STEM_ELEMENTS["甲"]; // "木"
generates("木", "火"); // true

// Synthetic input, not a real person: noon on 1 January 2000 at UTC+8, longitude 114.17° E.
// 合成输入，不是真人：2000年1月1日正午，UTC+8，东经 114.17°。
const clock = { year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 0 };
const zone = { utcOffsetMinutes: 480, standardOffsetMinutes: 480 };
const policy = "longitude-and-equation-of-time";

const birth = resolveBirthInstant(clock, zone, policy);
const solar = solarClockOf(birth.utcMillis, policy, 114.17)!;
// solar.solarTime: { year: 2000, month: 1, day: 1, hour: 11, minute: 33, second: 32 }

// Year and month pillars compare the real instant with the solar terms (written as UTC+8);
// day and hour pillars read the birthplace clock, here the true solar clock.
// 年柱、月柱用真实时刻（以 UTC+8 写出）与节气比较；日柱、时柱读出生地钟面，这里是真太阳时。
const beijing = wallClockAt(birth.utcMillis + 8 * 60 * 60 * 1000);
const pillars = fourPillarsOf(beijing, solar.solarTime, "zi-hour-23");
// 己卯 丙子 戊午 戊午, each as { stem, branch }

const limit = childLimitOf(beijing, "female");
// { forward: true, years: 1, months: 7, days: 15, ... }
```

## API

| Entry point · 入口 | What it holds · 内容 |
| --- | --- |
| `@iching/core` | `STEMS`, `BRANCHES`, `ELEMENTS`, stem and branch elements, yin and yang, the five-phase cycles (`generates`, `controls`, `generatedBy`, `controlledBy`), the source-reference types (`TableSourceRef`), and the zod schemas for calculation conventions with `IMPLEMENTED_CALCULATION_CONVENTIONS`. 干支、五行、阴阳、五行生克、出处类型、计算约定的 zod schema |
| `@iching/core/calendar` | `fourPillarsOf`, `childLimitOf` (起运), `yearGanZhiOf`, `monthPillarsOf`, `SOLAR_TERMS`, `solarTermOf`, lunar input (`toGregorianBirth`, `lunarLabelOf`, `monthsOf`, `shichenOf`, `hourBranchOf`), the lunar date of a clock (`lunarDateOf`). 四柱、起运、年干支、流月、节气、农历输入、钟面所在农历日 |
| `@iching/core/time` | `initTimezoneData`, `resolveBirthInstant` (wall clock plus IANA zone or fixed offsets to the real instant, with daylight saving deducted and recorded), `solarClockOf` and `equationOfTimeSeconds` (true solar time), `wallClockAt`. 出生钟点换真实时刻（扣夏令时并记录）、真太阳时 |
| `@iching/core/yijing` | Eight trigrams (`TRIGRAMS`, `TRIGRAM_SEQUENCE`, `TRIGRAM_ID_BY_NAME`), 64 hexagrams in King Wen order with Unicode symbols (`HEXAGRAMS`, `HEXAGRAM_BY_NUMBER`, `HEXAGRAM_BY_NAME`, `HEXAGRAM_BY_TRIGRAM`), fail-closed lookups (`trigramFromOrdinal`, `trigramFromLines`, `hexagramByNumber`, `hexagramByLines`, `hexagramByName`, `hexagramTextByNumber`, `hexagramTextByName`), classical texts (`HEXAGRAM_TEXTS`, `HEXAGRAM_TEXT_BY_NUMBER`) and `YIJING_TABLE_PROVENANCE`. 八卦、六十四卦结构表、经传与出处清单 |
| `@iching/core/yijing/view` | Pure JSON views: `buildHexagramSequenceView` (64-cell King Wen sequence grid with 6 lines) and `buildHexagramDetailView` (single hexagram detail with classical texts). 易经卦序网格与单卦详情纯数据视图 |

Invalid birth input throws `BirthInputError` with a code such as `INVALID_BIRTH_TIMEZONE`, `LONGITUDE_REQUIRED` or `NEGATIVE_DST_UNSUPPORTED`. Nothing is guessed or rounded to the nearest valid value.

无效的出生输入抛 `BirthInputError`，带 `INVALID_BIRTH_TIMEZONE`、`LONGITUDE_REQUIRED`、`NEGATIVE_DST_UNSUPPORTED` 等错误码。不猜，也不就近取值。

### Conventions this package implements · 已实现的计算约定

The convention schemas name more options than are computed today. `IMPLEMENTED_CALCULATION_CONVENTIONS` is the authority for what is:

约定 schema 列出的选项比目前实际算的多，以 `IMPLEMENTED_CALCULATION_CONVENTIONS` 为准：

- Calendar · 历法: Gregorian. Convert a lunar date first with `toGregorianBirth`; a lunar month must say whether it is a leap month. 只收公历；农历先用 `toGregorianBirth` 换算，农历月须写明是否闰月。
- Day boundary · 换日: `zi-hour-23` (子初换日) or `late-zi-same-day` (子初不换日).
- True solar time · 真太阳时: `none`, `longitude-corrected` (经度修正), or `longitude-and-equation-of-time` (经度加均时差).
- 起运: `tyme4ts-child-limit`.

## Sources · 出处

Every fact table exports a source reference (for example `FIVE_ELEMENT_CYCLE_SOURCE`, `YIN_YANG_SOURCE`) naming the document, the chapter or section, what the table claims, and whether the earlier AstroZi code had a counterpart. A table without a source is treated as an implementer's default, not a fact.

每张事实表都导出出处（例如 `FIVE_ELEMENT_CYCLE_SOURCE`、`YIN_YANG_SOURCE`），写明文献、章节、这张表主张什么，以及 AstroZi 旧代码里有没有对应表。没有出处的表只算实现者的默认值，不算事实。

- Calendar, solar terms and pillar conversion come from tyme4ts, called once in this package. 历法、节气和干支换算来自 tyme4ts，只在本包调用一次。
- The equation of time follows the NOAA Global Monitoring Laboratory Solar Calculator spreadsheet term by term; the URL is in `trueSolarTimeSourceRef`. 均时差逐项按 NOAA Solar Calculator 试算表实现，网址见 `trueSolarTimeSourceRef`。
- Rulings on conventions (which clock the day and hour pillars read, how daylight saving is deducted) cite the author's recorded decision in the source comments. 计算约定的裁定（日柱、时柱读哪个钟面，夏令时怎么扣）在源码注释里引用作者的裁定记录。

## How this repository works · 本仓库的维护方式

This package is generated from a private source repository and published from here with npm provenance. `source.json` ties every file to the source commit, and CI fails on any hand edit. Issues are welcome here: report a bug or a question about a rule or its source. Pull requests are not merged here; a fix is made at the source and exported again.

本包由私有源码仓库生成，在这里带 npm provenance 发布。`source.json` 把每个文件对应到源码提交，手改任何文件 CI 都会失败。欢迎在这里开 issue，报告问题或询问某条规则及其出处。这里不合并 Pull Request；修正在源码仓库完成后重新导出。

## License · 许可

Apache-2.0 © 2026 [AstroZi](https://astrozi.ai)
