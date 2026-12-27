import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test } from "vitest"

import { MembershipForm } from "@/domains/memberships/Form"
import { createMembershipsEdit, createMembershipsPerson } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

const newMembership: Schema.MembershipsFormData = {
	active: true,
	funds: 0,
	name: "",
	person: { first_name: "", last_name: "", name: "", has_account: false },
	others: [],
}

const luis = createMembershipsPerson({ id: "person-2", first_name: "Luis", name: "Luis Ruiz" })
const eva = createMembershipsPerson({ id: "person-3", first_name: "Eva", name: "Eva Ruiz", has_account: true })

const firstNames = () => screen.getAllByLabelText<HTMLInputElement>(/First Name/)

describe("domains/memberships/Form", () => {
	test("asks for a person when creating a membership", () => {
		render(<MembershipForm to="/memberships" membership={ newMembership } />)

		expect(firstNames()).toHaveLength(1)
		screen.getByLabelText("Membership Name")
		screen.getByRole("button", { name: "Create Membership" })
	})

	test("shows the saved values when editing", async () => {
		render(<MembershipForm to="/memberships/1" method="put" membership={ createMembershipsEdit({ others: [luis] }) } />)

		await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Funds").value).toBe("1250.5"))
		expect(firstNames().map((input) => input.value)).toEqual(["Ana", "Luis"])
		screen.getByRole("button", { name: "Update Membership" })
	})

	test("locks the names of people who have an account, also after a row is removed", async () => {
		const user = userEvent.setup()
		render(<MembershipForm to="/memberships/1" method="put" membership={ createMembershipsEdit({ others: [luis, eva] }) } />)
		await waitFor(() => expect(firstNames().map((input) => input.readOnly)).toEqual([false, false, true]))

		await user.click(screen.getByRole("button", { name: "Remove item 1" }))

		await waitFor(() => expect(firstNames().map((input) => input.value)).toEqual(["Ana", "Eva"]))
		expect(firstNames().map((input) => input.readOnly)).toEqual([false, true])
	})
})
