import { screen } from "@testing-library/react"
import React from "react"
import { describe, test } from "vitest"

import EditMember from "@/pages/Memberships/Edit"
import { createMembershipsEdit } from "@/tests/helpers/fixtures"
import { registerActiveCircleLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/Memberships/Edit/index", () => {
	registerActiveCircleLifecycle()

	test("renders edit membership form", () => {
		render(<EditMember membership={ createMembershipsEdit() } />)

		screen.getByLabelText(/Membership Name/)
		screen.getByRole("button", { name: "Update Membership" })
	})
})
