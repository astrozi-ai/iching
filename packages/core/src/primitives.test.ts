import { describe, expect, test } from "vitest";
import {
	BRANCHES,
	ELEMENTS,
	STEMS,
	YANG_BRANCHES,
	YANG_STEMS,
	stemYinYang,
	branchYinYang,
	ELEMENT_GENERATES,
	ELEMENT_CONTROLS,
	generates,
	generatedBy,
	controls,
	controlledBy,
	elementImagery,
	ELEMENT_IMAGERY_SOURCE,
	elementFormQi,
	ELEMENT_FORM_QI_SOURCE,
	type BranchName,
	type ElementName,
	type StemName,
} from "./index.ts";

const ALL_STEMS = STEMS as readonly StemName[];
const ALL_BRANCHES = BRANCHES as readonly BranchName[];
const ALL_ELEMENTS = ELEMENTS as readonly ElementName[];

describe("干支阴阳（第一章二）", () => {
	test("与上游四个数组逐字一致", () => {
		for (const stem of ALL_STEMS) {
			expect({ stem, yy: stemYinYang(stem) }).toEqual({
				stem,
				yy: (YANG_STEMS as readonly StemName[]).includes(stem) ? "阳" : "阴",
			});
		}
		for (const branch of ALL_BRANCHES) {
			expect({ branch, yy: branchYinYang(branch) }).toEqual({
				branch,
				yy: (YANG_BRANCHES as readonly BranchName[]).includes(branch) ? "阳" : "阴",
			});
		}
	});

	test("阴阳各半", () => {
		expect(ALL_STEMS.filter((stem) => stemYinYang(stem) === "阳")).toHaveLength(5);
		expect(ALL_BRANCHES.filter((branch) => branchYinYang(branch) === "阳")).toHaveLength(6);
	});
});

describe("五行生克（第二章二）", () => {
	test("生克成环，方向唯一", () => {
		expect(ELEMENT_GENERATES).toMatchObject({ 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" });
		expect(ELEMENT_CONTROLS).toMatchObject({ 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" });
		for (const element of ALL_ELEMENTS) {
			expect(generates(generatedBy(element), element)).toBe(true);
			expect(controls(controlledBy(element), element)).toBe(true);
		}
	});
});

describe("五行类象（第二章三）", () => {
	test("Given 每个五行 When 查类象 Then 方位、季节各不相同，职业非空", () => {
		const rows = ALL_ELEMENTS.map((element) => elementImagery(element));
		expect(new Set(rows.map((row) => row.direction)).size).toBe(5);
		expect(new Set(rows.map((row) => row.season)).size).toBe(5);
		for (const row of rows) expect(row.occupations.length).toBeGreaterThan(0);
	});

	test("Given 土 When 查类象 Then 方位为中、季节为四季（书表原字，不另造西南）", () => {
		expect(elementImagery("土")).toEqual({
			direction: "中",
			season: "四季",
			occupations: ["地产", "建材", "医药"],
		});
	});

	test("出处指向第二章三，并声明上游无对应物", () => {
		expect(ELEMENT_IMAGERY_SOURCE.locator).toBe("第二章三");
		expect(ELEMENT_IMAGERY_SOURCE.upstream.kind).toBe("no_upstream");
	});
});

describe("五行形气（第二章四）", () => {
	test("Given 每个五行 When 查形气 Then 木金土为形、火水为气", () => {
		expect(
			Object.fromEntries(ALL_ELEMENTS.map((element) => [element, elementFormQi(element)])),
		).toEqual({
			木: "形",
			火: "气",
			土: "形",
			金: "形",
			水: "气",
		});
	});

	test("出处指向第二章四，并声明上游无对应物", () => {
		expect(ELEMENT_FORM_QI_SOURCE.locator).toBe("第二章四");
		expect(ELEMENT_FORM_QI_SOURCE.upstream.kind).toBe("no_upstream");
	});
});
