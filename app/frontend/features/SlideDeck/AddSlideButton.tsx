import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { NewIcon } from "@/components/Icons"
import { type SlideDeck } from "@/queries"

import { useAddSlide } from "./useAddSlide"

interface AddSlideButtonProps {
	deck: SlideDeck
	slideCount: number
}

export function AddSlideButton({ deck, slideCount }: AddSlideButtonProps) {
	const { t } = useTranslation()
	const { addSlide, isAdding } = useAddSlide(deck, slideCount)

	return (
		<Button onClick={ addSlide } loading={ isAdding } leftSection={ <NewIcon /> }>
			{ t("slides.deck.add") }
		</Button>
	)
}
