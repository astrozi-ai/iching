/**
 * @iching/core/yijing/view：六十四卦卦序网格（64 格，含六爻）与单卦详情（含经传）的纯 JSON 视图。
 * 供 UI 组件直接消费，不含颜色、排版或解读逻辑。
 */
export { buildHexagramDetailView, buildHexagramSequenceView } from "./build-view.ts";
export { YIJING_VIEW_VERSION } from "./types.ts";
export type {
	HexagramDetailTextsView,
	HexagramDetailView,
	HexagramSequenceCellView,
	HexagramSequenceView,
	HexagramTrigramDetailView,
	HexagramTrigramSummaryView,
} from "./types.ts";
