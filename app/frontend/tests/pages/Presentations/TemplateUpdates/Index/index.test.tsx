import { router } from "@inertiajs/react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import TemplateUpdatesIndex from "@/pages/Presentations/TemplateUpdates/Index"
import { createPresentationPresentation } from "@/tests/helpers/fixtures"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

const updates: Schema.PresentationsTemplateUpdate[] = [
	{ id: "untouched", title: "Welcome", added: false, edited: false },
	{ id: "edited", title: "Rules", added: false, edited: true },
	{ id: "added", title: "Thanks", added: true, edited: false },
]

describe("pages/Presentations/TemplateUpdates/Index", () => {
	registerActiveCircleAndThemeLifecycle()

	beforeEach(() => {
		vi.mocked(router.post).mockClear()
		inertiaPageProps.active_presentation = createPresentationPresentation()
	})

	test("preselects everything except slides the user also edited", async () => {
		render(<TemplateUpdatesIndex template_updates={ updates } template_version={ 7 } />)

		expect(screen.getByRole("checkbox", { name: "Update Welcome" })).toBeChecked()
		expect(screen.getByRole("checkbox", { name: "Update Rules" })).not.toBeChecked()

		await userEvent.setup().click(screen.getByRole("button", { name: "Update 2 slides" }))

		expect(router.post).toHaveBeenCalledWith(
			expect.any(String),
			{ source_slide_ids: ["untouched", "added"], template_version: 7 },
			expect.anything(),
		)
	})

	test("can keep every slide as it is", async () => {
		render(<TemplateUpdatesIndex template_updates={ updates } template_version={ 7 } />)

		await userEvent.setup().click(screen.getByRole("button", { name: "Keep my slides" }))

		expect(router.post).toHaveBeenCalledWith(
			expect.any(String),
			{ source_slide_ids: [], template_version: 7 },
			expect.anything(),
		)
	})
})
