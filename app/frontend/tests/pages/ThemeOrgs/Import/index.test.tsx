import { router } from "@inertiajs/react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import React from "react"
import { describe, expect, test } from "vitest"

import ThemeOrgsImport from "@/pages/ThemeOrgs/Import"
import { useLayoutStore } from "@/store"
import { createCircleInertiaShare, createOrgsImportMatch, createThemeInertiaShare } from "@/tests/helpers/fixtures"
import { server } from "@/tests/helpers/mockServer"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

// The app shell renders the page heading, which holds the Accept button.
function ShellHeading() {
	return <>{ useLayoutStore((state) => state.siteTitle) }</>
}

describe("pages/ThemeOrgs/Import/index", () => {
	registerActiveCircleAndThemeLifecycle()

	test("renders import dropzone", () => {
		render(
			<ThemeOrgsImport
				circle={ createCircleInertiaShare() }
				theme={ createThemeInertiaShare() }
			/>,
		)

		screen.getByText(/Import a/)
	})

	const uploadFile = async (matches: Schema.OrgsImportMatch[]) => {
		server.use(http.post("*/org_matches", () => HttpResponse.json(matches)))
		const user = userEvent.setup()
		const { container } = render(
			<>
				<ShellHeading />
				<ThemeOrgsImport circle={ createCircleInertiaShare() } theme={ createThemeInertiaShare() } />
			</>,
		)
		const input = container.querySelector<HTMLInputElement>("input[type=file]")
		if(!input) throw new Error("No file input")

		await user.upload(input, new File(["name,ask\nFood Bank,8000\n"], "orgs.csv", { type: "text/csv" }))
		await screen.findByText("Food Bank")

		return user
	}

	test("asks about a returning organization before importing it", async () => {
		const user = await uploadFile([createOrgsImportMatch()])

		await user.click(await screen.findByRole("button", { name: "Accept" }))
		await screen.findByText("Are these the same organizations?")
		expect(router.post).not.toHaveBeenCalled()
		await user.click(screen.getByRole("button", { name: "Import" }))

		expect(router.post).toHaveBeenCalledWith(
			expect.any(String),
			{ orgs: [{ name: "Food Bank", ask: 8000, decision: "org-1" }] },
			expect.any(Object),
		)
	})

	test("imports straight away when no name matches", async () => {
		const user = await uploadFile([])

		await user.click(await screen.findByRole("button", { name: "Accept" }))

		await waitFor(() => expect(router.post).toHaveBeenCalledWith(
			expect.any(String),
			{ orgs: [{ name: "Food Bank", ask: 8000 }] },
			expect.any(Object),
		))
	})
})
