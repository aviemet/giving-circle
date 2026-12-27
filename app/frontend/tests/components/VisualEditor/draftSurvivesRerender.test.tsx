import { describe, expect, test } from "vitest"

import { VisualEditor } from "@/components/VisualEditor"
import { editorStorageKey, readEditorDraft, writeEditorDraft } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { createSlideData } from "@/tests/helpers/fixtures"
import { render } from "@/tests/helpers/utils"

describe("components/VisualEditor", () => {
	test("keeps an unsaved draft when the page re-renders", () => {
		const storageKey = editorStorageKey("slide-1")
		const { rerender } = render(<VisualEditor slideKey="slide-1" initialData={ createSlideData() } />)

		writeEditorDraft(storageKey, createSlideData(), "saved-after-page-load")
		rerender(<VisualEditor slideKey="slide-1" initialData={ createSlideData() } />)

		expect(readEditorDraft(storageKey)).not.toBeNull()
	})
})
