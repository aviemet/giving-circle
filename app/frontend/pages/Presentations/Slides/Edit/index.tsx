import { useState } from "react"

import { Page, Section } from "@/components"
import { VisualEditor, slideSaveExtras } from "@/components/VisualEditor"
import { slidePuckConfig } from "@/components/VisualEditor/config"
import { slideTitleFromData, type PuckSlideData } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { withStarterSlideContent } from "@/components/VisualEditor/lib/slotEditor"
import { SlideStrip, updateDeckSlides } from "@/features/SlideDeck"
import { Routes } from "@/lib"
import { useInit, usePageProps } from "@/lib/hooks"
import { presentationDeck, useUpdateDeckSlide } from "@/queries"
import { useLayoutStore } from "@/store"

interface EditPresentationSlidesProps {
	presentation: Schema.PresentationsFormData
	slide: Schema.SlidesEdit
	slides: Schema.SlidesDeck[]
}

// @path: /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug/edit
// @route: editThemePresentationSlide
const EditPresentationSlides = ({ presentation, slide, slides }: EditPresentationSlidesProps) => {
	const { params, active_circle, active_theme, active_presentation } = usePageProps<"editThemePresentationSlide">()
	const toggleSidebarOpen = useLayoutStore((state) => state.toggleSidebarOpen)
	const [slideTitle, setSlideTitle] = useState(slide?.title ?? slide?.slug ?? "")

	const returnTo = Routes.themePresentationSlides(
		params.circle_slug,
		params.theme_slug,
		params.presentation_slug,
	)

	const deck = presentationDeck(params.circle_slug, params.theme_slug, params.presentation_slug)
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

	if(!active_circle || !active_theme || !active_presentation) return <></>

	return (
		<Page
			title={ title }
			disablePadding
			breadcrumbs={ [
				{ title: "Circles", href: Routes.circles() },
				{ title: active_circle.name, href: Routes.circle(params.circle_slug) },
				{ title: "Themes", href: Routes.circleThemes(params.circle_slug) },
				{ title: active_theme.name, href: Routes.theme(params.circle_slug, params.theme_slug) },
				{ title: "Presentations", href: Routes.themePresentations(params.circle_slug, params.theme_slug) },
				{ title: active_presentation.name, href: Routes.themePresentation(params.circle_slug, params.theme_slug, params.presentation_slug) },
				{ title: "Slides", href: returnTo },
				{ title: slideTitle || "Edit", href: window.location.href },
			] }
		>
			<Section>
				<VisualEditor
					key={ slide.id }
					initialData={ withStarterSlideContent(slide?.data || {}) }
					slideTitle={ slideTitle }
					presentation={ active_presentation }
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

export default EditPresentationSlides
