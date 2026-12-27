import { screen } from "@testing-library/react"
import { describe, test } from "vitest"

import { AppHeader } from "@/layouts/AppLayout/AppHeader"
import PresentationSlidesIndex from "@/pages/Presentations/Slides/Index"
import { createPresentationInertiaShare, createSlidesDeck } from "@/tests/helpers/fixtures"
import { inertiaPageProps } from "@/tests/helpers/mockServer"
import { registerActiveCircleAndThemeLifecycle } from "@/tests/helpers/pageTestLifecycle"
import { render } from "@/tests/helpers/utils"

describe("pages/Presentations/Slides/Index/index", () => {
	registerActiveCircleAndThemeLifecycle()

	test("renders slide deck", () => {
		inertiaPageProps.active_presentation = createPresentationInertiaShare()

		render(
			<>
				<PresentationSlidesIndex template_update_count={ 0 } slides={ [createSlidesDeck({ title: "Intro", slug: "intro" })] } />
				<AppHeader />
			</>,
		)

		screen.getByText("Intro")
		screen.getByRole("link", { name: "Intro" })
		screen.getByRole("button", { name: "Add slide" })
	})
})
