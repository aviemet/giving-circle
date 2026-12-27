import { arrayMove } from "@dnd-kit/helpers"
import { router } from "@inertiajs/react"
import { modals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { CardContainer } from "@/features/Cards"
import { useInit } from "@/lib/hooks"
import { useDeleteDeckSlide, useDuplicateDeckSlide, useUpdateDeckSlide, type SlideDeck } from "@/queries"

import { DeckSlide } from "./DeckSlide"
import { RenameSlideForm } from "./RenameSlideForm"
import { SortableSlides } from "./SortableSlides"
import { updateDeckSlides } from "./updateDeckSlides"
import { useDeckErrorNotification } from "./useDeckErrorNotification"
import { useReorderSlides } from "./useReorderSlides"

interface DeckBuilderProps {
	deck: SlideDeck
	slides: Schema.SlidesDeck[]
	emptyText: string
}

export function DeckBuilder({ deck, slides, emptyText }: DeckBuilderProps) {
	const { t } = useTranslation()
	const notifyError = useDeckErrorNotification()
	const reorderSlides = useReorderSlides(deck, slides)

	const updateMutation = useUpdateDeckSlide({
		params: deck,
		onSuccess: (updated) => {
			updateDeckSlides((current) => current.map((slide) => slide.id === updated.id ? updated : slide))
		},
		onError: notifyError,
	})
	const duplicateMutation = useDuplicateDeckSlide({
		params: deck,
		onSuccess: (response) => updateDeckSlides(() => response.slides),
		onError: notifyError,
	})
	const deleteMutation = useDeleteDeckSlide({
		params: deck,
		onSuccess: (response) => updateDeckSlides(() => response.slides),
		onError: notifyError,
	})

	// The browser's Back button restores this page as it was before the editor changed the deck.
	useInit(() => {
		router.reload({ only: ["slides"] })
	})

	if(slides.length === 0) return <Text c="dimmed">{ emptyText }</Text>

	const handleRename = (slide: Schema.SlidesDeck) => {
		modals.open({
			title: t("slides.deck.rename"),
			children: (
				<RenameSlideForm
					initialTitle={ slide.title ?? "" }
					onSubmit={ (title) => {
						modals.closeAll()
						updateMutation.mutate({ slideSlug: slide.slug, title })
					} }
				/>
			),
		})
	}

	const handleDelete = (slide: Schema.SlidesDeck, slideTitle: string) => {
		modals.openConfirmModal({
			title: t("slides.deck.delete_title", { title: slideTitle }),
			children: <Text>{ t("slides.deck.delete_body") }</Text>,
			labels: { confirm: t("slides.deck.delete"), cancel: t("slides.deck.cancel") },
			confirmProps: { color: "red" },
			onConfirm: () => deleteMutation.mutate({ slideSlug: slide.slug }),
		})
	}

	const moveHandler = (from: number, to: number) => {
		if(to < 0 || to >= slides.length) return undefined

		return () => reorderSlides(arrayMove(slides, from, to))
	}

	return (
		<SortableSlides slides={ slides } onReorder={ reorderSlides }>
			<CardContainer>
				{ slides.map((slide, index) => {
					const slideTitle = slide.title ?? t("slides.deck.untitled")

					return (
						<DeckSlide
							key={ slide.id }
							slide={ slide }
							index={ index }
							slideTitle={ slideTitle }
							editHref={ deck.editPath(slide.slug) }
							onRename={ () => handleRename(slide) }
							onDuplicate={ () => duplicateMutation.mutate({ slideSlug: slide.slug }) }
							onDelete={ () => handleDelete(slide, slideTitle) }
							onMoveEarlier={ moveHandler(index, index - 1) }
							onMoveLater={ moveHandler(index, index + 1) }
						/>
					)
				}) }
			</CardContainer>
		</SortableSlides>
	)
}
