/**
 * `@iching/core/yijing/view` 的纯 JSON 视图类型。
 */
import type {
	LineValue,
	TrigramId,
	YijingElement,
	YijingTextAttribution,
	YijingTextField,
} from "../types.ts";

export const YIJING_VIEW_VERSION = 1 as const;

export interface HexagramTrigramSummaryView {
	readonly id: TrigramId;
	readonly name: string;
	readonly symbol: string;
}

export interface HexagramSequenceCellView {
	readonly number: number;
	readonly name: string;
	readonly title: string;
	readonly subtitle: string;
	/** Unicode 六十四卦卦符（U+4DC0..U+4DFF）。 */
	readonly symbol: string;
	/** 自下而上 6 位二进制串（阳为 1，阴为 0）。 */
	readonly code: string;
	/** 自下而上六爻：初爻 → 上爻。 */
	readonly lines: readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
	readonly upper: HexagramTrigramSummaryView;
	readonly lower: HexagramTrigramSummaryView;
}

export interface HexagramSequenceView {
	readonly version: typeof YIJING_VIEW_VERSION;
	/** 按通行本卦序 1..64 排列的 64 格。 */
	readonly hexagrams: readonly HexagramSequenceCellView[];
}

export interface HexagramTrigramDetailView {
	readonly id: TrigramId;
	readonly name: string;
	readonly pinyin: string;
	readonly symbol: string;
	readonly element: YijingElement;
	readonly attribute: string;
	readonly ordinal: number;
	/** 自下而上三爻：初爻 → 三爻。 */
	readonly lines: readonly [LineValue, LineValue, LineValue];
}

export interface HexagramDetailTextsView {
	readonly pronunciation: string;
	readonly description: string;
	readonly guaCi: string;
	readonly yaoCi: readonly string[];
	readonly tuanZhuan: readonly string[];
	readonly xiangZhuan: readonly string[];
	readonly wenYan: readonly string[];
	readonly meaning: string;
	readonly sourceUrl: string | null;
	/** 每一栏是原著还是后人的说明，出自哪里。 */
	readonly attributions: Readonly<Record<YijingTextField, YijingTextAttribution>>;
}

export interface HexagramDetailView {
	readonly version: typeof YIJING_VIEW_VERSION;
	readonly number: number;
	readonly name: string;
	readonly pinyin: string;
	readonly alias: string | null;
	readonly title: string;
	readonly subtitle: string;
	readonly symbol: string;
	readonly code: string;
	/** 自下而上六爻：初爻 → 上爻。 */
	readonly lines: readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
	readonly upper: HexagramTrigramDetailView;
	readonly lower: HexagramTrigramDetailView;
	readonly summary: string;
	readonly texts: HexagramDetailTextsView;
}
