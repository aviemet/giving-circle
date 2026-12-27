import clsx from "clsx"
import { useEffect, useRef, type ReactNode } from "react"

import { SlideStage } from "@/components/SlideStage"

import * as classes from "../../styles/Puck.css"
import { isSlideRootClickTarget } from "../SlideRoot"
import { useEditorPuck } from "../useEditorPuck"

interface PreviewWithPageSelectionProps {
	children: ReactNode
	onSlideStage: boolean
}

export function PreviewWithPageSelection({ children, onSlideStage }: PreviewWithPageSelectionProps) {
	const dispatch = useEditorPuck((state) => state.dispatch)
	const previewRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const preview = previewRef.current
		if(!preview) return

		const handleClick = (event: Event) => {
			if(!isSlideRootClickTarget(event.target)) return

			dispatch({ type: "setUi", ui: { itemSelector: null } })
		}

		preview.addEventListener("click", handleClick, true)

		return () => {
			preview.removeEventListener("click", handleClick, true)
		}
	}, [dispatch])

	return (
		<div
			ref={ previewRef }
			className={ clsx(classes.puckPreviewContainer) }
			data-slide-snapshot-host=""
		>
			{ onSlideStage ? <SlideStage className={ clsx(classes.editorStage) }>{ children }</SlideStage> : children }
		</div>
	)
}
