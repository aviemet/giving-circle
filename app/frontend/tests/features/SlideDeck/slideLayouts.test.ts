import { describe, expect, test } from "vitest"

import { withStarterSlideContent } from "@/components/VisualEditor/lib/slotEditor"
import { SLIDE_LAYOUT_KEYS, slideLayoutData } from "@/features/SlideDeck/layouts/slideLayouts"

function idsIn(value: unknown): string[] {
	const ids: string[] = []
	JSON.stringify(value, (key, nested) => {
		if(key === "id" && typeof nested === "string") ids.push(nested)
		return nested
	})
	return ids
}

describe("features/SlideDeck/layouts", () => {
	test.each(SLIDE_LAYOUT_KEYS)("%s has stable, unique ids and is not replaced by the starter slide", (key) => {
		const data = slideLayoutData(key)
		const ids = idsIn(data.content)

		expect(ids.length).toBeGreaterThan(0)
		expect(new Set(ids).size).toBe(ids.length)
		expect(idsIn(slideLayoutData(key).content)).toEqual(ids)
		expect(withStarterSlideContent(data)).toBe(data)
	})
})
