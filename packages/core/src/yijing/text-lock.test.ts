import { describe, expect, it } from "vitest";
import { HEXAGRAM_TEXTS } from "./hexagram-texts.ts";
import type { HexagramText } from "./types.ts";

/**
 * 锁住经传原文与随附说明的文字（#591，author_guidance: AstroZi, 2026-12-23「原著不能随便改」）。
 * `text-lock.snap.json` 记每卦每个字段的 sha256（前 16 位），增删改任何一字，本测试就报出卦名和字段。
 *
 * 不要为了让测试通过去更新它。只有作者逐句同意过的改动才可以用 `vitest run --project open/core text-lock -u`
 * 重写，并在提交里写明改了哪一句、依据哪个刊本。
 */
const ORIGINAL_FIELDS = ["guaCi", "yaoCi", "tuanZhuan", "xiangZhuan", "wenYan"] as const;
const ANNOTATION_FIELDS = ["pronunciation", "description", "meaning"] as const;

async function digest(text: HexagramText, field: keyof HexagramText): Promise<string> {
	const bytes = new TextEncoder().encode(JSON.stringify(text[field]));
	const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
	return [...hash.slice(0, 8)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

describe("Feature: 经传原文与随附说明的文字锁", () => {
	it("Given the frozen lock When hashing every field of all 64 hexagrams Then no text has changed", async () => {
		const lock: Record<string, Record<string, string>> = {};
		for (const text of HEXAGRAM_TEXTS) {
			const fields: Record<string, string> = {};
			for (const field of [...ORIGINAL_FIELDS, ...ANNOTATION_FIELDS]) {
				fields[field] = await digest(text, field);
			}
			lock[`${text.number}${text.name}`] = fields;
		}
		expect(Object.keys(lock)).toHaveLength(64);
		await expect(`${JSON.stringify(lock, null, "\t")}\n`).toMatchFileSnapshot(
			"./text-lock.snap.json",
		);
	});
});
