import { screen } from "@testing-library/react"
import React from "react"
import { describe, test } from "vitest"

import ShowMembership from "@/pages/Memberships/Show"
import { createCirclePersisted, createMembershipPersisted, createMembershipsPerson } from "@/tests/helpers/fixtures"
import { registerActiveCircleLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/Memberships/Show/index", () => {
	registerActiveCircleLifecycle()

	test("renders membership show", () => {
		const persisted = createMembershipPersisted()
		const membership: Schema.MembershipsShow = {
			id: persisted.id,
			active: persisted.active,
			circle: createCirclePersisted(),
			funds: { amount: 1250.5, cents: 125_050, currency_iso: "USD" },
			members: [createMembershipsPerson(), createMembershipsPerson({ id: "person-2", name: "Luis Ruiz" })],
			pending_invitations: [],
			name: persisted.name,
			slug: persisted.slug,
			number: persisted.number,
		}

		render(<ShowMembership membership={ membership } />)

		screen.getByRole("link", { name: persisted.name })
		screen.getByText("$1,250.50")
		screen.getByText("Ana Ruiz")
		screen.getByText("Luis Ruiz")
	})
})
