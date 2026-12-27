import { useTranslation } from "react-i18next"

import { Group, Menu, Page, Section, Title } from "@/components"
import { AddSlideButton, DeckBuilder } from "@/features/SlideDeck"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { templateDeck } from "@/queries"

interface ShowTemplateProps {
	template: Schema.TemplatesPersisted
	slides: Schema.SlidesDeck[]
}

// @path: /settings/:circle_slug/templates/:slug
// @route: settingsTemplate
const ShowTemplate = ({ template, slides }: ShowTemplateProps) => {
	const { t } = useTranslation()
	const { params, active_circle } = usePageProps<"settingsTemplate">()

	const deck = templateDeck(params.circle_slug, template.slug)

	if(!active_circle) return <></>

	const title = template.name || t("templates.show.defaultTitle")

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
							<Menu.Link href={ Routes.editSettingsTemplate(template.circle.slug, template.slug) }>
								{ t("templates.show.settings") }
							</Menu.Link>
						</Menu.Dropdown>
					</Menu>
				</Group>
			</> }
			breadcrumbs={ [
				{ title: t("templates.show.breadcrumbs.circles"), href: Routes.circles() },
				{ title: active_circle.name, href: Routes.circle(params.circle_slug) },
				{ title: t("templates.show.breadcrumbs.templates"), href: Routes.settingsTemplates(params.circle_slug) },
				{ title, href: window.location.href },
			] }
		>
			<Section>
				<DeckBuilder
					deck={ deck }
					slides={ slides }
					emptyText={ t("templates.show.emptySlides") }
				/>
			</Section>
		</Page>
	)
}

export default ShowTemplate
