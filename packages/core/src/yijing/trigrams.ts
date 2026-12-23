import {
	type LineValue,
	type Trigram,
	type TrigramId,
	YijingInputError,
} from "./types.ts";

/** Unicode 八卦符起点：U+2630 ☰ 乾 .. U+2637 ☷ 坤（与先天卦序 1..8 一致）。 */
const TRIGRAM_SYMBOL_BASE = 0x2630;

function freezeTrigram(data: Omit<Trigram, "symbol">): Trigram {
	return Object.freeze({
		...data,
		symbol: String.fromCodePoint(TRIGRAM_SYMBOL_BASE + data.ordinal - 1),
		lines: Object.freeze(data.lines) as readonly [LineValue, LineValue, LineValue],
	});
}

export const TRIGRAMS: Readonly<Record<TrigramId, Trigram>> = Object.freeze({
	qian: freezeTrigram({
		id: "qian",
		name: "乾",
		pinyin: "qian",
		element: "metal",
		attribute: "天",
		ordinal: 1,
		lines: ["yang", "yang", "yang"],
	}),
	dui: freezeTrigram({
		id: "dui",
		name: "兑",
		pinyin: "dui",
		element: "metal",
		attribute: "泽",
		ordinal: 2,
		lines: ["yang", "yang", "yin"],
	}),
	li: freezeTrigram({
		id: "li",
		name: "离",
		pinyin: "li",
		element: "fire",
		attribute: "火",
		ordinal: 3,
		lines: ["yang", "yin", "yang"],
	}),
	zhen: freezeTrigram({
		id: "zhen",
		name: "震",
		pinyin: "zhen",
		element: "wood",
		attribute: "雷",
		ordinal: 4,
		lines: ["yang", "yin", "yin"],
	}),
	xun: freezeTrigram({
		id: "xun",
		name: "巽",
		pinyin: "xun",
		element: "wood",
		attribute: "风",
		ordinal: 5,
		lines: ["yin", "yang", "yang"],
	}),
	kan: freezeTrigram({
		id: "kan",
		name: "坎",
		pinyin: "kan",
		element: "water",
		attribute: "水",
		ordinal: 6,
		lines: ["yin", "yang", "yin"],
	}),
	gen: freezeTrigram({
		id: "gen",
		name: "艮",
		pinyin: "gen",
		element: "earth",
		attribute: "山",
		ordinal: 7,
		lines: ["yin", "yin", "yang"],
	}),
	kun: freezeTrigram({
		id: "kun",
		name: "坤",
		pinyin: "kun",
		element: "earth",
		attribute: "地",
		ordinal: 8,
		lines: ["yin", "yin", "yin"],
	}),
});

export const TRIGRAM_SEQUENCE: Readonly<Record<number, TrigramId>> = Object.freeze({
	1: "qian",
	2: "dui",
	3: "li",
	4: "zhen",
	5: "xun",
	6: "kan",
	7: "gen",
	8: "kun",
});

export const TRIGRAM_ID_BY_NAME: Readonly<Record<string, TrigramId>> = Object.freeze(
	Object.values(TRIGRAMS).reduce<Record<string, TrigramId>>((acc, trigram) => {
		acc[trigram.name] = trigram.id;
		acc[trigram.pinyin] = trigram.id;
		return acc;
	}, {}),
);

function lineKey(lines: readonly LineValue[], expectedLength: number, label: string): string {
	if (lines.length !== expectedLength) {
		throw new YijingInputError(
			"YIJING_INVALID_LINES",
			`${label} requires ${expectedLength} lines, received ${lines.length}.`,
		);
	}
	let key = "";
	for (let i = 0; i < lines.length; i += 1) {
		const value = lines[i];
		if (value !== "yang" && value !== "yin") {
			throw new YijingInputError(
				"YIJING_INVALID_LINES",
				`Invalid line value at position ${i + 1}: ${String(value)}. Expected "yin" or "yang".`,
			);
		}
		key += value === "yang" ? "1" : "0";
	}
	return key;
}

const TRIGRAM_BY_KEY = new Map<string, Trigram>(
	Object.values(TRIGRAMS).map((trigram) => [lineKey(trigram.lines, 3, "Trigram"), trigram]),
);

/** 按先天卦序（1..8）取八卦；越界或非整数直接抛错。 */
export function trigramFromOrdinal(ordinal: number): Trigram {
	if (!Number.isInteger(ordinal) || ordinal < 1 || ordinal > 8) {
		throw new YijingInputError(
			"YIJING_INVALID_TRIGRAM_ORDINAL",
			`Invalid trigram ordinal: ${ordinal}. Expected an integer from 1 to 8.`,
		);
	}
	const id = TRIGRAM_SEQUENCE[ordinal];
	if (id === undefined) {
		throw new YijingInputError(
			"YIJING_INVALID_TRIGRAM_ORDINAL",
			`Invalid trigram ordinal: ${ordinal}. Expected an integer from 1 to 8.`,
		);
	}
	return TRIGRAMS[id];
}

/** 按自下而上三爻（初爻 → 三爻）查八卦；长度或爻值不合法直接抛错。 */
export function trigramFromLines(lines: readonly LineValue[]): Trigram {
	const key = lineKey(lines, 3, "Trigram");
	const trigram = TRIGRAM_BY_KEY.get(key);
	if (trigram === undefined) {
		throw new YijingInputError("YIJING_INVALID_LINES", `Unknown trigram for key ${key}.`);
	}
	return trigram;
}

export { lineKey };
