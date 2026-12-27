import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import MemberTheme from "@/pages/Themes/Member"
import { createPresentationsLive, createThemePersisted, createThemesOrgsMember } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("pages/Themes/Member/index", () => {
	test("shows the organizations, their asks, and the live presentation", () => {
		const noLimit = { amount: 0, cents: 0, currency_iso: "USD" }
		render(
			<MemberTheme
				theme={ createThemePersisted({ heading: "Homes for all" }) }
				orgs={ [createThemesOrgsMember(), createThemesOrgsMember({ id: "org-2", name: "River Trust", ask: noLimit })] }
				live_presentations={ [createPresentationsLive()] }
			/>,
		)

		screen.getByText("Homes for all")
		screen.getByText("Food Bank")
		screen.getByText("River Trust")
		// Only the organization with a limit has an ask.
		expect(screen.getAllByText(/^Ask:/).map(ask => ask.textContent)).toEqual(["Ask: $5,000.00"])
		screen.getByRole("link", { name: "Join Spring Vote" })
	})

	test("says so when there are no organizations", () => {
		render(<MemberTheme theme={ createThemePersisted() } orgs={ [] } live_presentations={ [] } />)

		screen.getByText("No organizations have been added yet.")
	})
})
