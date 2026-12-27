import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { ButtonLink, Card, Stack, Text } from "@/components"
import { Routes } from "@/lib"

import * as classes from "../Cards.css"

interface LivePresentationCardProps {
	presentation: Schema.PresentationsLive
}

export function LivePresentationCard({ presentation }: LivePresentationCardProps) {
	const { t } = useTranslation()
	const { circle, name, slug, theme_name } = presentation

	return (
		<Card shadow="sm" p="xl" radius="md" withBorder>
			<Stack gap="sm">
				<Text fw={ 600 } size="lg" className={ clsx(classes.cardTitle) }>{ name }</Text>
				<Text size="sm" c="dimmed" className={ clsx(classes.cardMetaLine) }>
					{ circle.name } - { theme_name }
				</Text>
				<ButtonLink
					href={ Routes.circlePresentationInteract(circle.slug, slug) }
					aria-label={ t("presentations.live.join_named", { name }) }
				>
					{ t("presentations.live.join") }
				</ButtonLink>
			</Stack>
		</Card>
	)
}
