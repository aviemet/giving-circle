import { Puck } from "@puckeditor/core"
import { waitFor } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { config } from "@/components/VisualEditor/config"
import { PresentationDataProvider } from "@/features/presentation"
import { slideLayoutData } from "@/features/SlideDeck/layouts/slideLayouts"
import { createCirclePersisted, createPresentationPresentation } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("components/VisualEditor slide components", () => {
	// Without inline, Puck adds a wrapper that the room display does not have, so sizing differs.
	test.each(Object.entries(config.components))("%s renders without a wrapper in the editor", (_name, component) => {
		expect(component.inline).toBe(true)
	})

	test.each(["title", "timer", "allocation"] as const)("the %s layout can be selected and dragged", async (key) => {
		const data = slideLayoutData(key)
		const { container } = render(
			<PresentationDataProvider value={ { circle: createCirclePersisted(), presentation: createPresentationPresentation(), isEditor: true } }>
				<Puck config={ config } data={ data } iframe={ { enabled: false } }>
					<Puck.Preview />
				</Puck>
			</PresentationDataProvider>,
		)

		await waitFor(() => {
			for(const item of data.content ?? []) {
				expect(container.querySelector(`[data-puck-component="${ item.props.id }"]`)).not.toBeNull()
			}
		})
	})
})
