import { screen } from "@testing-library/react"
import { type ComponentProps } from "react"
import { describe, expect, test } from "vitest"

import CirclesIndex from "@/pages/Circles/Index"
import { createCirclesIndex, createPresentationsLive, createThemePersisted } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

function renderPage(props?: Partial<ComponentProps<typeof CirclesIndex>>) {
	render(
		<CirclesIndex
			available_circles={ [] }
			live_presentations={ [] }
			recent_themes={ [] }
			can_create_circle={ false }
			{ ...props }
		/>,
	)
}

describe("pages/Circles/Index/index", () => {
	test("renders circles dashboard", () => {
		renderPage({
			available_circles: [createCirclesIndex()],
			recent_themes: [createThemePersisted()],
			can_create_circle: true,
		})

		expect(screen.getByTestId("inertia-head")).toHaveAttribute("data-title", "Dashboard")

		screen.getByText("Your Circles")
		screen.getByText("New circle")
		expect(screen.getAllByText("Circle 1").length).toBeGreaterThan(0)

		screen.getByText("Recent and Upcoming Themes")
		screen.getByText("Current")
		expect(screen.queryByText("Create a circle")).toBeNull()
		expect(screen.queryByText("Live Now")).toBeNull()
	})

	test("offers to create the first circle to someone who can", () => {
		renderPage({ can_create_circle: true })

		screen.getByText("Create a circle")
		expect(screen.queryByText("Recent and Upcoming Themes")).toBeNull()
	})

	test("tells everyone else to ask for an invitation", () => {
		renderPage()

		screen.getByText(/Ask an admin of your circle for an invitation/)
		expect(screen.queryByText("Create a circle")).toBeNull()
		expect(screen.queryByText("New circle")).toBeNull()
	})

	test("links to the presentations that are live", () => {
		renderPage({ available_circles: [createCirclesIndex()], live_presentations: [createPresentationsLive()] })

		screen.getByText("Live Now")
		expect(screen.getByRole("link", { name: "Join Spring Vote" }))
			.toHaveAttribute("href", expect.stringContaining("/p/spring-vote/interact"))
	})
})
