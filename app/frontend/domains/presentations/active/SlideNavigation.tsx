import { useHotkeys } from "@mantine/hooks"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Group, Text } from "@/components"
import { NextIcon, PreviousIcon } from "@/components/Icons"

interface SlideNavigationProps {
	slides: Array<Pick<Schema.SlidesShow, "id" | "title">>
	activeSlideId?: string
	isConnected: boolean
	onSwitch: (slideId: string) => void
}

export function SlideNavigation({ slides, activeSlideId, isConnected, onSwitch }: SlideNavigationProps) {
	const { t } = useTranslation()
	const activeIndex = slides.findIndex((slide) => slide.id === activeSlideId)
	const previousSlide = slides[activeIndex - 1]
	const nextSlide = slides[activeIndex + 1]

	const handleSwitch = (slide: Pick<Schema.SlidesShow, "id"> | undefined) => {
		if(!slide || !isConnected) return

		onSwitch(slide.id)
	}

	const handlePrevious = () => handleSwitch(previousSlide)
	const handleNext = () => handleSwitch(nextSlide)

	// Presentation clickers send PageUp and PageDown.
	useHotkeys([
		["ArrowLeft", handlePrevious],
		["PageUp", handlePrevious],
		["ArrowRight", handleNext],
		["PageDown", handleNext],
	])

	return (
		<Group gap="sm">
			<ActionIcon
				variant="default"
				size="xl"
				aria-label={ t("presentations.active.controls.previous_slide") }
				disabled={ !isConnected || !previousSlide }
				onClick={ handlePrevious }
			>
				<PreviousIcon />
			</ActionIcon>
			<ActionIcon
				variant="default"
				size="xl"
				aria-label={ t("presentations.active.controls.next_slide") }
				disabled={ !isConnected || !nextSlide }
				onClick={ handleNext }
			>
				<NextIcon />
			</ActionIcon>
			<Text>{ `${activeIndex + 1} / ${slides.length}` }</Text>
			<Badge color={ isConnected ? "green" : "red" } variant="light">
				{ isConnected
					? t("presentations.active.controls.connected")
					: t("presentations.active.controls.disconnected") }
			</Badge>
		</Group>
	)
}
