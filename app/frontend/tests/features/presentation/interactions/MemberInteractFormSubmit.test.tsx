import { act, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { type FormProps } from "@/components/Form"
import { MemberInteractForm } from "@/features/presentation"
import {
	createCirclePersisted,
	createPledgesMemberUi,
	createPresentationOrgPersisted,
	createPresentationPresentation,
} from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

const form = vi.hoisted((): { props: Record<string, unknown> } => ({ props: {} }))

vi.mock("@/components/Form", async (importOriginal) => {
	const original = await importOriginal<typeof import("@/components/Form")>()
	return {
		...original,
		Form: (props: FormProps) => {
			form.props = { ...props }
			return <original.Form { ...props } />
		},
	}
})

vi.mock("@/lib/hooks/useActionCable", () => ({
	useActionCable: () => ({ perform: vi.fn(), send: vi.fn() }),
}))

function callFormHandler(name: "onBefore" | "onFinish" | "onSuccess") {
	const handler = form.props[name]
	if(typeof handler !== "function") throw new Error(`The form has no ${name}`)
	return handler()
}

function renderPledgeForm() {
	render(
		<MemberInteractForm
			circleSlug="circle-1"
			presentationSlug="presentation-1"
			submissionId="submission-1"
			circle={ createCirclePersisted() }
			presentation={ createPresentationPresentation() }
			availableFunds={ null }
			availableVotes={ null }
			activeInteraction={ {
				id: "interaction-3",
				name: "Pledges",
				slug: "pledges",
				accepting_responses: true,
				interaction_ui_template: { id: "ui-3", slug: "pledges", name: "Pledges" },
				config: {
					fields: [{ key: "pledges", type: "org_money_map", label: "Pledge to organizations" }],
					outputs: [{ metric: "pledge_totals", source_field: "pledges", reducer: "sum_by_org" }],
				},
				context: { presentation_orgs: [createPresentationOrgPersisted({ id: "org-1", name: "Org One" })] },
				member_ui: createPledgesMemberUi(),
			} }
		/>,
	)
}

describe("features/presentation/interactions/MemberInteractForm submitting", () => {
	test("ignores another press until the first one has finished", () => {
		renderPledgeForm()

		expect(callFormHandler("onBefore")).toBe(true)
		expect(callFormHandler("onBefore")).toBe(false)

		callFormHandler("onFinish")
		expect(callFormHandler("onBefore")).toBe(true)
	})

	test("always sends an answer for a checkbox", async () => {
		renderPledgeForm()
		const sentValue = () => document.querySelector<HTMLInputElement>("input[name$='response_data.anonymous']")?.value

		expect(sentValue()).toBe("false")

		await userEvent.setup().click(screen.getByRole("checkbox", { name: "Anonymous" }))

		expect(sentValue()).toBe("true")
	})

	test("clears the pledge once it is saved", async () => {
		const user = userEvent.setup()
		renderPledgeForm()
		await user.type(screen.getByLabelText("Pledge amount"), "25")
		await user.click(screen.getByRole("button", { name: "Org One" }))
		await user.click(screen.getByRole("checkbox", { name: "Anonymous" }))
		expect(screen.getByRole("button", { name: /finalize vote/i })).toBeEnabled()

		act(() => callFormHandler("onSuccess"))

		expect(screen.getByLabelText("Pledge amount")).toHaveValue("")
		expect(screen.getByRole("button", { name: "Org One" })).toHaveAttribute("aria-pressed", "false")
		expect(screen.getByRole("checkbox", { name: "Anonymous" })).not.toBeChecked()
		expect(screen.getByRole("button", { name: /finalize vote/i })).toBeDisabled()
	})
})
