import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import React from "react"
import { describe, expect, test } from "vitest"

import TemplatesIndex from "@/pages/Templates/Index"
import {
	createCirclesOptions,
	createPagination,
	createTemplatesIndex,
	createThemesIndex,
} from "@/tests/helpers/fixtures"
import { registerActiveCircleLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/Templates/Index", () => {
	registerActiveCircleLifecycle()

	test("renders templates index helper copy", () => {
		render(
			<TemplatesIndex
				templates={ [createTemplatesIndex()] }
				themes={ [createThemesIndex()] }
				pagination={ createPagination({ count: 1 }) }
				circle={ createCirclesOptions() }
			/>,
		)

		screen.getByText(/Everything for a repeatable event/i)
		screen.getByLabelText("Search")
		screen.getByRole("button", { name: "Actions" })
	})
	test("asks for a name before creating a template", async () => {
		const user = userEvent.setup()
		render(
			<TemplatesIndex
				templates={ [createTemplatesIndex()] }
				themes={ [createThemesIndex()] }
				pagination={ createPagination({ count: 1 }) }
				circle={ createCirclesOptions() }
			/>,
		)

		await user.click(screen.getByRole("button", { name: "Actions" }))
		await user.click(await screen.findByRole("menuitem", { name: /new template/i }))

		expect(await screen.findByLabelText("Name")).toBeInTheDocument()
	})
})
