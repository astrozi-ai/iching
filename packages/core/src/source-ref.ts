/**
 * 事实表的原文出处 (TableSourceRef)。
 *
 * `open/core/src/` 与 `open/bazi/src/tables/` 里的每一张表都必须导出一个 `sourceRef`，指向
 * 它的原文章节。没有出处的表不是事实表，是实现者的默认值。
 *
 * `document` 用来源文献的名字，`locator` 用章节定位（原文尚未入 vault，故不给
 * 行号）；`upstream` 记录 AstroZi 上游是否有对应表，由
 * `open/bazi/src/relations/upstream-diff.test.ts` 逐张核对。
 */

/** 上游对应关系：有对应表就写上游符号名，没有就是 `no_upstream`。 */
export type TableUpstream =
  | { readonly kind: "no_upstream"; readonly reason: string }
  | { readonly kind: "counterpart"; readonly symbol: string; readonly note: string };

export interface TableSourceRef {
  /** 来源文献。 */
  readonly document: string;
  /** 章节定位，例如 `第四章二`。 */
  readonly locator: string;
  /** 这张表在原文里主张什么。 */
  readonly note: string;
  /** 上游是否有同一张表。 */
  readonly upstream: TableUpstream;
}

/** 本仓引用的唯一来源文献名。 */
export const SOURCE_DOCUMENT = "《八字命稿精要》（做功/触盘八步法）" as const;

export function tableSourceRef(
  locator: string,
  note: string,
  upstream: TableUpstream,
): TableSourceRef {
  return { document: SOURCE_DOCUMENT, locator, note, upstream };
}
