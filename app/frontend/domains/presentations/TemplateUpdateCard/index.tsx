import { useTranslation } from "react-i18next"

import { Card, Group, SimpleGrid, Stack, Text } from "@/components"
import { Checkbox } from "@/components/Inputs"
import { SlideThumbnail } from "@/features/Cards/SlideThumbnail"

interface TemplateUpdateCardProps {
	update: Schema.PresentationsTemplateUpdate
	checked: boolean
	onToggle: () => void
}

export function TemplateUpdateCard({ update, checked, onToggle }: TemplateUpdateCardProps) {
	const { t } = useTranslation()

	return (
		<Card withBorder>
			<Stack gap="sm">
				<Group justify="space-between">
					<Checkbox
						name={ `update-${update.id}` }
						label={ t("presentations.template_updates.choose", { name: update.title }) }
						checked={ checked }
						onChange={ onToggle }
						wrapper={ false }
					/>
					<Text size="sm" c="dimmed">
						{ update.added
							? t("presentations.template_updates.added")
							: t("presentations.template_updates.changed") }
					</Text>
				</Group>
				{ update.edited && (
					<Text size="sm" c="orange">{ t("presentations.template_updates.edited") }</Text>
				) }
				<SimpleGrid cols={ 2 }>
					{ !update.added && (
						<div>
							<Text size="sm">{ t("presentations.template_updates.current") }</Text>
							<SlideThumbnail src={ update.current_thumbnail_url } alt={ update.current_title ?? "" } />
							<Text size="xs" c="dimmed">{ update.current_title }</Text>
						</div>
					) }
					<div>
						<Text size="sm">{ t("presentations.template_updates.incoming") }</Text>
						<SlideThumbnail src={ update.thumbnail_url } alt={ update.title } />
						<Text size="xs" c="dimmed">{ update.title }</Text>
					</div>
				</SimpleGrid>
			</Stack>
		</Card>
	)
}
