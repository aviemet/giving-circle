import { useState } from "react"

import { Page, Section } from "@/components"
import { VisualEditor, slideSaveExtras } from "@/components/VisualEditor"
import { slidePuckConfig } from "@/components/VisualEditor/config"
import { slideTitleFromData, type PuckSlideData } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { withStarterSlideContent } from "@/components/VisualEditor/lib/slotEditor"
import { SlideStrip, updateDeckSlides } from "@/features/SlideDeck"
import { Routes } from "@/lib"
import { useInit, usePageProps } from "@/lib/hooks"
import { templateDeck, useUpdateDeckSlide } from "@/queries"
import { useLayoutStore } from "@/store"

interface EditSlidesProps {
	template: Schema.TemplatesFormData
	slide: Schema.SlidesEdit
	slides: Schema.SlidesDeck[]
}

// @path: /settings/:circle_slug/templates/:template_slug/slides/:slug/edit
// @route: settingsTemplatesEditSlide
const EditSlides = ({ template, slide, slides }: EditSlidesProps) => {
	const { params } = usePageProps<"settingsTemplatesEditSlide">()
	const toggleSidebarOpen = useLayoutStore((state) => state.toggleSidebarOpen)
	const [slideTitle, setSlideTitle] = useState(slide?.title ?? slide?.slug ?? "")

	const returnTo = Routes.settingsTemplate(params.circle_slug, params.template_slug)

	const deck = templateDeck(params.circle_slug, params.template_slug)
	const updateSlideMutation = useUpdateDeckSlide({ params: deck })

	const handleSave = async (data: PuckSlideData) => {
		const title = slideTitleFromData(data) ?? slideTitle
		const extras = await slideSaveExtras()

		const savedSlide = await updateSlideMutation.mutateAsync({ slideSlug: slide.slug, data, title, thumbnail: extras?.thumbnail })
		setSlideTitle(title)
		updateDeckSlides((current) => current.map((deckSlide) => deckSlide.id === savedSlide.id ? savedSlide : deckSlide))
	}

	const title = `Slide Editor - ${slideTitle}`

	useInit(() => {
		toggleSidebarOpen(false)

		return () => {
			toggleSidebarOpen()
		}
	})

	return (
		<Page title={ title } disablePadding>
			<Section>
				<VisualEditor
					key={ slide.id }
					initialData={ withStarterSlideContent(slide?.data || {}) }
					slideTitle={ slideTitle }
					onSave={ handleSave }
					slideKey={ slide.id }
					returnTo={ returnTo }
					puckConfig={ slidePuckConfig }
					slideStrip={ <SlideStrip deck={ deck } slides={ slides } currentSlideId={ slide.id } /> }
				/>
			</Section>
		</Page>
	)
}

export default EditSlides
