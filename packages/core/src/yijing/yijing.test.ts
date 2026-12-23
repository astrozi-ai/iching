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
