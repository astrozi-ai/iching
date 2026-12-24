import type { YijingTableProvenance } from "./types.ts";

/**
 * 易经结构表与经传的出处清单（Rule Provenance）。
 *
 * 自 `@iching/liuyao`（原迁自 AstroZi `packages/liuyao-core@0783446`）收归 `@iching/core/yijing`（#663，
 * author_guidance: AstroZi, 2026-12-09）。迁入时全部为 `unresolved`，不作为已补书证的默认；
 * 精修时逐条补《周易》校本或 `author_guidance`。
 */
export const YIJING_TABLE_PROVENANCE: readonly YijingTableProvenance[] = Object.freeze([
	Object.freeze({
		id: "trigrams",
		rule: "八卦的爻画（自下而上）、五行（沿用上游英文键）、象物与先天卦序（乾一兑二离三震四巽五坎六艮七坤八），另附 Unicode 八卦符（U+2630..U+2637）。",
		symbols: Object.freeze(["TRIGRAMS", "TRIGRAM_SEQUENCE", "TRIGRAM_ID_BY_NAME"]),
		status: "unresolved" as const,
		note: "迁自 @iching/liuyao，上游无书证；五行字段暂沿用英文键名以保持与六爻排盘一致。",
	}),
	Object.freeze({
		id: "hexagrams",
		rule: "六十四卦通行本卦序（1..64）、卦名、上下卦、自下而上六爻爻画、6 位二进制编码及 Unicode 六十四卦卦符（U+4DC0..U+4DFF）。",
		symbols: Object.freeze([
			"HEXAGRAMS",
			"HEXAGRAM_BY_NUMBER",
			"HEXAGRAM_BY_NAME",
			"HEXAGRAM_BY_TRIGRAM",
		]),
		status: "unresolved" as const,
		note: "迁自 @iching/liuyao，上游无书证。#27（颐）/#42（益）无调拼音均为 \"yi\"，#39（蹇）/#53（渐）均为 \"jian\"；故 HEXAGRAM_BY_NAME 仅收 64 个唯一中文卦名，hexagramByName 对重名拼音报错拒绝。",
	}),
	Object.freeze({
		id: "hexagram-texts",
		rule: "六十四卦卦辞、爻辞、彖传、象传、文言传，以及上游附带的读音、简述与现代释义。",
		symbols: Object.freeze(["HEXAGRAM_TEXTS", "HEXAGRAM_TEXT_BY_NUMBER"]),
		status: "unresolved" as const,
		note: "经传原文属《周易》，迁自 @iching/liuyao（上游注明取自易学网 eee-learning.com）。读音、简述、现代释义（pronunciation、description、meaning）及非乾坤卦的文言传说明句原样保留并公开发布（#591、ADR-0005，author_guidance: AstroZi, 2026-12-23）。坤卦缺文、乾坤《文言》缺文与小畜、贲、姤、丰的错字串文已逐句对五种刊本影印改正（四部丛刊景宋王弼注、宋刊八行本《周易注疏》、阮刻《周易注疏》、四库本《伊川易传》、荟要本《周易本义》），原文待钉进仓库。晋初六与六三小象、损九二与上九、小过卦辞与彖传的断句，照作者选定的读法；既济大象作「豫防」，所核刊本影印五种作「豫」，只有四库《原本周易本义》作「預」（author_guidance: AstroZi, 2026-12-23，AstroZi #658）。井九五「井冽」保留原文：四部丛刊景宋本、宋刊八行本作「冽」；阮刻、四库本《伊川易传》、荟要本《周易本义》与《经典释文》作「洌」，属异文（author_guidance: AstroZi, 2026-12-23）。大畜九二「舆说辐」保留原文：五种刊本作「輹」，《经典释文》记「或作輻」，属异文。symbol 统一改为 Unicode 六十四卦卦符（U+4DC0..U+4DFF），修正上游乾坤仅单经卦符、部分卦上下颠倒且需/讼同为 ☰☵ 的问题。",
	}),
]);
