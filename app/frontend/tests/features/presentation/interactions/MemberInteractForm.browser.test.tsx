import { luminance } from "@mantine/core"
import { cleanup } from "@testing-library/react"
import { afterEach, describe, expect, test, vi } from "vitest"
import { page } from "vitest/browser"

import { MemberInteractForm } from "@/features/presentation"
import {
	createAllocationMemberUi,
	createCirclePersisted,
	createFinalistVoteMemberUi,
	createPledgesMemberUi,
	createPresentationOrgPersisted,
	createPresentationPresentation,
} from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

import "@/lib/i18n"

vi.mock("@/lib/hooks/useActionCable", () => ({
	useActionCable: () => ({ perform: vi.fn(), send: vi.fn() }),
}))

const COLOR_SCHEME_KEY = "mantine-color-scheme-value"
const LONG_NAME = "Neighborhood Association for Intergenerational Community Gardening-and-Stewardship"

const orgVoteMemberUi = {
	content: [
		{
			type: "InteractionOrgReference",
			props: { id: "interaction-preferred-org", fieldKey: "preferred_org", label: "Which organization?" },
		},
	],
	root: { props: { title: "Organization vote" } },
}

const screens = [
	{ name: "allocation", memberUi: createAllocationMemberUi(), title: "Allocation" },
	{ name: "finalist vote", memberUi: createFinalistVoteMemberUi(), title: "Finalist vote" },
	{ name: "pledges", memberUi: createPledgesMemberUi(), title: "Pledges" },
	{ name: "organization vote", memberUi: orgVoteMemberUi, title: "Organization vote" },
]

const looks = [
	{ mode: "dark", color: "", scheme: "dark" },
	{ mode: "light", color: "", scheme: "light" },
	{ mode: "dark", color: "#ffffff", scheme: "light" },
	{ mode: "light", color: "#1a1b4b", scheme: "dark" },
	{ mode: "dark", color: "#868e96", scheme: "light" },
]

const cases = screens.flatMap((screen) => looks.map((look) => ({ ...screen, ...look })))

function renderScreen(memberUi: Record<string, unknown>, title: string, color: string) {
	return render(
		<MemberInteractForm
			circleSlug="circle-1"
			presentationSlug="presentation-1"
			submissionId="submission-1"
			circle={ createCirclePersisted() }
			presentation={ createPresentationPresentation() }
			availableFunds={ { amount: 100, cents: 10_000, currency_iso: "USD" } }
			availableVotes={ 10 }
			activeInteraction={ {
				id: "interaction-1",
				name: title,
				slug: "interaction-1",
				accepting_responses: true,
				interaction_ui_template: { id: "ui-1", slug: "ui", name: title },
				config: { fields: [], outputs: [] },
				context: { presentation_orgs: [createPresentationOrgPersisted({ name: LONG_NAME })] },
				member_ui: { ...memberUi, root: { props: { title, background: { color } } } },
			} }
		/>,
	)
}

function backgroundBehind(element: Element): string {
	const color = getComputedStyle(element).backgroundColor
	if(color !== "rgba(0, 0, 0, 0)") return color

	return element.parentElement === null ? "rgb(255, 255, 255)" : backgroundBehind(element.parentElement)
}

function contrast(color: string, otherColor: string): number {
	const [darker, lighter] = [luminance(color), luminance(otherColor)].sort((a, b) => a - b)

	return (lighter + 0.05) / (darker + 0.05)
}

function textContrast(element: Element): number {
	return contrast(getComputedStyle(element).color, backgroundBehind(element))
}

/** Every element with its own text, except a disabled button. */
function textElements(container: Element): Element[] {
	return [...container.querySelectorAll("*")].filter((element) => (
		element.closest("button:disabled, style") === null
		&& [...element.childNodes].some((node) => (
			node.nodeType === Node.TEXT_NODE && node.textContent?.trim() !== ""
		))
	))
}

describe("MemberInteractForm is readable on a phone", () => {
	afterEach(() => {
		cleanup()
		localStorage.removeItem(COLOR_SCHEME_KEY)
	})

	test.each(cases)(
		"$name, $mode mode, color '$color'",
		async ({ memberUi, title, mode, color, scheme }) => {
			await page.viewport(360, 740)
			localStorage.setItem(COLOR_SCHEME_KEY, mode)
			const { container } = renderScreen(memberUi, title, color)

			await expect.element(page.getByRole("heading", { name: title })).toBeVisible()
			await vi.waitFor(() => {
				expect(document.documentElement.getAttribute("data-mantine-color-scheme")).toBe(scheme)
			})

			const texts = textElements(container)
			expect(texts.length).toBeGreaterThan(1)
			const unreadable = texts
				.map((element) => ({ text: element.textContent, contrast: textContrast(element) }))
				.filter((result) => result.contrast < 4.5)
			expect(unreadable).toEqual([])

			for(const slider of container.querySelectorAll(".mantine-Slider-root")) {
				const thumb = slider.querySelector(".mantine-Slider-thumb")
				if(thumb === null) throw new Error("The slider has no handle")
				expect(contrast(getComputedStyle(thumb).backgroundColor, backgroundBehind(slider))).toBeGreaterThan(3)
			}

			const smallInputs = [...container.querySelectorAll(".mantine-Input-input")]
				.filter((input) => Number.parseFloat(getComputedStyle(input).fontSize) < 16)
			expect(smallInputs).toEqual([])

			expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360)
			expect(localStorage.getItem(COLOR_SCHEME_KEY)).toBe(mode)
		},
	)
})
