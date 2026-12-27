import { router } from "@inertiajs/react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test } from "vitest"

import { Routes } from "@/lib"
import AdminsIndex from "@/pages/Settings/Admins/Index"
import { render } from "@/tests/helpers/utils"

const ana: Schema.CirclesAdmin = { id: "user-1", name: "Ana Ruiz", email: "ana@example.com" }
const luis: Schema.CirclesAdmin = { id: "user-2", name: "Luis Ruiz", email: "luis@example.com" }

describe("pages/Settings/Admins/Index/index", () => {
	test("makes a member an admin", async () => {
		const user = userEvent.setup()
		render(<AdminsIndex admins={ [ana] } candidates={ [luis] } />)

		screen.getByText("Ana Ruiz (ana@example.com)")
		expect(screen.getByRole("button", { name: "Make Admin" })).toBeDisabled()

		await user.click(screen.getByRole("combobox", { name: "Member" }))
		await user.click(await screen.findByRole("option", { name: "Luis Ruiz (luis@example.com)", hidden: true }))
		await user.click(screen.getByRole("button", { name: "Make Admin" }))

		expect(router.post).toHaveBeenCalledWith(Routes.settingsAdmins("circle-1"), { user_id: "user-2" }, expect.anything())
	})

	test("asks before removing an admin", async () => {
		const user = userEvent.setup()
		render(<AdminsIndex admins={ [ana, luis] } candidates={ [] } />)

		screen.getByText(/already an admin/)
		await user.click(screen.getByRole("button", { name: "Remove Luis Ruiz as an admin?" }))
		expect(router.delete).not.toHaveBeenCalled()

		await user.click(await screen.findByRole("button", { name: "Remove Admin" }))
		expect(router.delete).toHaveBeenCalledWith(Routes.settingsAdmin("circle-1", "user-2"))
	})
})
