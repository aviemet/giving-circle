import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { ImportReview } from "@/domains/themeOrgs/ImportReview"
import { createOrgsImportMatch, createOrgsWithRounds, createThemesOrgsRound } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

const renderReview = (matches: Schema.OrgsImportMatch[]) => {
	const onConfirm = vi.fn()
	render(<ImportReview matches={ matches } themeId="theme-now" onBack={ vi.fn() } onConfirm={ onConfirm } />)
	return onConfirm
}

describe("domains/themeOrgs/ImportReview", () => {
	test("shows past rounds and suggests the existing organization", async () => {
		const user = userEvent.setup()
		const onConfirm = renderReview([createOrgsImportMatch({ row: 3 })])

		within(screen.getByRole("table")).getByText(/Housing/)
		await user.click(screen.getByRole("button", { name: "Import" }))

		expect(onConfirm).toHaveBeenCalledWith({ 3: "org-1" })
	})

	test("suggests skipping an organization that is already in the theme", async () => {
		const user = userEvent.setup()
		const org = createOrgsWithRounds({ rounds: [createThemesOrgsRound({ theme_id: "theme-now" })] })
		const onConfirm = renderReview([createOrgsImportMatch({ orgs: [org] })])

		screen.getByText("Already in this theme")
		await user.click(screen.getByRole("button", { name: "Import" }))

		expect(onConfirm).toHaveBeenCalledWith({ 1: "skip" })
	})

	test("waits for a decision when the match is ambiguous", async () => {
		const user = userEvent.setup()
		const onConfirm = renderReview([createOrgsImportMatch({ repeated_in_file: true, orgs: [] })])
		const importButton = screen.getByRole<HTMLButtonElement>("button", { name: "Import" })

		expect(importButton.disabled).toBe(true)
		await user.click(screen.getByRole("combobox"))
		await user.click(await screen.findByRole("option", { name: "A different organization", hidden: true }))
		await user.click(importButton)

		expect(onConfirm).toHaveBeenCalledWith({ 1: "different" })
	})
})
