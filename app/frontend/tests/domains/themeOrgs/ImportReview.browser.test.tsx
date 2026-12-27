import { describe, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import { ImportReview } from "@/domains/themeOrgs/ImportReview"
import { createOrgsImportMatch } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

import "@/lib/i18n"

describe("domains/themeOrgs/ImportReview in a browser", () => {
	test("lets the user choose a decision for an ambiguous match", async () => {
		const onConfirm = vi.fn()
		render(
			<ImportReview
				matches={ [createOrgsImportMatch({ repeated_in_file: true })] }
				themeId="theme-now"
				onBack={ vi.fn() }
				onConfirm={ onConfirm }
			/>,
		)
		const importButton = page.getByRole("button", { name: "Import" })

		await expect.element(importButton).toBeDisabled()
		await userEvent.click(page.getByRole("combobox"))
		await userEvent.click(page.getByRole("option", { name: "A different organization" }))
		await userEvent.click(importButton)

		expect(onConfirm).toHaveBeenCalledWith({ 1: "different" })
	})
})
