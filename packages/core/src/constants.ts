/** 干支、五行与阳干阳支原语；从 bazi-core chart/constants.ts 迁入（#61b）。 */
import type { BranchName, ElementName, StemName } from "./core-types.ts";

// ===== 天干地支基础数据 =====

export const STEMS: StemName[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const BRANCHES: BranchName[] = [
  "子",
  "丑",
  "寅",
  "卯",
  "辰",
  "巳",
  "午",
  "未",
  "申",
  "酉",
  "戌",
  "亥",
];
export const ELEMENTS: ElementName[] = ["木", "火", "土", "金", "水"];

// ===== 五行对应关系 =====

export const STEM_ELEMENTS: Record<StemName, ElementName> = {
  甲: "木",
  乙: "木",
  丙: "火",
  丁: "火",
  戊: "土",
  己: "土",
  庚: "金",
  辛: "金",
  壬: "水",
  癸: "水",
};

export const BRANCH_ELEMENTS: Record<BranchName, ElementName> = {
  寅: "木",
  卯: "木",
  巳: "火",
  午: "火",
  辰: "土",
  未: "土",
  戌: "土",
  丑: "土",
  申: "金",
  酉: "金",
  子: "水",
  亥: "水",
};

// ===== 阳干阳支 =====

export const YANG_STEMS: StemName[] = ["甲", "丙", "戊", "庚", "壬"];
export const YANG_BRANCHES: BranchName[] = ["子", "寅", "辰", "午", "申", "戌"];
