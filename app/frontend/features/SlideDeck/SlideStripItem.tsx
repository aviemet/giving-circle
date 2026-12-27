import { useSortable } from "@dnd-kit/react/sortable"
import clsx from "clsx"
import { useRef } from "react"
import { useTranslation } from "react-i18next"

import { Link, Text } from "@/components"
import { SlideThumbnail } from "@/features/Cards"
import { useInit } from "@/lib/hooks"

import * as classes from "./SlideDeck.css"
import { SlideDragHandle } from "./SlideDragHandle"

interface SlideStripItemProps {
	slide: Schema.SlidesDeck
	index: number
	href: string
	isCurrent: boolean
}

export function SlideStripItem({ slide, index, href, isCurrent }: SlideStripItemProps) {
	const { t } = useTranslation()
	const itemRef = useRef<HTMLDivElement>(null)
	const { handleRef, isDragSource } = useSortable({ id: slide.id, index, element: itemRef })
	const slideTitle = slide.title ?? t("slides.deck.untitled")

	useInit(() => {
		if(isCurrent) itemRef.current?.scrollIntoView({ block: "nearest", inline: "center" })
	})

	return (
		<div
			ref={ itemRef }
			className={ clsx(classes.stripItem, { [classes.dragging]: isDragSource }) }
			data-current={ isCurrent || undefined }
		>
			<Link href={ href } className={ clsx(classes.stripLink) } aria-current={ isCurrent ? "page" : undefined }>
				<SlideThumbnail src={ slide.thumbnail_url } alt="" />
				<Text size="xs" truncate className={ clsx(classes.stripTitle) }>{ slideTitle }</Text>
			</Link>
			<SlideDragHandle ref={ handleRef } slideTitle={ slideTitle } />
		</div>
	)
}
