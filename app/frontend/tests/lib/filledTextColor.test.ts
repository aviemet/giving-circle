import { isLightColor, luminance } from "@mantine/core"
import { describe, expect, test } from "vitest"

import { filledTextColorVar, filledTextColorVariables } from "@/lib/filledTextColor"
import { theme } from "@/lib/theme"

describe("lib/filledTextColor", () => {
	test.each([["light", 6], ["dark", 8]] as const)("text is readable on every filled color in %s mode", (scheme, shade) => {
		const variables = filledTextColorVariables(theme, scheme)

		for(const [color, shades] of Object.entries(theme.colors)) {
			const background = luminance(shades[shade])
			const isBlack = variables[filledTextColorVar(color)] === "var(--mantine-color-black)"
			const ratio = isBlack ? (background + 0.05) / 0.05 : 1.05 / (background + 0.05)

			expect(isBlack).toBe(isLightColor(shades[shade]))
			expect(ratio, color).toBeGreaterThanOrEqual(4.5)
		}
	})
})
