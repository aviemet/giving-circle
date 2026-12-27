import React from "react"
import { describe, expect, test } from "vitest"

import { CircleTable } from "@/domains/circles/Table"
import { createCirclesIndex, createPagination } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("domains/circles/Table", () => {
	test("mounts with records", () => {
		render(
			<CircleTable
				records={ [createCirclesIndex()] }
				pagination={ createPagination({ count: 1 }) }
				model="circles"
			/>,
		)
		expect(document.body).toBeTruthy()
	})
})
