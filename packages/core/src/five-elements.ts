/**
 * 五行生克表（第二章二）。
 *
 * 正向的生与克（木生火…、木克土…）上游 `chart/constants.ts` 已有
 * `ELEMENT_GENERATION` / `ELEMENT_RESTRICTION`；本表把它们收成带类型的查询表，
 * 成员逐字相同。
 */
import { ELEMENTS } from "./constants.ts";
import type { ElementName } from "./core-types.ts";
import { tableSourceRef, type TableSourceRef } from "./source-ref.ts";

export const FIVE_ELEMENT_CYCLE_SOURCE: TableSourceRef = tableSourceRef(
  "第二章二",
  "五行相生：木生火、火生土、土生金、金生水、水生木；相克：木克土、土克水、水克火、火克金、金克木。",
  {
    kind: "counterpart",
    symbol: "chart/constants.ts ELEMENT_GENERATION / ELEMENT_RESTRICTION",
    note: "生与克的方向与上游两张表逐字相同；本表只是加类型并收成一处。",
  },
);

/** 我生者：`ELEMENT_GENERATES[木] === 火`。 */
export const ELEMENT_GENERATES: Readonly<Record<ElementName, ElementName>> = {
  木: "火",
  火: "土",
  土: "金",
  金: "水",
  水: "木",
};

/** 我克者：`ELEMENT_CONTROLS[木] === 土`。 */
export const ELEMENT_CONTROLS: Readonly<Record<ElementName, ElementName>> = {
  木: "土",
  火: "金",
  土: "水",
  金: "木",
  水: "火",
};

/** 生我者（母）。 */
export function generatedBy(element: ElementName): ElementName {
  const parent = (ELEMENTS as readonly ElementName[]).find(
    (candidate) => ELEMENT_GENERATES[candidate] === element,
  );
  if (parent === undefined) throw new Error(`no element generates ${element}`);
  return parent;
}

/** 克我者。 */
export function controlledBy(element: ElementName): ElementName {
  const controller = (ELEMENTS as readonly ElementName[]).find(
    (candidate) => ELEMENT_CONTROLS[candidate] === element,
  );
  if (controller === undefined) throw new Error(`no element controls ${element}`);
  return controller;
}

export function generates(from: ElementName, to: ElementName): boolean {
  return ELEMENT_GENERATES[from] === to;
}

export function controls(from: ElementName, to: ElementName): boolean {
  return ELEMENT_CONTROLS[from] === to;
}
