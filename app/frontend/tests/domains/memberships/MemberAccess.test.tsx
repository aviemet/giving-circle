import { router } from "@inertiajs/react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test } from "vitest"

import { MemberAccess } from "@/domains/memberships/MemberAccess"
import { Routes } from "@/lib"
import { createMembershipsPerson } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

const invitation: Schema.MembershipInvitation = {
	id: "invitation-1",
	person_id: "person-1",
	email: "ana@example.com",
	expired: false,
}

const renderAccess = (props: { person?: Schema.MembershipsMember, invitation?: Schema.MembershipInvitation } = {}) => render(
	<MemberAccess circleSlug="circle-1" membershipSlug="membership-1" person={ createMembershipsPerson() } { ...props } />,
)

describe("domains/memberships/MemberAccess", () => {
	test("offers to invite a person without an account", () => {
		renderAccess()

		screen.getByText("No account")
		screen.getByLabelText("Email")
		screen.getByRole("button", { name: "Send Invitation" })
		expect(screen.queryByRole("button", { name: "Cancel Invitation" })).toBeNull()
	})

	test("offers to send again or cancel a pending invitation", async () => {
		const user = userEvent.setup()
		renderAccess({ invitation })

		screen.getByText("Invited")
		screen.getByRole("button", { name: "Send Again" })
		await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("ana@example.com"))

		await user.click(screen.getByRole("button", { name: "Cancel Invitation" }))
		expect(router.delete).not.toHaveBeenCalled()
		const dialog = await screen.findByRole("dialog")
		await user.click([...dialog.querySelectorAll("button")].filter((button) => button.textContent === "Cancel Invitation")[0])
		expect(router.delete).toHaveBeenCalledWith(Routes.membershipInvitation("circle-1", "membership-1", "invitation-1"))
	})

	test("says when an invitation has expired", () => {
		renderAccess({ invitation: { ...invitation, expired: true } })

		screen.getByText("Invitation expired")
	})

	test("shows the account of a person who joined", () => {
		renderAccess({ person: { ...createMembershipsPerson({ has_account: true }), account_email: "ana@example.com" } })

		screen.getByText("Joined")
		screen.getByText("ana@example.com")
		expect(screen.queryByLabelText("Email")).toBeNull()
	})
})
