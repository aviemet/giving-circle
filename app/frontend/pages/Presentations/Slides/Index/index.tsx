import { useTranslation } from "react-i18next"

import { Group, Menu, Page, Section, Title } from "@/components"
import { TemplateUpdatesNotice } from "@/domains/presentations/TemplateUpdatesNotice"
import { AddSlideButton, DeckBuilder } from "@/features/SlideDeck"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { presentationDeck } from "@/queries"

interface PresentationSlidesIndexProps {
	slides: Schema.SlidesDeck[]
	template_update_count: number
}

// @path: /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides
// @route: themePresentationSlides
const PresentationSlidesIndex = ({ slides, template_update_count }: PresentationSlidesIndexProps) => {
	const { t } = useTranslation()
	const { params, active_circle, active_theme, active_presentation } = usePageProps<"themePresentationSlides">()
	const title = t("presentations.slides.index.title")

	const deck = presentationDeck(params.circle_slug, params.theme_slug, params.presentation_slug)

	if(!active_circle || !active_theme || !active_presentation) return <></>

	return (
		<Page
			title={ title }
			heading={ <>
				<Title>{ title }</Title>
				<Group>
					<AddSlideButton deck={ deck } slideCount={ slides.length } />
					<Menu position="bottom-end">
						<Menu.Target />
						<Menu.Dropdown>
							<Menu.Link href={ Routes.themePresentationSettings(
								params.circle_slug,
								params.theme_slug,
								params.presentation_slug,
							) }>
								{ t("presentations.slides.index.settings") }
							</Menu.Link>
						</Menu.Dropdown>
					</Menu>
				</Group>
			</> }
			breadcrumbs={ [
				{ title: t("presentations.slides.index.breadcrumbs.circles"), href: Routes.circles() },
				{ title: active_circle.name, href: Routes.circle(params.circle_slug) },
				{ title: t("presentations.slides.index.breadcrumbs.themes"), href: Routes.circleThemes(params.circle_slug) },
				{ title: active_theme.name, href: Routes.theme(params.circle_slug, params.theme_slug) },
				{ title: t("presentations.slides.index.breadcrumbs.presentations"), href: Routes.themePresentations(params.circle_slug, params.theme_slug) },
				{ title: active_presentation.name, href: Routes.themePresentation(params.circle_slug, params.theme_slug, params.presentation_slug) },
				{ title: t("presentations.slides.index.breadcrumbs.slides"), href: window.location.href },
			] }
		>
			<Section>
				<TemplateUpdatesNotice
					count={ template_update_count }
					href={ Routes.themePresentationTemplateUpdates(params.circle_slug, params.theme_slug, params.presentation_slug) }
				/>
				<DeckBuilder
					deck={ deck }
					slides={ slides }
					emptyText={ t("presentations.slides.index.emptySlides") }
				/>
			</Section>
		</Page>
	)
}

export default PresentationSlidesIndex
