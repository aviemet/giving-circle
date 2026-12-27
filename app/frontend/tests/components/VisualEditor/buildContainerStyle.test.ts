import { describe, expect, test } from "vitest"

import { buildContainerStyle } from "@/components/VisualEditor/components/Container/buildContainerStyle"
import { containerConfig } from "@/components/VisualEditor/components/Container/containerConfig"

describe("components/VisualEditor/buildContainerStyle", () => {
	test("presentation fill keeps collapsing minHeight", () => {
		const style = buildContainerStyle(
			{
				flex: {
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
				},
			},
			{ mode: "fill" },
		)

		expect(style.minHeight).toBe(0)
	})

	test("presentation auto hugs content instead of filling leftover space", () => {
		const style = buildContainerStyle(
			{
				flex: {
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
				},
			},
			{ mode: "auto" },
		)

		expect(style.flexGrow).toBe(0)
		expect(style.flexShrink).toBe(0)
		expect(style.flexBasis).toBe("auto")
		expect(style.height).toBe("auto")
		expect(style.minHeight).toBe("auto")
	})

	test("uses exactly the padding the author chose", () => {
		const style = buildContainerStyle(
			{
				spacing: {
					margin: { top: 0, right: 0, bottom: 0, left: 0, unit: "px" },
					padding: { top: 8, right: 4, bottom: 8, left: 4, unit: "px" },
				},
				flex: {
					display: "flex",
				},
			},
			{ mode: "fill" },
		)

		expect(style.paddingTop).toBe("8px")
		expect(style.paddingRight).toBe("4px")
	})
})

describe("components/VisualEditor/containerConfig", () => {
	test("container is inline so flex sizing applies without a Puck wrapper", () => {
		expect(containerConfig.inline).toBe(true)
	})
})
