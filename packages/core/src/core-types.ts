/**
 * 干支、五行、阴阳和性别原语。
 * 从 open/bazi/src/core-types.ts 迁入（#61b）。
 * 上游：AstroZi @ b2d482e6048234c9f7c70619ce795516f1a75ef1。
 */

/** 天干. Upstream `types/index.ts:12`. */
export type StemName = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";

/** 地支. Upstream `types/index.ts:13-25`. */
export type BranchName =
  | "子"
  | "丑"
  | "寅"
  | "卯"
  | "辰"
  | "巳"
  | "午"
  | "未"
  | "申"
  | "酉"
  | "戌"
  | "亥";

/** 五行. Upstream `types/index.ts:26`. */
export type ElementName = "木" | "火" | "土" | "金" | "水";

/** 阴阳. Upstream `types/index.ts:27`. */
export type YinYangType = "阴" | "阳";

/** 性别. Upstream `types/index.ts:28`. */
export type GenderType = "male" | "female";
