import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { flexField, type FlexProps } from "@/components/VisualEditor/fields"
import { render } from "@/tests/helpers/utils"

function FlexField({ value, onChange }: { value: FlexProps, onChange: (value: FlexProps) => void }) {
	const field = flexField()
	if(field.type !== "custom") throw new Error("Expected a custom field")

	return field.render({ field, name: "flex", id: "flex", value, onChange })
}

describe("components/VisualEditor/fields/flexField", () => {
	test("follows the slide when a change is undone", () => {
		const { rerender } = render(<FlexField value={ { display: "flex", flexWrap: "wrap" } } onChange={ vi.fn() } />)
		expect(screen.getByRole("button", { name: "Wrap", hidden: true })).toHaveAttribute("aria-pressed", "true")

		rerender(<FlexField value={ { display: "flex", flexWrap: "nowrap" } } onChange={ vi.fn() } />)

		expect(screen.getByRole("button", { name: "Wrap", hidden: true })).toHaveAttribute("aria-pressed", "false")
	})

	test("keeps rarely used settings in a closed Advanced section", async () => {
		const { container } = render(<FlexField value={ { display: "flex" } } onChange={ vi.fn() } />)
		const advanced = container.querySelector("details")

		expect(advanced).not.toHaveAttribute("open")
		await userEvent.setup().click(screen.getByText("Advanced"))
		expect(advanced).toHaveAttribute("open")
	})

	test("opens Advanced when a setting inside it is in effect", () => {
		const { container } = render(<FlexField value={ { display: "block" } } onChange={ vi.fn() } />)

		expect(container.querySelector("details")).toHaveAttribute("open")
	})
})
