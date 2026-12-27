import { router } from "@inertiajs/react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { AppHeader } from "@/layouts/AppLayout/AppHeader"
import ShowTemplate from "@/pages/Templates/Show"
import {
	createCircleInertiaShare,
	createInteractionConfigTemplatePersisted,
	createSlidesDeck,
	createTemplatePersisted,
} from "@/tests/helpers/fixtures"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { render } from "@/tests/helpers/utils"

function renderTemplate() {
	render(
		<>
			<ShowTemplate
				template={ createTemplatePersisted() }
				slides={ [createSlidesDeck({ title: "Intro", slug: "intro" })] }
				themes={ [] }
				finalist_count={ 4 }
				interaction_config_template_ids={ ["vote"] }
				message_template_ids={ [] }
				interaction_config_templates={ [
					createInteractionConfigTemplatePersisted({ id: "vote", name: "Vote" }),
					createInteractionConfigTemplatePersisted({ id: "pledge", name: "Pledge" }),
				] }
				message_templates={ [] }
			/>
			<AppHeader />
		</>,
	)
}

describe("pages/Templates/Show/index", () => {
	beforeEach(() => {
		inertiaPageProps.active_circle = createCircleInertiaShare()
		vi.mocked(router.patch).mockClear()
	})

	test("renders the slides and a way to create a presentation", () => {
		renderTemplate()

		screen.getByRole("link", { name: "Intro" })
		screen.getByRole("button", { name: "Add slide" })
		screen.getByRole("button", { name: "Create presentation" })
	})

	test("saves the interactions in the order they were chosen", async () => {
		const user = userEvent.setup()
		renderTemplate()

		await user.click(screen.getByRole("combobox", { name: "Interactions" }))
		await user.click(await screen.findByRole("option", { name: "Pledge", hidden: true }))
		await user.click(screen.getByRole("button", { name: "Save event setup" }))

		expect(router.patch).toHaveBeenCalledWith(
			expect.stringContaining("/templates/"),
			{
				template: {
					settings: { finalist_count: 4 },
					interaction_config_template_ids: ["vote", "pledge"],
					message_template_ids: [],
				},
			},
			expect.anything(),
		)
	})
})
