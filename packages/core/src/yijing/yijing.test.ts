import { describe, expect, it } from "vitest";
import * as yijing from "./index.ts";
import {
	HEXAGRAM_BY_NAME,
	HEXAGRAM_BY_NUMBER,
	HEXAGRAM_BY_TRIGRAM,
	HEXAGRAM_TEXT_BY_NUMBER,
	HEXAGRAM_TEXTS,
	HEXAGRAMS,
	hexagramByLines,
	hexagramByName,
	hexagramByNumber,
	hexagramSymbolOf,
	hexagramTextByName,
	hexagramTextByNumber,
	TRIGRAM_ID_BY_NAME,
	TRIGRAM_SEQUENCE,
	TRIGRAMS,
	trigramFromLines,
	trigramFromOrdinal,
	YIJING_TABLE_PROVENANCE,
	YijingInputError,
	type LineValue,
	type TrigramId,
} from "./index.ts";
import {
	buildHexagramDetailView,
	buildHexagramSequenceView,
	YIJING_VIEW_VERSION,
} from "./view/index.ts";

describe("Feature: @iching/core/yijing trigrams and hexagrams structural invariants", () => {
	it("Given all 8 trigrams When inspecting ordinals, lines, and Unicode symbols Then all mappings round-trip", () => {
		const entries = Object.values(TRIGRAMS);
		expect(entries).toHaveLength(8);
		expect(new Set(entries.map((t) => t.id)).size).toBe(8);
		expect(new Set(entries.map((t) => t.name)).size).toBe(8);
		expect(new Set(entries.map((t) => t.ordinal)).size).toBe(8);
		expect(new Set(entries.map((t) => t.symbol)).size).toBe(8);
		expect(new Set(entries.map((t) => t.lines.join(","))).size).toBe(8);

		for (const trigram of entries) {
			expect(TRIGRAM_SEQUENCE[trigram.ordinal]).toBe(trigram.id);
			expect(trigramFromOrdinal(trigram.ordinal)).toBe(trigram);
			expect(trigramFromLines(trigram.lines)).toBe(trigram);
			expect(TRIGRAM_ID_BY_NAME[trigram.name]).toBe(trigram.id);
			expect(TRIGRAM_ID_BY_NAME[trigram.pinyin]).toBe(trigram.id);
			expect(trigram.symbol).toBe(String.fromCodePoint(0x2630 + trigram.ordinal - 1));
		}

		for (const invalid of [0, 9, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
			expect(() => trigramFromOrdinal(invalid)).toThrow(YijingInputError);
		}
		expect(() => trigramFromLines(["yang", "yin"])).toThrow(YijingInputError);
		expect(() => trigramFromLines(["yang", "yin", "bad" as LineValue])).toThrow(YijingInputError);
	});

	it("Given all 64 hexagrams When inspecting King Wen order, lines, and Unicode symbols Then invariants hold", () => {
		expect(HEXAGRAMS).toHaveLength(64);
		expect(HEXAGRAMS.map((h) => h.number)).toEqual(
			Array.from({ length: 64 }, (_, index) => index + 1),
		);
		expect(new Set(HEXAGRAMS.map((h) => h.name)).size).toBe(64);
		expect(new Set(HEXAGRAMS.map((h) => h.code)).size).toBe(64);
		expect(new Set(HEXAGRAMS.map((h) => h.symbol)).size).toBe(64);
		expect(new Set(HEXAGRAMS.map((h) => `${h.upper}-${h.lower}`)).size).toBe(64);
		expect(HEXAGRAM_BY_NAME.size).toBe(64);
		expect(HEXAGRAM_BY_NUMBER.size).toBe(64);

		for (const hex of HEXAGRAMS) {
			const lower = TRIGRAMS[hex.lower as TrigramId];
			const upper = TRIGRAMS[hex.upper as TrigramId];
			expect(hex.lines).toEqual([...lower.lines, ...upper.lines]);
			expect(hex.symbol).toBe(String.fromCodePoint(0x4dc0 + hex.number - 1));
			expect(hexagramSymbolOf(hex.number)).toBe(hex.symbol);
			expect(HEXAGRAM_BY_NUMBER.get(hex.number)).toBe(hex);
			expect(HEXAGRAM_BY_NAME.get(hex.name)).toBe(hex);
			expect(HEXAGRAM_BY_TRIGRAM[`${hex.upper}-${hex.lower}`]).toBe(hex);
			expect(hexagramByNumber(hex.number)).toBe(hex);
			expect(hexagramByLines(hex.lines)).toBe(hex);
		}

		expect(hexagramByNumber(1).symbol).toBe("䷀");
		expect(hexagramByNumber(2).symbol).toBe("䷁");
		expect(hexagramByNumber(64).symbol).toBe("䷿");
	});

	it("Given lookup inputs When invalid or ambiguous Then lookups fail closed with YijingInputError", () => {
		expect(hexagramByName("泰").number).toBe(11);
		expect(hexagramByName("地天泰").number).toBe(11);
		expect(hexagramByName("tai").number).toBe(11);
		expect(hexagramByName("Peace").number).toBe(11);

		for (const invalid of [0, 65, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
			expect(() => hexagramByNumber(invalid)).toThrow(
				expect.objectContaining({ code: "YIJING_INVALID_HEXAGRAM_NUMBER" }),
			);
			expect(() => hexagramSymbolOf(invalid)).toThrow(
				expect.objectContaining({ code: "YIJING_INVALID_HEXAGRAM_NUMBER" }),
			);
		}
		expect(() => hexagramByLines(["yang", "yin", "yang"])).toThrow(
			expect.objectContaining({ code: "YIJING_INVALID_LINES" }),
		);
		expect(() =>
			hexagramByLines(["yang", "yin", "yang", "yin", "yang", "bad" as LineValue]),
		).toThrow(expect.objectContaining({ code: "YIJING_INVALID_LINES" }));
		expect(() => hexagramByName("")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_NOT_FOUND" }),
		);
		expect(() => hexagramByName("不存在")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_NOT_FOUND" }),
		);
		expect(() => hexagramByName("yi")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_AMBIGUOUS" }),
		);
		expect(() => hexagramByName("jian")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_AMBIGUOUS" }),
		);
	});
});

describe("Feature: @iching/core/yijing classical texts and provenance", () => {
	it("Given all 64 classical texts When comparing with structural tables Then every shared field matches", () => {
		expect(HEXAGRAM_TEXTS).toHaveLength(64);
		expect(HEXAGRAM_TEXT_BY_NUMBER.size).toBe(64);

		for (const hex of HEXAGRAMS) {
			const text = hexagramTextByNumber(hex.number);
			const upperName = TRIGRAMS[hex.upper].name;
			const lowerName = TRIGRAMS[hex.lower].name;
			expect(text.number).toBe(hex.number);
			expect(text.name).toBe(hex.name);
			expect(text.symbol).toBe(hex.symbol);
			expect(text.upperGua).toBe(upperName);
			expect(text.lowerGua).toBe(lowerName);
			expect(text.subtitle).toBe(`${lowerName}下${upperName}上`);
			expect(text.guaCi.length).toBeGreaterThan(0);
			expect(text.yaoCi).toHaveLength(hex.number <= 2 ? 7 : 6);
			expect(text.tuanZhuan.length).toBeGreaterThan(0);
			expect(text.xiangZhuan.length).toBeGreaterThan(0);
			expect(hexagramTextByName(text.name)).toBe(text);
			expect(hexagramTextByName(text.title)).toBe(text);
		}

		expect(() => hexagramTextByNumber(0)).toThrow(
			expect.objectContaining({ code: "YIJING_INVALID_HEXAGRAM_NUMBER" }),
		);
		expect(() => hexagramTextByName("不存在")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_NOT_FOUND" }),
		);
	});

	it("Given commentary texts When counting entries Then 小象 aligns with the lines and no hexagram lost its annotations", () => {
		for (const text of HEXAGRAM_TEXTS) {
			// 大象一条，其后逐爻一条；乾坤另有用九、用六。
			expect(text.xiangZhuan, text.name).toHaveLength(text.yaoCi.length + 1);
			// 上游附带的说明文字（读音、简述、现代释义、文言传栏）原样保留，见 ADR-0005。
			expect(text.wenYan.length, text.name).toBeGreaterThan(0);
			for (const note of [text.pronunciation, text.description, text.meaning]) {
				expect(note, text.name).not.toBe("");
			}
		}
	});

	it("Given passages once missing or corrupted upstream When reading them Then they carry the received text", () => {
		const kun = hexagramTextByName("坤");
		expect(kun.guaCi).toBe(
			"坤，元亨，利牝马之贞。君子有攸往，先迷后得主利。西南得朋，东北丧朋，安贞吉。",
		);
		expect(kun.tuanZhuan[0]).toBe("至哉坤元，万物资生，乃顺承天。");
		expect(kun.xiangZhuan[1]).toBe("履霜坚冰，阴始凝也。驯致其道，至坚冰也。");
		expect(hexagramTextByName("小畜").yaoCi[4]).toBe("九五，有孚挛如，富以其邻。");
		expect(hexagramTextByName("贲").xiangZhuan.slice(3)).toEqual([
			"永贞之吉，终莫之陵也。",
			"六四，当位疑也。匪寇婚媾，终无尤也。",
			"六五之吉，有喜也。",
			"白贲无咎，上得志也。",
		]);
		expect(hexagramTextByName("大畜").xiangZhuan[2]).toContain("舆说辐");
		expect(hexagramTextByName("姤").xiangZhuan[4]).toBe("无鱼之凶，远民也。");
		expect(hexagramTextByName("丰").xiangZhuan[3]).toBe(
			"丰其沛，不可大事也。折其右肱，终不可用也。",
		);
	});

	it("Given passages with two circulating readings When reading them Then they follow the author's choice", () => {
		// author_guidance: AstroZi, 2026-12-23（AstroZi #658）；刊本核对见 provenance.ts。
		expect(hexagramTextByName("晋").yaoCi[0]).toBe("初六：晋如摧如，贞吉。罔孚，裕无咎。");
		expect(hexagramTextByName("晋").xiangZhuan[3]).toBe("众允之，志上行也。");
		expect(hexagramTextByName("损").yaoCi[1]).toBe("九二：利贞，征凶。弗损，益之。");
		expect(hexagramTextByName("损").yaoCi[5]).toBe(
			"上九：弗损，益之，无咎，贞吉，利有攸往，得臣无家。",
		);
		// 井九五保留原文「冽」，「洌」是异文。
		expect(hexagramTextByName("井").yaoCi[4]).toBe("九五：井冽，寒泉食。");
		expect(hexagramTextByName("小过").guaCi).toContain("不宜上，宜下，大吉。");
		expect(hexagramTextByName("小过").tuanZhuan.join("")).toContain("不宜上，宜下，大吉，");
		expect(hexagramTextByName("既济").xiangZhuan[0]).toBe("水在火上，既济。君子以思患而豫防之。");
	});

	it("Given every hexagram When asking where its texts come from Then only 经传 and the 文言 of 乾坤 count as original", () => {
		for (const { number, name } of HEXAGRAM_TEXTS) {
			for (const field of ["guaCi", "yaoCi", "tuanZhuan", "xiangZhuan"] as const) {
				expect(yijing.yijingTextAttribution(number, field).kind, name).toBe("original");
			}
			for (const field of ["pronunciation", "description", "meaning"] as const) {
				expect(yijing.yijingTextAttribution(number, field).kind, name).toBe("annotation");
			}
			expect(yijing.yijingTextAttribution(number, "wenYan").kind, name).toBe(
				number <= 2 ? "original" : "annotation",
			);
		}
	});

	it("Given YIJING_TABLE_PROVENANCE When auditing exports Then every table is listed and unresolved", () => {
		const isTable = (key: string) => /^[A-Z][A-Z0-9_]+$/.test(key);
		const exportedTables = Object.keys(yijing).filter(
			(key) => isTable(key) && key !== "YIJING_TABLE_PROVENANCE",
		);
		const covered = new Set(YIJING_TABLE_PROVENANCE.flatMap((entry) => entry.symbols));

		expect(new Set(YIJING_TABLE_PROVENANCE.map((entry) => entry.id)).size).toBe(
			YIJING_TABLE_PROVENANCE.length,
		);
		expect(exportedTables.filter((name) => !covered.has(name))).toEqual([]);
		expect([...covered].filter((name) => !(name in yijing))).toEqual([]);
		expect(YIJING_TABLE_PROVENANCE.every((entry) => entry.status === "unresolved")).toBe(true);
	});
});

describe("Feature: @iching/core/yijing/view pure JSON views", () => {
	it("Given sequence grid view When serialized to JSON Then all 64 cells round-trip identically", () => {
		const view = buildHexagramSequenceView();
		expect(view.version).toBe(YIJING_VIEW_VERSION);
		expect(view.hexagrams).toHaveLength(64);
		expect(JSON.parse(JSON.stringify(view))).toEqual(view);

		for (const [index, cell] of view.hexagrams.entries()) {
			const hex = HEXAGRAMS[index]!;
			const text = hexagramTextByNumber(hex.number);
			expect(cell.number).toBe(hex.number);
			expect(cell.name).toBe(hex.name);
			expect(cell.title).toBe(text.title);
			expect(cell.subtitle).toBe(text.subtitle);
			expect(cell.symbol).toBe(hex.symbol);
			expect(cell.lines).toHaveLength(6);
			expect(cell.lines).toEqual(hex.lines);
			expect(cell.upper).toEqual({
				id: hex.upper,
				name: TRIGRAMS[hex.upper].name,
				symbol: TRIGRAMS[hex.upper].symbol,
			});
			expect(cell.lower).toEqual({
				id: hex.lower,
				name: TRIGRAMS[hex.lower].name,
				symbol: TRIGRAMS[hex.lower].symbol,
			});
		}
	});

	it("Given single-hexagram detail views When serialized to JSON Then all 64 round-trip and invalid numbers throw", () => {
		for (const hex of HEXAGRAMS) {
			const detail = buildHexagramDetailView(hex.number);
			const text = hexagramTextByNumber(hex.number);
			expect(detail.version).toBe(YIJING_VIEW_VERSION);
			expect(detail.number).toBe(hex.number);
			expect(detail.symbol).toBe(hex.symbol);
			expect(detail.texts.guaCi).toBe(text.guaCi);
			expect(detail.texts.yaoCi).toEqual(text.yaoCi);
			expect(detail.texts.tuanZhuan).toEqual(text.tuanZhuan);
			expect(detail.texts.xiangZhuan).toEqual(text.xiangZhuan);
			expect(detail.texts.wenYan).toEqual(text.wenYan);
			expect(JSON.parse(JSON.stringify(detail))).toEqual(detail);
		}

		for (const invalid of [0, 65, -1, 1.5, Number.NaN]) {
			expect(() => buildHexagramDetailView(invalid)).toThrow(
				expect.objectContaining({ code: "YIJING_INVALID_HEXAGRAM_NUMBER" }),
			);
		}
	});
});
