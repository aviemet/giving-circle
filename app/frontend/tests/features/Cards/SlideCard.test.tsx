import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { SlideCard } from "@/features/Cards"
import { render } from "@/tests/helpers/utils"

describe("features/Cards/SlideCard", () => {
	test("links to the editor and renders the attached thumbnail", () => {
		const { container } = render(
			<SlideCard title="Intro" editHref="/slides/intro/edit" thumbnailUrl="/thumb.jpg" />,
		)

		expect(screen.getByRole("link", { name: "Intro" })).toHaveAttribute("href", "/slides/intro/edit")
		expect(container.querySelector("img")?.getAttribute("src")).toBe("/thumb.jpg")
	})

	test("falls back to the placeholder when no thumbnail is attached", () => {
		const { container } = render(<SlideCard title="Intro" editHref="/slides/intro/edit" />)

		expect(container.querySelector("img")?.getAttribute("src")).toBeTruthy()
	})
})
