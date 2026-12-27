import { describe, expect, test } from "vitest"

import { slideScaleToFit, toStageUnits } from "@/components/SlideStage"

describe("components/SlideStage", () => {
	test("fits the whole slide inside wide and tall screens", () => {
		expect(slideScaleToFit(1920, 1080)).toBe(1)
		expect(slideScaleToFit(3840, 1080)).toBe(1)
		expect(slideScaleToFit(960, 1080)).toBe(0.5)
	})

	test("makes viewport units follow the slide", () => {
		expect(toStageUnits("clamp(1rem, 5vw, 20vh)")).toBe("clamp(1rem, 5cqw, 20cqh)")
		expect(toStageUnits("70vmin")).toBe("70cqmin")
	})

	test("leaves other units alone", () => {
		expect(toStageUnits("12px")).toBe("12px")
		expect(toStageUnits("5cqw")).toBe("5cqw")
	})
})
