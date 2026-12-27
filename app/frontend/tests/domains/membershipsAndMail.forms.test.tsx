import { screen } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import { IntegrationForm } from "@/domains/settings/integrations/Form"
import { createIntegrationsFormData } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("domains/settings forms", () => {
	test("renders IntegrationForm", () => {
		render(
			<IntegrationForm to="/settings/integrations" integration={ createIntegrationsFormData() } />,
		)
		expect(screen.getAllByRole("button").length).toBeGreaterThan(0)
	})
})
