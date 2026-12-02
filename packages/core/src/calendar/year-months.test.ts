/**
 * 年干支与流月：对照 astrozi-ai/bazi `packages/bazi/src/paipan/__tests__/fixtures/synthetic/paipan.golden.json`
 * 与 AstroZi `packages/shared/src/domain/bazi/paipan/year-ganzhi.ts`（甲子 = 1984）给出的值。
 */
import { describe, expect, it } from "bun:test";
import { type MonthPillar, monthPillarsOf, yearGanZhiOf } from "./index.ts";

const text = ({ stem, branch }: { stem: string; branch: string }) => `${stem}${branch}`;
const row = (pillar: MonthPillar) => `${pillar.solarTerm}${pillar.dateStr}${text(pillar)}`;

describe("Given a calendar year When its 干支 is read", () => {
  it("Then 1984 is 甲子 and 2008, 2026, 2127 match the fork golden", () => {
    expect([1984, 2008, 2026, 2127, 2132].map((year) => text(yearGanZhiOf(year)))).toEqual([
      "甲子",
      "戊子",
      "丙午",
      "丁亥",
      "壬辰",
    ]);
  });

  it("Then a non-integer or out-of-range year is refused, not truncated", () => {
    for (const year of [2026.4, Number.NaN, 0, 10000]) {
      expect(() => yearGanZhiOf(year)).toThrow(RangeError);
    }
  });
});

describe("Given a 干支 year When its twelve 流月 are read", () => {
  it("Then 2008 opens at 立春 2/4 甲寅 and closes at 小寒 1/5 乙丑, as in the fork golden", () => {
    expect(monthPillarsOf(2008).map(row)).toEqual([
      "立春2/4甲寅",
      "惊蛰3/5乙卯",
      "清明4/4丙辰",
      "立夏5/5丁巳",
      "芒种6/5戊午",
      "小暑7/7己未",
      "立秋8/7庚申",
      "白露9/7辛酉",
      "寒露10/8壬戌",
      "立冬11/7癸亥",
      "大雪12/7甲子",
      "小寒1/5乙丑",
    ]);
  });

  it("Then 2127 carries its own 节 dates (惊蛰 3/6, 寒露 10/9) from the fork golden", () => {
    const rows = monthPillarsOf(2127).map(row);
    expect(rows[1]).toBe("惊蛰3/6癸卯");
    expect(rows[8]).toBe("寒露10/9庚戌");
    expect(rows[11]).toBe("小寒1/6癸丑");
  });

  it("Then months are numbered 1-12 from 寅 to 丑 and every month stem follows the year stem", () => {
    const pillars = monthPillarsOf(2026);
    expect(pillars.map((pillar) => pillar.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(pillars.map((pillar) => pillar.branch).join("")).toBe("寅卯辰巳午未申酉戌亥子丑");
    expect(text(pillars[0]!)).toBe("庚寅");
  });

  it("Then an invalid year is refused", () => {
    expect(() => monthPillarsOf(1.5)).toThrow(RangeError);
  });
});
