import type { YijingTextAttribution, YijingTextField } from "./types.ts";

const ORIGINAL: YijingTextAttribution = Object.freeze({
	kind: "original",
	author: "《周易》经传",
	source: "通行本原文",
});

const ANNOTATION: YijingTextAttribution = Object.freeze({
	kind: "annotation",
	author: "撰者未详",
	source: "随迁入数据附带，上游注明取自易学网 eee-learning.com",
});

/** 《文言》只有乾、坤两篇；其余 62 卦 `wenYan` 里的是说明句，原样保留，不当作原著。 */
const WEN_YAN_HEXAGRAMS: readonly number[] = [1, 2];

/**
 * 某一卦某一栏的文字是原著还是后人的说明，出自哪里（#591，author_guidance: AstroZi, 2026-12-23：
 * 原著不改，理解和翻译另放并标明来历）。显示时拿它区分两类文字。
 */
export function yijingTextAttribution(
	hexagramNumber: number,
	field: YijingTextField,
): YijingTextAttribution {
	switch (field) {
		case "guaCi":
		case "yaoCi":
		case "tuanZhuan":
		case "xiangZhuan":
			return ORIGINAL;
		case "wenYan":
			return WEN_YAN_HEXAGRAMS.includes(hexagramNumber) ? ORIGINAL : ANNOTATION;
		case "pronunciation":
		case "description":
		case "meaning":
			return ANNOTATION;
	}
}
