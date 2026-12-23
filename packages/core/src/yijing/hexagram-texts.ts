import { HEXAGRAM_TEXTS_PART1 } from "./hexagram-texts-part1.ts";
import { HEXAGRAM_TEXTS_PART2 } from "./hexagram-texts-part2.ts";
import { hexagramByNumber } from "./hexagrams.ts";
import type { HexagramText } from "./types.ts";
import { YijingInputError } from "./types.ts";

/** 完整的 64 卦经传数据（通行本卦序 1..64）。 */
export const HEXAGRAM_TEXTS: readonly HexagramText[] = Object.freeze([
	...HEXAGRAM_TEXTS_PART1,
	...HEXAGRAM_TEXTS_PART2,
]);

export const HEXAGRAM_TEXT_BY_NUMBER: ReadonlyMap<number, HexagramText> = new Map<
	number,
	HexagramText
>(HEXAGRAM_TEXTS.map((entry) => [entry.number, entry]));

/** 按通行本卦号（1..64）获取经传；非整数或越界直接抛 `YijingInputError`。 */
export function hexagramTextByNumber(number: number): HexagramText {
	const hex = hexagramByNumber(number);
	const text = HEXAGRAM_TEXT_BY_NUMBER.get(hex.number);
	if (text === undefined) {
		throw new YijingInputError(
			"YIJING_INVALID_HEXAGRAM_NUMBER",
			`Hexagram text not found for number: ${number}.`,
		);
	}
	return text;
}

/** 按中文卦名或卦全名（如“乾”、“乾为天”）获取经传；未命中直接抛 `YijingInputError`。 */
export function hexagramTextByName(name: string): HexagramText {
	const trimmed = name.trim();
	const found = HEXAGRAM_TEXTS.find(
		(entry) => entry.name === trimmed || entry.title === trimmed,
	);
	if (found === undefined) {
		throw new YijingInputError(
			"YIJING_HEXAGRAM_NOT_FOUND",
			`Hexagram text not found: ${name}`,
		);
	}
	return found;
}
