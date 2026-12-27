import { screen, waitFor } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import { PresentationForm } from "@/domains/presentations/Form"
import { createPresentationsFormData, createTemplatesIndex } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("domains/presentations/Form", () => {
	test("renders create presentation form with template select", () => {
		render(
			<PresentationForm
				to="/presentations"
				presentation={ createPresentationsFormData({ id: undefined }) }
				templates={ [createTemplatesIndex()] }
			/>,
		)
		screen.getByLabelText("Name")
		screen.getByRole("button", { name: "Create Presentation" })
	})

	test("renders update presentation form with finalist count", () => {
		render(
			<PresentationForm
				to="/presentations/1"
				method="put"
				presentation={ createPresentationsFormData() }
			/>,
		)
		screen.getByRole("button", { name: "Update Presentation" })
		screen.getByLabelText("Number of finalists")
	})

	describe("funding amounts", () => {
		const orgAmounts = [
			{ id: "entry-1", org_name: "Food Bank", ask: 250 },
			{ id: "entry-2", org_name: "River Trust" },
		]

		test("shows the goal and each organization's specific amount", async () => {
			render(
				<PresentationForm
					to="/presentations/1"
					method="put"
					presentation={ createPresentationsFormData({
						active: false,
						funding_goal: 500,
						presentations_orgs_attributes: orgAmounts,
					}) }
				/>,
			)

			await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Food Bank").value).toBe("250"))
			expect(screen.getByLabelText<HTMLInputElement>("Funding goal per organization").value).toBe("500")
			expect(screen.getByLabelText<HTMLInputElement>("River Trust").value).toBe("")
		})

		test("locks the amounts while the presentation is live", () => {
			render(
				<PresentationForm
					to="/presentations/1"
					method="put"
					presentation={ createPresentationsFormData({ active: true, presentations_orgs_attributes: orgAmounts }) }
				/>,
			)

			expect(screen.getByLabelText("Funding goal per organization")).toBeDisabled()
			expect(screen.getByLabelText("Food Bank")).toBeDisabled()
			expect(screen.getByLabelText("Name")).toBeEnabled()
		})
	})
})
