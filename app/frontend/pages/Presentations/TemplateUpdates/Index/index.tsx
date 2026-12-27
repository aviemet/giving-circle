import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Page, Section, Stack, Text } from "@/components"
import { TemplateUpdateCard } from "@/domains/presentations/TemplateUpdateCard"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

interface TemplateUpdatesIndexProps {
	template_updates: Schema.PresentationsTemplateUpdate[]
	template_version?: number
}

// @path: /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/template_updates
// @route: themePresentationTemplateUpdates
const TemplateUpdatesIndex = ({ template_updates, template_version }: TemplateUpdatesIndexProps) => {
	const { t } = useTranslation()
	const { params, active_circle, active_theme, active_presentation } = usePageProps<"themePresentationTemplateUpdates">()

	// Slides that were also edited here are left for the user to decide.
	const [selectedIds, setSelectedIds] = useState(
		() => template_updates.filter((update) => !update.edited).map((update) => update.id),
	)

	const title = t("presentations.template_updates.title")

	if(!active_circle || !active_theme || !active_presentation) return <></>

	const handleToggle = (id: string) => {
		setSelectedIds((current) => current.includes(id)
			? current.filter((selectedId) => selectedId !== id)
			: [...current, id])
	}

	const applyUpdates = (sourceSlideIds: string[]) => {
		router.post(
			Routes.themePresentationTemplateUpdates(params.circle_slug, params.theme_slug, params.presentation_slug),
			{ source_slide_ids: sourceSlideIds, template_version },
			{ preserveState: false },
		)
	}

	return (
		<Page
			title={ title }
			breadcrumbs={ [
				{ title: t("presentations.slides.index.breadcrumbs.presentations"), href: Routes.themePresentations(params.circle_slug, params.theme_slug) },
				{ title: active_presentation.name, href: Routes.themePresentation(params.circle_slug, params.theme_slug, params.presentation_slug) },
				{ title, href: window.location.href },
			] }
		>
			<Section>
				{ template_updates.length === 0
					? <Text c="dimmed">{ t("presentations.template_updates.empty") }</Text>
					: (
						<Stack gap="md" maw={ 800 }>
							<Text c="dimmed">{ t("presentations.template_updates.helper_text") }</Text>
							{ template_updates.map((update) => (
								<TemplateUpdateCard
									key={ update.id }
									update={ update }
									checked={ selectedIds.includes(update.id) }
									onToggle={ () => handleToggle(update.id) }
								/>
							)) }
							<Group>
								<Button disabled={ selectedIds.length === 0 } onClick={ () => applyUpdates(selectedIds) }>
									{ selectedIds.length === 1
										? t("presentations.template_updates.apply_one")
										: t("presentations.template_updates.apply_other", { count: selectedIds.length }) }
								</Button>
								<Button variant="default" onClick={ () => applyUpdates([]) }>
									{ t("presentations.template_updates.dismiss") }
								</Button>
							</Group>
						</Stack>
					) }
			</Section>
		</Page>
	)
}

export default TemplateUpdatesIndex
