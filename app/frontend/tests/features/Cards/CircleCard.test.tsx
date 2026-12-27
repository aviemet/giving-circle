import { screen } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import { CircleCard } from "@/features/Cards"
import { createCirclesIndex } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("features/Cards/CircleCard", () => {
	test("shows member count and total given placeholder", () => {
		render(<CircleCard circle={ createCirclesIndex({ memberships_count: 3 }) } />)

		screen.getByText("3 members")
		screen.getByText("Total given: --")
		expect(screen.queryByRole("button")).toBeNull()
	})
})
