/**
 * 五行类象表（第二章三「五行类象速查表」）。
 *
 * 书表每行一个五行，列出方位、季节、五脏、五官、五体、核心性质·五常、适配职业。本表只收
 * 方位、季节、适配职业三列：拿到用神五行之后查这三样（#438、#541，作者 2026-12-04）。
 * 其余四列没有消费方，不收。颜色、幸运数字书表里没有，不在这里（#438 标 unresolved）。
 *
 * 这是按五行查类象的事实表，不判喜忌：用神是谁由调用方给，查表本身不出吉凶。
 */
import type { ElementName } from "./core-types.ts";
import { tableSourceRef, type TableSourceRef } from "./source-ref.ts";

export const ELEMENT_IMAGERY_SOURCE: TableSourceRef = tableSourceRef(
  "第二章三",
  "五行类象速查表：木东春、火南夏、土中四季、金西秋、水北冬，各附适配职业；本表只取方位、季节、适配职业三列。",
  {
    kind: "no_upstream",
    reason:
      "AstroZi packages/shared/src/domain/bazi-viz/factor-adapter.ts 的喜用方位表没有出处，口径也不同（土作西南、另列东南西北等中间方位），只当待核对清单；本表直接按书表建。",
  },
);

export interface ElementImagery {
  /** 方位，书表原字。 */
  readonly direction: string;
  /** 季节，书表原字（土为「四季」）。 */
  readonly season: string;
  /** 适配职业，按书表「、」分开，顺序不变。 */
  readonly occupations: readonly string[];
}

export const ELEMENT_IMAGERY: Readonly<Record<ElementName, ElementImagery>> = {
  木: { direction: "东", season: "春", occupations: ["教育", "印刷", "园林"] },
  火: { direction: "南", season: "夏", occupations: ["能源", "信息", "美容"] },
  土: { direction: "中", season: "四季", occupations: ["地产", "建材", "医药"] },
  金: { direction: "西", season: "秋", occupations: ["金融", "军警", "律师"] },
  水: { direction: "北", season: "冬", occupations: ["运输", "贸易", "数字"] },
};

export function elementImagery(element: ElementName): ElementImagery {
  return ELEMENT_IMAGERY[element];
}
