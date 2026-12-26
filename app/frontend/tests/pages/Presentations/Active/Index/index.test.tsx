import { act, fireEvent, screen } from "@testing-library/react"
import React from "react"
import { describe, expect, test, vi } from "vitest"

import ActivePresentationControls from "@/pages/Presentations/Active/Index"
import { createPresentationsShow } from "@/tests/helpers/fixtures"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { render } from "@/tests/helpers/utils"

const { switchSlideMock, channel } = vi.hoisted(() => {
	const captured: { connect?: () => void } = {}
	return { switchSlideMock: vi.fn(), channel: captured }
})

vi.mock("@/pages/Presentations/Active/useActivePresentationChannel", () => ({
	useActivePresentationChannel: (options: { onConnected?: () => void }) => {
		channel.connect = options.onConnected
		return { switchSlide: switchSlideMock }
	},
}))

vi.mock("@/queries", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/queries")>()
	return {
		...actual,
		useTogglePresentationInteraction: () => ({
			mutate: vi.fn(),
			isPending: false,
		}),
	}
})

const slides = ["Welcome", "Vote", "Results"].map((title, index) => ({
	id: `slide-${index + 1}`,
	slug: `slide-${index + 1}`,
	title,
	data: { content: [], root: { props: { title } } },
}))

describe("pages/Presentations/Active/Index/index", () => {
	test("renders slides and interaction toggles", () => {
		inertiaPageProps.params = {
			circle_slug: "circle-1",
			theme_slug: "theme-1",
			presentation_slug: "presentation-1",
		}

		const presentation = createPresentationsShow({
			slides: [
				{
					id: "slide-1",
					slug: "slide-1",
					title: "Slide 1",
					data: { content: [], root: { props: { title: "Slide" } } },
				},
			],
			slides_count: 1,
		})

		render(
			<ActivePresentationControls
				presentation={ presentation }
				interactions={ [
					{
						id: "interaction-1",
						slug: "allocation",
						name: "Allocation Round",
						accepting_responses: false,
					},
				] }
			/>,
		)

		expect(screen.getByText("Slide 1")).toBeTruthy()
		expect(screen.getByRole("switch", { name: "Allocation Round" })).toBeTruthy()
	})

	test("moves from the live slide with buttons and keys once connected", () => {
		render(
			<ActivePresentationControls
				presentation={ createPresentationsShow({ active: true, active_slide_id: "slide-2", slides }) }
				interactions={ [] }
			/>,
		)

		expect(screen.getByText("2 / 3")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled()

		act(() => channel.connect?.())

		fireEvent.click(screen.getByRole("button", { name: "Next slide" }))
		expect(switchSlideMock).toHaveBeenLastCalledWith("slide-3")

		fireEvent.keyDown(document.documentElement, { key: "ArrowLeft" })
		expect(switchSlideMock).toHaveBeenLastCalledWith("slide-1")
	})
})
