import { describe, expect, test } from "vitest"

import {
	memberBackground,
	memberBackgroundColor,
	memberColorScheme,
	memberTextStyle,
} from "@/components/VisualEditor/components/interaction"
import { defaultBackgroundImageValue } from "@/components/VisualEditor/fields/backgroundImage"

const image = { ...defaultBackgroundImageValue(), url: "/photo.jpg" }

describe("components/VisualEditor/components/interaction/MemberRoot/memberSurface", () => {
	test("follows the member's mode when no color is chosen", () => {
		for(const value of [undefined, {}, { color: "" }, { image }]) {
			const background = memberBackground(value)

			expect(memberColorScheme(background)).toBeUndefined()
			expect(memberBackgroundColor(background)).toBe("var(--mantine-color-body)")
			expect(memberTextStyle(background)).toEqual({})
		}
	})

	test.each([
		["#ffffff", "light"],
		["#fab005", "light"],
		["#868e96", "light"],
		["#4c6ef5", "light"],
		["#7950f2", "dark"],
		["#2e2e2e", "dark"],
		["#000000", "dark"],
	])("picks the readable scheme for %s", (color, scheme) => {
		const background = memberBackground({ color })

		expect(memberColorScheme(background)).toBe(scheme)
		expect(memberBackgroundColor(background)).toBe(color)
		expect(memberTextStyle(background).color).toBe(
			scheme === "light" ? "var(--mantine-color-black)" : "var(--mantine-color-white)",
		)
	})

	test("the chosen color still decides when there is an image", () => {
		expect(memberColorScheme(memberBackground({ color: "#000000", image }))).toBe("dark")
	})
})
