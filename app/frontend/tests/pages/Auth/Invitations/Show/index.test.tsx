import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { Routes } from "@/lib"
import InvitationShow from "@/pages/Auth/Invitations/Show"
import { render } from "@/tests/helpers/utils"

const invitation = { token: "token-1", email: "ana@example.com", circle_name: "Circle 1" }

describe("pages/Auth/Invitations/Show/index", () => {
	test("lets someone new choose a password", () => {
		render(<InvitationShow status="new_account" { ...invitation } />)

		screen.getByRole("heading", { name: "Join Circle 1" })
		screen.getByText(/ana@example.com/)
		screen.getByLabelText(/Password/)
		screen.getByRole("button", { name: "Create Account" })
	})

	test("sends someone with an account to sign in", () => {
		render(<InvitationShow status="sign_in" { ...invitation } />)

		expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute("href", Routes.newUserSession())
	})

	test("lets a signed in person accept", () => {
		render(<InvitationShow status="accept" { ...invitation } />)

		screen.getByRole("button", { name: "Accept Invitation" })
	})

	test("asks someone in the wrong account to sign out", () => {
		render(<InvitationShow status="wrong_account" { ...invitation } />)

		expect(screen.getByRole("link", { name: "Sign Out" })).toHaveAttribute("href", Routes.destroyUserSession())
		expect(screen.queryByRole("button", { name: "Accept Invitation" })).toBeNull()
	})

	test("explains a link that no longer works", () => {
		render(<InvitationShow status="invalid" />)

		screen.getByRole("heading", { name: "This invitation is no longer available" })
	})
})
