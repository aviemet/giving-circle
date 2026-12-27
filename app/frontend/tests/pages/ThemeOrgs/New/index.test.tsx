import { router } from "@inertiajs/react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import React from "react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import NewThemeOrg from "@/pages/ThemeOrgs/New"
import {
	createOrgsFormData,
	createOrgsImportMatch,
	createOrgsWithRounds,
	createThemeInertiaShare,
	createThemesOrgsRound,
} from "@/tests/helpers/fixtures"
import { server } from "@/tests/helpers/mockServer"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

const theme = createThemeInertiaShare()

async function submitName(name: string) {
	const user = userEvent.setup()
	render(<NewThemeOrg org={ createOrgsFormData({ name: "", description: "" }) } theme={ theme } />)

	await user.type(screen.getByLabelText("Name"), name)
	await user.click(screen.getByRole("button", { name: "Create Org" }))

	return user
}

function mockMatches(matches: Schema.OrgsImportMatch[]) {
	server.use(http.post("*/org_matches", () => HttpResponse.json(matches)))
}

function expectPosted(org: Record<string, unknown>) {
	expect(router.post).toHaveBeenCalledWith(
		expect.any(String),
		{ org: expect.objectContaining(org) },
		expect.any(Object),
	)
}

describe("pages/ThemeOrgs/New/index", () => {
	registerActiveCircleAndThemeLifecycle()

	beforeEach(() => {
		vi.mocked(router.post).mockReset()
	})

	test("adds an organization straight away when no name matches", async () => {
		mockMatches([])
		await submitName("River Trust")

		await waitFor(() => expectPosted({ name: "River Trust" }))
	})

	test("shows the server's errors on the fields", async () => {
		mockMatches([])
		vi.mocked(router.post).mockImplementationOnce((_url, _data, options) => {
			options?.onError?.({ name: "is too long" })
		})
		await submitName("River Trust")

		expect(await screen.findByText("is too long")).toBeVisible()
	})

	test("asks about a returning organization before saving", async () => {
		mockMatches([createOrgsImportMatch()])
		const user = await submitName("food bank")

		await screen.findByRole("radio", { name: "Same as Food Bank (Housing)" })
		expect(router.post).not.toHaveBeenCalled()
		await user.click(screen.getByRole("button", { name: "Add to theme" }))

		expectPosted({ name: "food bank", decision: "org-1" })
	})

	test("adds a separate organization when it is a different one", async () => {
		mockMatches([createOrgsImportMatch()])
		const user = await submitName("Food Bank")

		await user.click(await screen.findByRole("radio", { name: "A different organization" }))
		await user.click(screen.getByRole("button", { name: "Add to theme" }))

		expectPosted({ name: "Food Bank", decision: "different" })
	})

	test("does not offer an organization that is already in the theme", async () => {
		mockMatches([createOrgsImportMatch({
			orgs: [createOrgsWithRounds({ rounds: [createThemesOrgsRound({ theme_id: theme.id })] })],
		})])
		await submitName("Food Bank")

		await screen.findByText("Already in this theme")
		expect(screen.getAllByRole("radio")).toHaveLength(1)
		expect(screen.getByRole("button", { name: "Add to theme" })).toBeDisabled()
	})

	test("keeps what was typed when going back", async () => {
		mockMatches([createOrgsImportMatch()])
		const user = await submitName("Food Bank")

		await user.click(await screen.findByRole("button", { name: "Back" }))

		expect(screen.getByLabelText("Name")).toBeVisible()
		expect(screen.getByLabelText("Name")).toHaveValue("Food Bank")
		expect(screen.getByRole("button", { name: "Create Org" })).toBeEnabled()
	})

	test("shows an error from the server beside the question", async () => {
		mockMatches([createOrgsImportMatch()])
		const user = await submitName("Food Bank")
		vi.mocked(router.post).mockImplementationOnce((_url, _data, options) => {
			options?.onError?.({ name: "The chosen organization is no longer in this circle" })
		})

		await user.click(await screen.findByRole("button", { name: "Add to theme" }))

		expect(await screen.findByRole("alert")).toHaveTextContent("no longer in this circle")
	})

	test("saves nothing when the check fails", async () => {
		server.use(http.post("*/org_matches", () => new HttpResponse(null, { status: 500 })))
		await submitName("Food Bank")

		expect(await screen.findByRole("alert")).toHaveTextContent("Nothing was saved")
		expect(router.post).not.toHaveBeenCalled()
	})
})
