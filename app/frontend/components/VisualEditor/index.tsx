import "@puckeditor/core/puck.css"

import { type Config } from "@puckeditor/core"
import { type ReactNode, useState } from "react"

import { type PresentationDataPresentation } from "@/features/presentation/PresentationDataProvider"

import { EditorSave } from "./lib/EditorSave"
import {
	applySlideTitleToData,
	editorStorageKey,
	resolveInitialEditorData,
	type PuckSlideData,
} from "./lib/EditorSave/editorPersistence"
import { VisualEditorWorkspace } from "./VisualEditorWorkspace"

export type { PuckSlideData } from "./lib/EditorSave/editorPersistence"
export { slideSaveExtras, type SlideSaveExtras } from "./lib/captureSlideSnapshot"

export interface VisualEditorProps {
	initialData?: PuckSlideData
	slideTitle?: string
	presentation?: PresentationDataPresentation
	onSave?: (data: PuckSlideData) => void | Promise<void>
	slideKey: string
	returnTo?: string
	puckConfig?: Config
	slideStrip?: ReactNode
}

export function VisualEditor({
	initialData = {},
	slideTitle = "",
	presentation,
	onSave,
	slideKey,
	returnTo,
	puckConfig,
	slideStrip,
}: VisualEditorProps) {
	const storageKey = editorStorageKey(slideKey)

	// Resolved once per mount. Resolving again on a later render would compare the
	// draft with outdated page props and could throw it away.
	const [{ serverSavedData, initialLoad }] = useState(() => {
		const savedData = applySlideTitleToData(initialData, slideTitle)

		return {
			serverSavedData: savedData,
			initialLoad: resolveInitialEditorData({ savedData, storageKey, slideKey }),
		}
	})

	return (
		<EditorSave
			onSave={ onSave }
			slideKey={ slideKey }
			storageKey={ storageKey }
			returnTo={ returnTo }
			initialLoad={ initialLoad }
			serverSavedData={ serverSavedData }
		>
			<VisualEditorWorkspace
				presentation={ presentation }
				puckConfig={ puckConfig }
				slideStrip={ slideStrip }
			/>
		</EditorSave>
	)
}
