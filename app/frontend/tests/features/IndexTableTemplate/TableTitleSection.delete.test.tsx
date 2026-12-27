import { router } from "@inertiajs/react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useEffect } from "react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { useTableContext } from "@/components/Table"
import { TableProvider } from "@/components/Table/Provider/TableProvider"
import { IndexTableTitleSection } from "@/features/IndexTableTemplate/TableTitleSection"
import { render } from "@/tests/helpers/utils"

function SelectRecords() {
	const { setSelectedRecordIds } = useTableContext()
	useEffect(() => setSelectedRecordIds(["1", "2"]), [setSelectedRecordIds])
	return null
}

describe("features/IndexTableTemplate bulk delete", () => {
	beforeEach(() => {
		vi.mocked(router.visit).mockClear()
	})

	test("deletes the selected records only after confirming", async () => {
		const user = userEvent.setup()
		render(
			<TableProvider selectable>
				<SelectRecords />
				<IndexTableTitleSection contextMenu={ { options: [], deleteRoute: "/things" } }>Things</IndexTableTitleSection>
			</TableProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Actions" }))
		await user.click(await screen.findByRole("menuitem", { name: "Delete" }))
		expect(await screen.findByText("Delete 2 selected items?")).toBeInTheDocument()
		expect(router.visit).not.toHaveBeenCalled()

		await user.click(screen.getByRole("button", { name: "Delete" }))
		expect(router.visit).toHaveBeenCalledWith("/things", { method: "delete", data: { ids: ["1", "2"] } })
	})
})
