/**
 * 五行形气表（第二章四「五行的气形划分」）。
 *
 * 书里把五行分成「形」和「气」两类：木、金、土为形，火、水为气。本表只收这一归类，
 * 供销售证据包数形、气个数（#433 S0、#554）。书里随后的「形气划分的实战意义」
 * （形多务实、气多适合营销等）是断语，不进 `@iching/*`（ADR-0005 §4.1），这里不收。
 *
 * 这是按五行查归类的事实表，不判吉凶。
 */
import type { ElementName } from "./core-types.ts";
import { tableSourceRef, type TableSourceRef } from "./source-ref.ts";

export const ELEMENT_FORM_QI_SOURCE: TableSourceRef = tableSourceRef(
	"第二章四",
	"五行的气形划分：木、金、土为形，火、水为气；本表只取归类，不取其后的实战意义。",
	{
		kind: "no_upstream",
		reason: "AstroZi 上游没有五行形气归类表；本表直接按书第二章四建。",
	},
);

/** 形：实在、具体、可见；气：无形、流动、外在表现。书中原字。 */
export type ElementFormQi = "形" | "气";

export const ELEMENT_FORM_QI: Readonly<Record<ElementName, ElementFormQi>> = {
	木: "形",
	火: "气",
	土: "形",
	金: "形",
	水: "气",
};

export function elementFormQi(element: ElementName): ElementFormQi {
	return ELEMENT_FORM_QI[element];
}
