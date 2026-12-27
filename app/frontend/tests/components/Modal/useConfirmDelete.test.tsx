import { router } from "@inertiajs/react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { DeleteButton } from "@/components/Button"
import { render } from "@/tests/helpers/utils"

describe("components/Modal/useConfirmDelete", () => {
	beforeEach(() => {
		vi.mocked(router.delete).mockClear()
	})

	test("deletes only after confirming", async () => {
		const user = userEvent.setup()
		render(<DeleteButton href="/things/1" label="Lamp" />)

		await user.click(screen.getByRole("button", { name: /Lamp/ }))
		expect(await screen.findByText("This cannot be undone.")).toBeInTheDocument()
		expect(router.delete).not.toHaveBeenCalled()

		await user.click(screen.getByRole("button", { name: "Delete" }))
		await waitFor(() => expect(router.delete).toHaveBeenCalledWith("/things/1"))
	})

	test("does nothing when cancelled", async () => {
		const user = userEvent.setup()
		render(<DeleteButton href="/things/1" label="Lamp" />)

		await user.click(screen.getByRole("button", { name: /Lamp/ }))
		await user.click(await screen.findByRole("button", { name: "Cancel" }))

		expect(router.delete).not.toHaveBeenCalled()
	})
})
