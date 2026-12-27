import { router } from "@inertiajs/react"
import { Loader } from "@mantine/core"
import { modals } from "@mantine/modals"
import { lazy, Suspense } from "react"
import { useTranslation } from "react-i18next"

import { useCreateDeckSlide, type SlideDeck } from "@/queries"

import { updateDeckSlides } from "./updateDeckSlides"
import { useDeckErrorNotification } from "./useDeckErrorNotification"

// The previews need the whole slide editor, so load them only when asked.
const LayoutPicker = lazy(() => import("./layouts/LayoutPicker"))

/** Asks for a layout, adds the slide to the end of the deck, and opens it in the editor. */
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
		modals.open({
			title: t("slides.layouts.choose"),
			size: "xl",
			children: (
				<Suspense fallback={ <Loader /> }>
					<LayoutPicker
						onChoose={ (data) => {
							modals.closeAll()
							createMutation.mutate({ title: t("slides.deck.new_title", { number: slideCount + 1 }), data })
						} }
					/>
				</Suspense>
			),
		})
	}

	return { addSlide, isAdding: createMutation.isPending }
}
