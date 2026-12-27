import { screen, waitFor } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import EditThemeOrg from "@/pages/ThemeOrgs/Edit"
import { createThemesFunding, createThemesOrgsEdit } from "@/tests/helpers/fixtures"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/ThemeOrgs/Edit/index", () => {
	registerActiveCircleAndThemeLifecycle()

	test("renders edit theme org form", () => {
		render(<EditThemeOrg org={ createThemesOrgsEdit() } theme={ createThemesFunding() } />)

		screen.getByLabelText("Name")
		screen.getByRole("button", { name: "Update Org" })
	})

	test("shows the specific amount and the goal it replaces", async () => {
		render(<EditThemeOrg org={ createThemesOrgsEdit({ ask: 1250.5 }) } theme={ createThemesFunding() } />)

		await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Specific amount").value).toBe("1250.5"))
		screen.getByText("Leave blank to use the theme's funding goal of $5,000.00.")
	})

	test("says there is no limit when the theme has no goal", () => {
		const theme = createThemesFunding({ funding_goal: undefined })
		render(<EditThemeOrg org={ createThemesOrgsEdit({ ask: undefined }) } theme={ theme } />)

		screen.getByText("Leave blank for no limit. This theme has no funding goal.")
	})
})
