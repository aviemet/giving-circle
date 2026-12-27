import { useSortable } from "@dnd-kit/react/sortable"
import clsx from "clsx"

import { SlideCard } from "@/features/Cards"

import { DeckSlideMenu, type DeckSlideMenuProps } from "./DeckSlideMenu"
import * as classes from "./SlideDeck.css"
import { SlideDragHandle } from "./SlideDragHandle"

interface DeckSlideProps extends DeckSlideMenuProps {
	slide: Schema.SlidesDeck
	index: number
}

export function DeckSlide({ slide, index, ...menuProps }: DeckSlideProps) {
	const { ref, handleRef, isDragSource } = useSortable({ id: slide.id, index })

	return (
		<div ref={ ref } className={ clsx({ [classes.dragging]: isDragSource }) }>
			<SlideCard
				title={ menuProps.slideTitle }
				thumbnailUrl={ slide.thumbnail_url }
				editHref={ menuProps.editHref }
				handle={ <SlideDragHandle ref={ handleRef } slideTitle={ menuProps.slideTitle } /> }
				menu={ <DeckSlideMenu { ...menuProps } /> }
			/>
		</div>
	)
}
