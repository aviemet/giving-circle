import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test } from "vitest"

import { MemberLayout } from "@/layouts/MemberLayout"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { render } from "@/tests/helpers/utils"

describe("layouts/MemberLayout", () => {
	const { circles } = inertiaPageProps

	afterEach(() => {
		inertiaPageProps.circles = circles
	})

	test("leads back to the circles, also for someone without a role in any", async () => {
		inertiaPageProps.circles = []
		render(<MemberLayout><span>member child</span></MemberLayout>)

		screen.getByText("member child")
		// The footer holds the breadcrumbs that lead from a theme back to its circle.
		expect(document.getElementById("footer-portal")).toBeTruthy()
		expect(screen.getAllByRole("link", { name: "Circles" })).toHaveLength(1)

		await userEvent.setup().click(screen.getAllByRole("button")[0])
		await waitFor(() => expect(screen.getAllByRole("link", { name: "Circles" })).toHaveLength(2))
		expect(screen.queryByText("Settings")).toBeNull()
	})
})
