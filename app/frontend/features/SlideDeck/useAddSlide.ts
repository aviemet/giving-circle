import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { useCreateDeckSlide, type SlideDeck } from "@/queries"

import { updateDeckSlides } from "./updateDeckSlides"
import { useDeckErrorNotification } from "./useDeckErrorNotification"

/** Adds a slide to the end of the deck and opens it in the editor. */
export function useAddSlide(deck: SlideDeck, slideCount: number) {
	const { t } = useTranslation()
	const notifyError = useDeckErrorNotification()

	const createMutation = useCreateDeckSlide({
		params: deck,
		onSuccess: (slide) => {
			updateDeckSlides((slides) => [...slides, slide])
			router.visit(deck.editPath(slide.slug))
		},
		onError: notifyError,
	})

	const addSlide = () => {
		createMutation.mutate({ title: t("slides.deck.new_title", { number: slideCount + 1 }) })
	}

	return { addSlide, isAdding: createMutation.isPending }
}
