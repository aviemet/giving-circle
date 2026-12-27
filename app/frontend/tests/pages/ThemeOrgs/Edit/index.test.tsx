import { screen, waitFor } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import EditThemeOrg from "@/pages/ThemeOrgs/Edit"
import { createThemesOrgsEdit } from "@/tests/helpers/fixtures"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/ThemeOrgs/Edit/index", () => {
	registerActiveCircleAndThemeLifecycle()

	test("renders edit theme org form", () => {
		render(<EditThemeOrg org={ createThemesOrgsEdit() } />)

		screen.getByLabelText("Name")
		screen.getByRole("button", { name: "Update Org" })
	})

	test("shows the current ask", async () => {
		render(<EditThemeOrg org={ createThemesOrgsEdit({ ask: 1250.5 }) } />)

		await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Ask").value).toBe("1250.5"))
	})
})
