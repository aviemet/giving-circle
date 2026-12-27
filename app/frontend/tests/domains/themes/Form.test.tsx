import { screen, waitFor } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { ThemeForm } from "@/domains/themes/Form"
import { render } from "@/tests/helpers/utils"

describe("domains/themes/Form", () => {
	test("shows the funding goal", async () => {
		render(<ThemeForm to="/themes/1" method="put" theme={ { id: "theme-1", name: "Housing", status: "current", funding_goal: 5000 } } />)

		await waitFor(() => {
			expect(screen.getByLabelText<HTMLInputElement>("Funding goal per organization").value).toBe("5000")
		})
	})
})
