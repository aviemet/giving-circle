import { screen } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"

import { TableProvider } from "@/components/Table/Provider/TableProvider"
import { OrgTable } from "@/domains/orgs/Table"
import { createOrgsIndex, createPagination } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("domains/orgs/Table", () => {
	test("mounts with records", () => {
		render(
			<OrgTable
				records={ [createOrgsIndex()] }
				pagination={ createPagination({ count: 1 }) }
				model="orgs"
			/>,
		)
		expect(document.body).toBeTruthy()
	})

	test("formats the description instead of showing its HTML", () => {
		render(
			<TableProvider>
				<OrgTable
					records={ [createOrgsIndex({ description: "<p>Serves <strong>meals</strong></p>" })] }
					pagination={ createPagination({ count: 1 }) }
					model="orgs"
				/>
			</TableProvider>,
		)

		expect(screen.getByText("meals").tagName).toBe("STRONG")
		expect(screen.queryByText(/<p>/)).not.toBeInTheDocument()
	})
})
