import { PageProps } from "@inertiajs/core"
import { usePage } from "@inertiajs/react"
import { Render } from "@puckeditor/core"
import { motion, AnimatePresence } from "motion/react"

import { Box } from "@/components"
import { config } from "@/components/VisualEditor/config"
import { ActiveSlideProvider } from "@/features/presentation/ActiveSlideProvider"

import { renderableSlideData } from "./renderableSlideData"

export type TransitionType = "fade" | "slide" | "slideUp" | "slideDown" | "scale" | "none"

interface SlidePresentationPageProps extends PageProps {
	circle?: Schema.CirclesPersisted
	theme?: Schema.ThemesPersisted
	presentation?: Schema.PresentationsPresentation
}

interface SlidePresentationProps {
	presentation?: Schema.PresentationsPresentation
	activeSlide?: Omit<Schema.SlidesPresentation, "data"> & {
		data: Schema.SlidesPresentation["data"] | null
	}
	circle?: Schema.CirclesPersisted
	theme?: Schema.ThemesPersisted
	transitionType?: TransitionType
	transitionDuration?: number
}

function useSlidePresentationContext(props: Pick<SlidePresentationProps, "circle" | "theme" | "presentation">) {
	const { props: pageProps } = usePage<SlidePresentationPageProps>()

	return {
		circle: props.circle ?? pageProps.circle,
		theme: props.theme ?? pageProps.theme,
		presentation: props.presentation ?? pageProps.presentation,
	}
}

const transitionVariants = {
	fade: {
		initial: { opacity: 0 },
		animate: { opacity: 1 },
		exit: { opacity: 0 },
	},
	slide: {
		initial: { opacity: 0, x: 100 },
		animate: { opacity: 1, x: 0 },
		exit: { opacity: 0, x: -100 },
	},
	slideUp: {
		initial: { opacity: 0, y: 100 },
		animate: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: -100 },
	},
	slideDown: {
		initial: { opacity: 0, y: -100 },
		animate: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: 100 },
	},
	scale: {
		initial: { opacity: 0, scale: 0.8 },
		animate: { opacity: 1, scale: 1 },
		exit: { opacity: 0, scale: 0.8 },
	},
	none: {
		initial: {},
		animate: {},
		exit: {},
	},
}

export function SlidePresentation({
	presentation: presentationProp,
	activeSlide,
	circle: circleProp,
	theme: themeProp,
	transitionType = "fade",
	transitionDuration = 0.3,
}: SlidePresentationProps) {
	const { circle, presentation } = useSlidePresentationContext({
		presentation: presentationProp,
		circle: circleProp,
		theme: themeProp,
	})

	if(!circle || !presentation || !activeSlide) {
		return (
			<Box style={ { width: "100%", height: "100%", backgroundColor: "#000" } } />
		)
	}

	const variants = transitionVariants[transitionType]

	return (
		<Box style={ { width: "100%", height: "100vh", backgroundColor: "#000", overflow: "hidden" } }>
			<AnimatePresence mode="wait">
				<motion.div
					key={ activeSlide.id }
					initial={ variants.initial }
					animate={ variants.animate }
					exit={ variants.exit }
					transition={ { duration: transitionDuration } }
					style={ { width: "100%", height: "100%", overflow: "hidden" } }
				>
					<ActiveSlideProvider slideId={ activeSlide.id }>
						<Render
							config={ config }
							data={ renderableSlideData(activeSlide.data) }
							metadata={ {} }
						/>
					</ActiveSlideProvider>
				</motion.div>
			</AnimatePresence>
		</Box>
	)
}
