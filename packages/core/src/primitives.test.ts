import { describe, expect, test } from "bun:test";
import {
  BRANCHES, ELEMENTS, STEMS, YANG_BRANCHES, YANG_STEMS,
  stemYinYang, branchYinYang, ELEMENT_GENERATES, ELEMENT_CONTROLS,
  generates, generatedBy, controls, controlledBy,
  type BranchName, type ElementName, type StemName,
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
