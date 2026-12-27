import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { ActionIcon } from "@/components"
import { NewIcon } from "@/components/Icons"
import { type SlideDeck } from "@/queries"

import * as classes from "./SlideDeck.css"
import { SlideStripItem } from "./SlideStripItem"
import { SortableSlides } from "./SortableSlides"
import { useAddSlide } from "./useAddSlide"
import { useReorderSlides } from "./useReorderSlides"

interface SlideStripProps {
	deck: SlideDeck
	slides: Schema.SlidesDeck[]
	currentSlideId: string
}

export function SlideStrip({ deck, slides, currentSlideId }: SlideStripProps) {
	const { t } = useTranslation()
	const reorderSlides = useReorderSlides(deck, slides)
	const { addSlide, isAdding } = useAddSlide(deck, slides.length)

	return (
		<nav aria-label={ t("slides.deck.strip_label") } className={ clsx(classes.strip) }>
			<SortableSlides slides={ slides } onReorder={ reorderSlides }>
				{ slides.map((slide, index) => (
					<SlideStripItem
						key={ slide.id }
						slide={ slide }
						index={ index }
						href={ deck.editPath(slide.slug) }
						isCurrent={ slide.id === currentSlideId }
					/>
				)) }
			</SortableSlides>
			<ActionIcon variant="default" size="lg" aria-label={ t("slides.deck.add") } loading={ isAdding } onClick={ addSlide }>
				<NewIcon />
			</ActionIcon>
		</nav>
	)
}
