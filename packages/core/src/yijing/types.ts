/**
 * @iching/core/yijing 核心类型与 fail-closed 输入错误。
 *
 * 爻画一律按初爻到上爻（自下而上）排列：三爻数组 `[初, 二, 三]`，六爻数组 `[初, 二, 三, 四, 五, 上]`。
 */

export type LineValue = "yin" | "yang";

/** 八卦五行键，沿用上游 liuyao-core 英文键名（待后续统一核对，见 provenance.ts）。 */
export type YijingElement = "wood" | "fire" | "earth" | "metal" | "water";

export type TrigramId = "qian" | "dui" | "li" | "zhen" | "xun" | "kan" | "gen" | "kun";

export interface Trigram {
	readonly id: TrigramId;
	readonly name: string;
	readonly pinyin: string;
	/** Unicode 八卦符（U+2630..U+2637：☰..☷）。 */
	readonly symbol: string;
	readonly element: YijingElement;
	readonly attribute: string;
	/** 先天卦序 1..8（乾一兑二离三震四巽五坎六艮七坤八）。 */
	readonly ordinal: number;
	/** 自下而上三爻：初爻 → 三爻。 */
	readonly lines: readonly [LineValue, LineValue, LineValue];
}

export interface HexagramDefinition {
	/** 通行本卦序 1..64。 */
	readonly number: number;
	readonly name: string;
	readonly pinyin: string;
	readonly alias?: string;
	readonly upper: TrigramId;
	readonly lower: TrigramId;
	readonly meaning: string;
}

export interface Hexagram extends HexagramDefinition {
	/** 自下而上六爻：初爻 → 上爻。 */
	readonly lines: readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
	/** 自下而上 6 位二进制串（阳为 1，阴为 0）。 */
	readonly code: string;
	/** Unicode 六十四卦卦符（U+4DC0..U+4DFF：䷀..䷿，通行本卦序）。 */
	readonly symbol: string;
}

/** 六十四卦经传及上游附带字段。 */
export interface HexagramText {
	/** 通行本卦序 1..64。 */
	readonly number: number;
	/** 卦名（中文）。 */
	readonly name: string;
	/** Unicode 六十四卦卦符（U+4DC0..U+4DFF，与 `Hexagram.symbol` 同源）。 */
	readonly symbol: string;
	/** 上卦中文名。 */
	readonly upperGua: string;
	/** 下卦中文名。 */
	readonly lowerGua: string;
	/** 卦全名，如“乾为天”。 */
	readonly title: string;
	/** 卦结构说明，如“乾下乾上”。 */
	readonly subtitle: string;
	/** 读音说明（上游取自易学网，Apache-2.0 可发布性待核，见 #591）。 */
	readonly pronunciation: string;
	/** 简要描述（上游取自易学网，Apache-2.0 可发布性待核，见 #591）。 */
	readonly description: string;
	/** 卦辞。 */
	readonly guaCi: string;
	/** 爻辞（6–7 条，乾坤含用九/用六）。 */
	readonly yaoCi: readonly string[];
	/** 彖传。 */
	readonly tuanZhuan: readonly string[];
	/** 象传。 */
	readonly xiangZhuan: readonly string[];
	/** 文言传（迁入数据中其余卦亦含上游说明句，见 provenance.ts）。 */
	readonly wenYan: readonly string[];
	/** 现代释义（上游取自易学网，Apache-2.0 可发布性待核，见 #591）。 */
	readonly meaning: string;
	/** 上游来源 URL。 */
	readonly sourceUrl?: string;
}

export type YijingTableStatus = "sourced" | "unresolved" | "contested";

export interface YijingTableProvenance {
	readonly id: string;
	readonly rule: string;
	readonly symbols: readonly string[];
	readonly status: YijingTableStatus;
	readonly note?: string;
}

export type YijingInputErrorCode =
	| "YIJING_INVALID_HEXAGRAM_NUMBER"
	| "YIJING_INVALID_TRIGRAM_ORDINAL"
	| "YIJING_INVALID_LINES"
	| "YIJING_HEXAGRAM_NOT_FOUND"
	| "YIJING_HEXAGRAM_AMBIGUOUS";

export class YijingInputError extends Error {
	constructor(
		readonly code: YijingInputErrorCode,
		message: string,
	) {
		super(message);
		this.name = "YijingInputError";
	}
}
