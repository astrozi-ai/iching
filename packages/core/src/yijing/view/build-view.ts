import { yijingTextAttribution } from "../attributions.ts";
import { hexagramTextByNumber } from "../hexagram-texts.ts";
import { HEXAGRAMS, hexagramByNumber } from "../hexagrams.ts";
import { TRIGRAMS } from "../trigrams.ts";
import type { Trigram } from "../types.ts";
import {
	type HexagramDetailView,
	type HexagramSequenceCellView,
	type HexagramSequenceView,
	type HexagramTrigramDetailView,
	type HexagramTrigramSummaryView,
	YIJING_VIEW_VERSION,
} from "./types.ts";

function trigramSummary(trigram: Trigram): HexagramTrigramSummaryView {
	return Object.freeze({
		id: trigram.id,
		name: trigram.name,
		symbol: trigram.symbol,
	});
}

function trigramDetail(trigram: Trigram): HexagramTrigramDetailView {
	return Object.freeze({
		id: trigram.id,
		name: trigram.name,
		pinyin: trigram.pinyin,
		symbol: trigram.symbol,
		element: trigram.element,
		attribute: trigram.attribute,
		ordinal: trigram.ordinal,
		lines: Object.freeze([...trigram.lines]) as HexagramTrigramDetailView["lines"],
	});
}

/** 六十四卦通行本卦序网格视图（64 格，含六爻、上下卦与 Unicode 卦符）。纯 JSON。 */
export function buildHexagramSequenceView(): HexagramSequenceView {
	const hexagrams: HexagramSequenceCellView[] = HEXAGRAMS.map((hex) => {
		const text = hexagramTextByNumber(hex.number);
		return Object.freeze({
			number: hex.number,
			name: hex.name,
			title: text.title,
			subtitle: text.subtitle,
			symbol: hex.symbol,
			code: hex.code,
			lines: Object.freeze([...hex.lines]) as HexagramSequenceCellView["lines"],
			upper: trigramSummary(TRIGRAMS[hex.upper]),
			lower: trigramSummary(TRIGRAMS[hex.lower]),
		});
	});
	return Object.freeze({
		version: YIJING_VIEW_VERSION,
		hexagrams: Object.freeze(hexagrams),
	});
}

/** 单卦详情视图（含结构、六爻与经传）。无效卦号直接抛 `YijingInputError`。纯 JSON。 */
export function buildHexagramDetailView(number: number): HexagramDetailView {
	const hex = hexagramByNumber(number);
	const text = hexagramTextByNumber(hex.number);
	return Object.freeze({
		version: YIJING_VIEW_VERSION,
		number: hex.number,
		name: hex.name,
		pinyin: hex.pinyin,
		alias: hex.alias ?? null,
		title: text.title,
		subtitle: text.subtitle,
		symbol: hex.symbol,
		code: hex.code,
		lines: Object.freeze([...hex.lines]) as HexagramDetailView["lines"],
		upper: trigramDetail(TRIGRAMS[hex.upper]),
		lower: trigramDetail(TRIGRAMS[hex.lower]),
		summary: hex.meaning,
		texts: Object.freeze({
			pronunciation: text.pronunciation,
			description: text.description,
			guaCi: text.guaCi,
			yaoCi: Object.freeze([...text.yaoCi]),
			tuanZhuan: Object.freeze([...text.tuanZhuan]),
			xiangZhuan: Object.freeze([...text.xiangZhuan]),
			wenYan: Object.freeze([...text.wenYan]),
			meaning: text.meaning,
			sourceUrl: text.sourceUrl ?? null,
			attributions: Object.freeze({
				guaCi: yijingTextAttribution(hex.number, "guaCi"),
				yaoCi: yijingTextAttribution(hex.number, "yaoCi"),
				tuanZhuan: yijingTextAttribution(hex.number, "tuanZhuan"),
				xiangZhuan: yijingTextAttribution(hex.number, "xiangZhuan"),
				wenYan: yijingTextAttribution(hex.number, "wenYan"),
				pronunciation: yijingTextAttribution(hex.number, "pronunciation"),
				description: yijingTextAttribution(hex.number, "description"),
				meaning: yijingTextAttribution(hex.number, "meaning"),
			}),
		}),
	});
}
