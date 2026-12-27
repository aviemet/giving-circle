import { useTranslation } from "react-i18next"

import { Button, Divider, Group, Menu, Page, Section, Title } from "@/components"
import { useCreatePresentationModal } from "@/domains/templates/CreatePresentationFromTemplateModal"
import { EventSetup } from "@/domains/templates/EventSetup"
import { AddSlideButton, DeckBuilder } from "@/features/SlideDeck"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { templateDeck } from "@/queries"

interface ShowTemplateProps {
	template: Schema.TemplatesPersisted
	slides: Schema.SlidesDeck[]
	themes: Schema.ThemesIndex[]
	finalist_count: number
	interaction_config_template_ids: string[]
	message_template_ids: string[]
	interaction_config_templates: Schema.InteractionConfigTemplatesPersisted[]
	message_templates: Schema.MessageTemplatesPersisted[]
}

// @path: /settings/:circle_slug/templates/:slug
// @route: settingsTemplate
const ShowTemplate = ({
	template,
	slides,
	themes,
	finalist_count,
	interaction_config_template_ids,
	message_template_ids,
	interaction_config_templates,
	message_templates,
}: ShowTemplateProps) => {
	const { t } = useTranslation()
	const { params, active_circle } = usePageProps<"settingsTemplate">()

	const handleCreatePresentation = useCreatePresentationModal({ template, themes, circleSlug: params.circle_slug })
	const deck = templateDeck(params.circle_slug, template.slug)

	if(!active_circle) return <></>

	const title = template.name || t("templates.show.defaultTitle")

	return (
		<Page
			title={ title }
			heading={ <>
				<Title>{ title }</Title>
				<Group>
					<Button onClick={ handleCreatePresentation }>
						{ t("templates.index.createPresentation") }
					</Button>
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
				<Group my="xs">
					<Title order={ 2 }>{ t("templates.show.slides") }</Title>
					<AddSlideButton deck={ deck } slideCount={ slides.length } />
				</Group>
				<DeckBuilder
					deck={ deck }
					slides={ slides }
					emptyText={ t("templates.show.emptySlides") }
				/>
			</Section>
			<Divider my="lg" />
			<Section>
				<Title order={ 2 } my="xs">{ t("templates.show.event.title") }</Title>
				<EventSetup
					circleSlug={ params.circle_slug }
					templateSlug={ template.slug }
					finalistCount={ finalist_count }
					interactionConfigTemplateIds={ interaction_config_template_ids }
					messageTemplateIds={ message_template_ids }
					interactionConfigTemplates={ interaction_config_templates }
					messageTemplates={ message_templates }
				/>
			</Section>
		</Page>
	)
}

export default ShowTemplate
