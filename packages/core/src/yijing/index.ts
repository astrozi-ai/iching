/**
 * @iching/core/yijing：八卦与六十四卦结构表（通行本卦序、上下卦、爻画、Unicode 卦符）、
 * 确定性查卦（按卦号、爻画、卦名）、六十四卦经传与出处清单。
 */
export type {
	Hexagram,
	HexagramDefinition,
	HexagramText,
	LineValue,
	Trigram,
	TrigramId,
	YijingElement,
	YijingInputErrorCode,
	YijingTableProvenance,
	YijingTableStatus,
	YijingTextAttribution,
	YijingTextField,
} from "./types.ts";
export { YijingInputError } from "./types.ts";
export {
	TRIGRAM_ID_BY_NAME,
	TRIGRAM_SEQUENCE,
	TRIGRAMS,
	trigramFromLines,
	trigramFromOrdinal,
} from "./trigrams.ts";
export {
	HEXAGRAM_BY_NAME,
	HEXAGRAM_BY_NUMBER,
	HEXAGRAM_BY_TRIGRAM,
	HEXAGRAMS,
	hexagramByLines,
	hexagramByNumber,
	hexagramSymbolOf,
} from "./hexagrams.ts";
export {
	HEXAGRAM_TEXT_BY_NUMBER,
	HEXAGRAM_TEXTS,
	hexagramTextByName,
	hexagramTextByNumber,
} from "./hexagram-texts.ts";
export { yijingTextAttribution } from "./attributions.ts";
export { hexagramByName } from "./lookup.ts";
export { YIJING_TABLE_PROVENANCE } from "./provenance.ts";
