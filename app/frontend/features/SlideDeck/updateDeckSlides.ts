import { router } from "@inertiajs/react"

type SlidesUpdater = (slides: Schema.SlidesDeck[]) => Schema.SlidesDeck[]

/**
 * Changes the page's `slides` prop in place. Unlike a reload this is not a
 * navigation, so it does not trigger the editor's unsaved changes prompt.
 */
export function updateDeckSlides(update: SlidesUpdater) {
	router.replaceProp("slides", (_current: unknown, props: { slides: Schema.SlidesDeck[] }) => update(props.slides))
}
