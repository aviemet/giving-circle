import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Link, Stack, Text } from "@/components"
import { MultiSelect, NumberInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface EventSetupProps {
	circleSlug: string
	templateSlug: string
	finalistCount: number
	interactionConfigTemplateIds: string[]
	messageTemplateIds: string[]
	interactionConfigTemplates: Schema.InteractionConfigTemplatesPersisted[]
	messageTemplates: Schema.MessageTemplatesPersisted[]
}

function toOptions(records: { id: string, name: string }[]) {
	return records.map((record) => ({ value: record.id, label: record.name }))
}

/** The parts of a template that are not slides. */
export function EventSetup({
	circleSlug,
	templateSlug,
	finalistCount,
	interactionConfigTemplateIds,
	messageTemplateIds,
	interactionConfigTemplates,
	messageTemplates,
}: EventSetupProps) {
	const { t } = useTranslation()
	const [interactionIds, setInteractionIds] = useState(interactionConfigTemplateIds)
	const [messageIds, setMessageIds] = useState(messageTemplateIds)
	const [finalists, setFinalists] = useState<string | number>(finalistCount)
	const [isSaving, setIsSaving] = useState(false)

	const handleSave = () => {
		router.patch(
			Routes.settingsTemplate(circleSlug, templateSlug),
			{
				template: {
					settings: { finalist_count: finalists },
					interaction_config_template_ids: interactionIds,
					message_template_ids: messageIds,
				},
			},
			{
				preserveScroll: true,
				onStart: () => setIsSaving(true),
				onFinish: () => setIsSaving(false),
			},
		)
	}

	return (
		<Stack gap="md" maw={ 640 }>
			<Text size="sm" c="dimmed">{ t("templates.show.event.helper_text") }</Text>
			<div>
				<MultiSelect
					name="interaction_config_template_ids"
					label={ t("templates.show.event.interactions") }
					placeholder={ t("templates.show.event.interactions_placeholder") }
					options={ toOptions(interactionConfigTemplates) }
					value={ interactionIds }
					onChange={ setInteractionIds }
					searchable
				/>
				<Link href={ Routes.settingsInteractionTemplates(circleSlug) }>
					{ t("templates.show.event.manage_interactions") }
				</Link>
			</div>
			<div>
				<MultiSelect
					name="message_template_ids"
					label={ t("templates.show.event.messages") }
					placeholder={ t("templates.show.event.messages_placeholder") }
					options={ toOptions(messageTemplates) }
					value={ messageIds }
					onChange={ setMessageIds }
					searchable
				/>
				<Link href={ Routes.settingsMessageTemplates(circleSlug) }>
					{ t("templates.show.event.manage_messages") }
				</Link>
			</div>
			<NumberInput
				name="finalist_count"
				label={ t("templates.show.event.finalist_count") }
				value={ finalists }
				onChange={ setFinalists }
				min={ 1 }
				allowDecimal={ false }
			/>
			<Button onClick={ handleSave } loading={ isSaving } disabled={ Number(finalists) < 1 } style={ { alignSelf: "flex-start" } }>
				{ t("templates.show.event.save") }
			</Button>
		</Stack>
	)
}
