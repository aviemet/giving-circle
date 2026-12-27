import { screen } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"

import { MemberInteractForm } from "@/features/presentation"
import { useLayoutStore } from "@/store"
import {
	createAllocationMemberUi,
	createCirclePersisted,
	createPresentationOrgPersisted,
	createPresentationPresentation,
} from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

vi.mock("@/lib/hooks/useActionCable", () => ({
	useActionCable: () => ({ perform: vi.fn(), send: vi.fn() }),
}))

function renderWithBackground(color: string) {
	return render(
		<MemberInteractForm
			circleSlug="circle-1"
			presentationSlug="presentation-1"
			submissionId="submission-1"
			circle={ createCirclePersisted() }
			presentation={ createPresentationPresentation() }
			availableFunds={ { amount: 100, cents: 10_000, currency_iso: "USD" } }
			availableVotes={ null }
			activeInteraction={ {
				id: "interaction-1",
				name: "Allocation Round",
				slug: "allocation-round",
				accepting_responses: true,
				interaction_ui_template: { id: "ui-1", slug: "allocation", name: "Allocation" },
				config: { fields: [], outputs: [] },
				context: { presentation_orgs: [createPresentationOrgPersisted()] },
				member_ui: {
					...createAllocationMemberUi(),
					root: { props: { title: "Allocation", background: { color } } },
				},
			} }
		/>,
	)
}

function documentScheme() {
	return document.documentElement.getAttribute("data-mantine-color-scheme")
}

describe("features/presentation/interactions/MemberInteractForm color scheme", () => {
	test("switches the whole page to suit the chosen color, and back again on leaving", () => {
		const { rerender } = renderWithBackground("#ffffff")

		expect(documentScheme()).toBe("light")
		expect(localStorage.getItem("mantine-color-scheme-value")).toBeNull()

		rerender(<p>Elsewhere</p>)

		expect(screen.getByText("Elsewhere")).toBeInTheDocument()
		expect(documentScheme()).toBe("dark")
		expect(useLayoutStore.getState().forcedColorScheme).toBeUndefined()
	})

	test("keeps the member's own mode when no color is chosen", () => {
		renderWithBackground("")

		expect(useLayoutStore.getState().forcedColorScheme).toBeUndefined()
		expect(documentScheme()).toBe("dark")
	})
})
