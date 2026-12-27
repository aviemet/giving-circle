import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"

import {
	backgroundField,
	defaultBackgroundValue,
	type BackgroundValue,
} from "@/components/VisualEditor/fields/backgroundImage"
import { render } from "@/tests/helpers/utils"

function BackgroundFieldHarness() {
	const [value, setValue] = useState<BackgroundValue | undefined>(defaultBackgroundValue("#1a1b4b"))
	const field = backgroundField()
	if(field.type !== "custom") throw new Error("Expected a custom field")

	return field.render({ field, name: "background", id: "background", value, onChange: setValue })
}

describe("components/VisualEditor/fields/backgroundImage/field", () => {
	test("a chosen color can be removed", async () => {
		render(<BackgroundFieldHarness />)
		expect(screen.getByDisplayValue("#1a1b4b")).toBeInTheDocument()

		await userEvent.setup().click(screen.getByRole("button", { name: "Remove color" }))

		expect(screen.getByPlaceholderText("Not set")).toHaveValue("")
		expect(screen.queryByRole("button", { name: "Remove color" })).not.toBeInTheDocument()
	})
})
