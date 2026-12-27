import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import MemberCircle from "@/pages/Circles/Member"
import { createCirclePersisted, createPresentationsLive, createThemePersisted } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("pages/Circles/Member/index", () => {
	test("shows the circle's themes and live presentations", () => {
		const theme = createThemePersisted({ name: "Housing" })
		render(
			<MemberCircle
				circle={ createCirclePersisted({ name: "River Circle" }) }
				themes={ [theme] }
				live_presentations={ [createPresentationsLive()] }
			/>,
		)

		screen.getByRole("heading", { name: "River Circle" })
		expect(screen.getByRole("link", { name: /Housing/ })).toHaveAttribute("href", expect.stringContaining(theme.slug))
		screen.getByRole("link", { name: "Join Spring Vote" })
	})

	test("says so when there is nothing to show", () => {
		render(<MemberCircle circle={ createCirclePersisted() } themes={ [] } live_presentations={ [] } />)

		screen.getByText("This circle has no themes to show yet.")
		expect(screen.queryByText("Live Now")).toBeNull()
	})
})
