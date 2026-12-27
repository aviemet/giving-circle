import { router } from "@inertiajs/core"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { MembershipForm } from "@/domains/memberships/Form"
import { createMembershipsEdit, createMembershipsPerson } from "@/tests/helpers/fixtures"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { render } from "@/tests/helpers/utils"

// Uses the real Inertia form, so these tests see exactly what is sent to the server.
vi.mock("@inertiajs/react", async (importOriginal) => ({
	...await importOriginal<typeof import("@inertiajs/react")>(),
	usePage: () => ({ props: inertiaPageProps }),
}))

const luis = createMembershipsPerson({ id: "person-2", first_name: "Luis", name: "Luis Ruiz" })

const firstNames = () => screen.getAllByLabelText<HTMLInputElement>(/First Name/)
const expectSubmitted = (membership: Record<string, unknown>) => waitFor(() => {
	expect(router.visit).toHaveBeenCalledWith(
		"/memberships/1",
		expect.objectContaining({ data: { membership: expect.objectContaining(membership) } }),
	)
})

describe("domains/memberships/Form submission", () => {
	beforeEach(() => {
		vi.spyOn(router, "visit").mockImplementation(() => undefined)
	})
	afterEach(() => {
		vi.restoreAllMocks()
	})

	test("submits an inactive membership and the removal of its last additional person", async () => {
		const user = userEvent.setup()
		render(<MembershipForm to="/memberships/1" method="put" membership={ createMembershipsEdit({ others: [luis] }) } />)
		await waitFor(() => expect(firstNames()[1].value).toBe("Luis"))

		await user.click(screen.getByRole("switch", { name: "Active" }))
		await user.click(screen.getByRole("button", { name: "Remove item 1" }))
		await user.click(screen.getByRole("button", { name: "Update Membership" }))

		await expectSubmitted({ active: "false", funds: "1250.5", others: [] })
	})

	test("submits a person added to the membership", async () => {
		const user = userEvent.setup()
		render(<MembershipForm to="/memberships/1" method="put" membership={ createMembershipsEdit({ others: [luis] }) } />)
		await waitFor(() => expect(firstNames()[1].value).toBe("Luis"))

		await user.click(screen.getByRole("button", { name: "Add item" }))
		await user.type(firstNames()[2], "Eva")
		await user.type(screen.getAllByLabelText(/Last Name/)[2], "Ruiz")
		await user.click(screen.getByRole("button", { name: "Update Membership" }))

		await expectSubmitted({
			others: [
				{ id: "person-2", first_name: "Luis", last_name: "Ruiz" },
				{ id: "", first_name: "Eva", last_name: "Ruiz" },
			],
		})
	})
})
