import { router } from "@inertiajs/react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { OrgCard } from "@/features/Cards"
import { Routes } from "@/lib"
import { createCirclePersisted } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("features/Cards/OrgCard", () => {
	test("removes the organization from the theme after confirming", async () => {
		const user = userEvent.setup()
		vi.mocked(router.delete).mockClear()
		const org: Schema.ThemesOrgsShow = {
			id: "org-1",
			name: "River Conservancy",
			slug: "river",
			ask: { amount: 100, cents: 10000, currency_iso: "USD" },
			circle: createCirclePersisted(),
		}
		render(<OrgCard org={ org } circleSlug="circle" themeSlug="theme" />)

		await user.click(screen.getByRole("button"))
		await user.click(await screen.findByRole("menuitem", { name: "Remove from theme" }))
		expect(await screen.findByText("Remove River Conservancy from this theme?")).toBeInTheDocument()
		expect(router.delete).not.toHaveBeenCalled()

		await user.click(screen.getByRole("button", { name: "Remove" }))
		expect(router.delete).toHaveBeenCalledWith(Routes.themeOrg("circle", "theme", "river"))
	})
})
