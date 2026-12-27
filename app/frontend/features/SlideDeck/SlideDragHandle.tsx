import clsx from "clsx"
import { type Ref } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon } from "@/components"
import { DragHandleIcon } from "@/components/Icons"

import * as classes from "./SlideDeck.css"

interface SlideDragHandleProps {
	ref: Ref<HTMLButtonElement>
	slideTitle: string
}

export function SlideDragHandle({ ref, slideTitle }: SlideDragHandleProps) {
	const { t } = useTranslation()

	return (
		<ActionIcon
			ref={ ref }
			variant="subtle"
			color="gray"
			size="sm"
			className={ clsx(classes.dragHandle) }
			aria-label={ `${t("slides.deck.drag")}: ${slideTitle}` }
		>
			<DragHandleIcon />
		</ActionIcon>
	)
}
