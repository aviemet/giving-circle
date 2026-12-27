import { useReorderDeckSlides, type SlideDeck } from "@/queries"

import { updateDeckSlides } from "./updateDeckSlides"
import { useDeckErrorNotification } from "./useDeckErrorNotification"

/** Shows the new order immediately and puts the old one back if it cannot be saved. */
export function useReorderSlides(deck: SlideDeck, slides: Schema.SlidesDeck[]) {
	const notifyError = useDeckErrorNotification()
	const reorderMutation = useReorderDeckSlides({ params: deck })

	return (reordered: Schema.SlidesDeck[]) => {
		const isUnchanged = reordered.every((slide, index) => slide.id === slides[index]?.id)
		if(isUnchanged) return

		updateDeckSlides(() => reordered)
		reorderMutation.mutate({ slideIds: reordered.map((slide) => slide.id) }, {
			onError: () => {
				updateDeckSlides(() => slides)
				notifyError()
			},
		})
	}
}
