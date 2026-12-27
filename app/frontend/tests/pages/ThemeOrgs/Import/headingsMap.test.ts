import { describe, expect, test } from "vitest"

import { headingsMap } from "@/pages/ThemeOrgs/Import/headingsMap"

describe("pages/ThemeOrgs/Import/headingsMap", () => {
	test("exposes mapping entries", () => {
		expect(headingsMap.length).toBeGreaterThan(0)
		expect(headingsMap[0].name).toBe("name")
	})

	test("leaves blank cells blank", () => {
		const name = headingsMap.find((item) => item.name === "name")

		expect(name?.type?.(null)).toBe("")
		expect(name?.type?.("Food Bank")).toBe("Food Bank")
	})
})
