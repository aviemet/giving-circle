import { Head } from "@inertiajs/react"
import clsx from "clsx"

import { Box } from "@/components"
import { SlidePresentation } from "@/components/SlidePresentation"
import { usePresentationDataContext } from "@/features/presentation"
import { withLayout } from "@/lib"

import * as classes from "./PublicShow.css"

interface PublicShowPresentationProps {
	presentation: Schema.PresentationsPresentation
	circle: Schema.CirclesPersisted
	theme?: Schema.ThemesPersisted
	meta?: React.ReactNode
}

// @path: /:circle_slug/p/:presentation_slug
// @route: circlePublicPresentation
const PublicShowPresentation = ({ presentation, circle, theme, meta }: PublicShowPresentationProps) => {
	const { activeSlideId } = usePresentationDataContext()

	const title = presentation.name || "Presentation"
	const activeSlide =
		presentation.slides.find(slide => slide.id === activeSlideId)
		?? presentation.slides[0]

	return (
		<>
			<Head title={ title }>
				{ meta && meta }
			</Head>

			<Box className={ clsx(classes.screen) }>
				<SlidePresentation
					presentation={ presentation }
					circle={ circle }
					theme={ theme }
					activeSlide={ activeSlide }
					transitionType="fade"
					transitionDuration={ 0.33 }
				/>
			</Box>
		</>
	)
}

export default withLayout(PublicShowPresentation, "publicPresentation")
