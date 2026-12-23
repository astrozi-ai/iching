import { HEXAGRAM_TEXTS } from "./hexagram-texts.ts";
import { HEXAGRAMS } from "./hexagrams.ts";
import type { Hexagram } from "./types.ts";
import { YijingInputError } from "./types.ts";

/**
 * 按中文卦名、卦全名（如“乾为天”）、拼音或英文别名查卦。
 * 无匹配或拼音歧义（如 `"yi"` 对应颐/益、`"jian"` 对应蹇/渐）时抛 `YijingInputError`。
 */
export function hexagramByName(name: string): Hexagram {
	const trimmed = name.trim();
	if (trimmed.length === 0) {
		throw new YijingInputError("YIJING_HEXAGRAM_NOT_FOUND", "Hexagram name must not be empty.");
	}

	const titleMatch = HEXAGRAM_TEXTS.find((entry) => entry.title === trimmed);
	if (titleMatch !== undefined) {
		const hex = HEXAGRAMS[titleMatch.number - 1];
		if (hex !== undefined) return hex;
	}

	const matches = HEXAGRAMS.filter(
		(hex) => hex.name === trimmed || hex.pinyin === trimmed || hex.alias === trimmed,
	);
	if (matches.length === 0) {
		throw new YijingInputError("YIJING_HEXAGRAM_NOT_FOUND", `Hexagram not found: ${name}`);
	}
	if (matches.length > 1) {
		const candidates = matches.map((hex) => `${hex.number}(${hex.name})`).join(", ");
		throw new YijingInputError(
			"YIJING_HEXAGRAM_AMBIGUOUS",
			`Ambiguous hexagram identifier "${name}": matches ${candidates}.`,
		);
	}
	return matches[0]!;
}
