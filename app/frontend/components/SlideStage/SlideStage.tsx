import clsx from "clsx"
import { type ReactNode, useLayoutEffect, useRef, useState } from "react"

import { Box } from "@/components"

import * as classes from "./SlideStage.css"
import { slideScaleToFit } from "./stageGeometry"

interface SlideStageProps {
	children: ReactNode
	className?: string
}

/** Shows a slide exactly as the room sees it, scaled to fit the space available. */
export function SlideStage({ children, className }: SlideStageProps) {
	const frameRef = useRef<HTMLDivElement>(null)
	const [scale, setScale] = useState(1)

	useLayoutEffect(() => {
		const frame = frameRef.current
		if(!frame) return

		const fitToFrame = () => {
			const nextScale = slideScaleToFit(frame.clientWidth, frame.clientHeight)
			if(nextScale > 0) setScale(nextScale)
		}

		fitToFrame()
		const observer = new ResizeObserver(fitToFrame)
		observer.observe(frame)

		return () => observer.disconnect()
	}, [])

	return (
		<Box
			ref={ frameRef }
			className={ clsx(classes.frame, className) }
			__vars={ {
				"--slide-scale": String(scale),
				"--slide-scale-inverse": String(1 / scale),
			} }
		>
			<div className={ clsx(classes.stage) }>
				{ children }
			</div>
		</Box>
	)
}
