import clsx from "clsx"
import { type ReactNode } from "react"

import { Card, Group, Link, Text } from "@/components"

import { SlideThumbnail } from "../SlideThumbnail"
import * as classes from "./SlideCard.css"

interface SlideCardProps {
	title: string
	thumbnailUrl?: string
	editHref: string
	handle?: ReactNode
	menu?: ReactNode
}

export function SlideCard({ title, thumbnailUrl, editHref, handle, menu }: SlideCardProps) {
	return (
		<Card withBorder shadow="sm" radius="md" className={ clsx(classes.card) }>
			<Card.Section withBorder inheritPadding py="xs">
				<Group justify="space-between" wrap="nowrap" gap="xs">
					{ handle && <div className={ clsx(classes.control) }>{ handle }</div> }
					<Link href={ editHref } className={ clsx(classes.link) }>
						<Text fw={ 500 } truncate>{ title }</Text>
					</Link>
					{ menu && <div className={ clsx(classes.control) }>{ menu }</div> }
				</Group>
			</Card.Section>

			<Card.Section>
				<SlideThumbnail src={ thumbnailUrl } alt="" />
			</Card.Section>
		</Card>
	)
}
