import { move } from "@dnd-kit/helpers"
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react"
import { type ReactNode } from "react"

interface SortableSlidesProps {
	slides: Schema.SlidesDeck[]
	onReorder: (slides: Schema.SlidesDeck[]) => void
	children: ReactNode
}

export function SortableSlides({ slides, onReorder, children }: SortableSlidesProps) {
	const handleDragEnd = (event: DragEndEvent) => {
		if(event.canceled) return

		onReorder(move(slides, event))
	}

	return (
		<DragDropProvider onDragEnd={ handleDragEnd }>
			{ children }
		</DragDropProvider>
	)
}
