import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Badge, Card, Text } from "@/components"
import { SlideThumbnail } from "@/features/Cards"

import * as classes from "./SwitchSlideButton.css"

interface SwitchSlideButtonProps {
	slide: Schema.SlidesPersisted
	onClick: () => void
	active: boolean
}

export const SwitchSlideButton = ({ slide, onClick, active }: SwitchSlideButtonProps) => {
	const { t } = useTranslation()

	return (
		<Card
			withBorder
			shadow="none"
			radius="md"
			onClick={ onClick }
			className={ clsx(classes.buttonCard, { active }) }
		>
			<Card.Section>
				<SlideThumbnail
					src={ slide.thumbnail_url }
					alt=""
				/>
			</Card.Section>

			<Card.Section withBorder inheritPadding py="xs">
				<Text fw={ 500 } truncate="end">
					{ slide.title || "Untitled Slide" }
				</Text>
				{ active && <Badge color="red" size="sm">{ t("presentations.active.controls.live") }</Badge> }
			</Card.Section>
		</Card>
	)
}
