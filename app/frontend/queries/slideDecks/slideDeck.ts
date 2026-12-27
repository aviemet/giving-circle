import { Routes } from "@/lib"

/** Where a deck's slides are listed, changed, and edited. Built by `presentationDeck` or `templateDeck`. */
export type SlideDeck = {
	slidesPath: string
	orderPath: string
	slidePath: (slideSlug: string) => string
	duplicatePath: (slideSlug: string) => string
	editPath: (slideSlug: string) => string
}

export function presentationDeck(circleSlug: string, themeSlug: string, presentationSlug: string): SlideDeck {
	return {
		slidesPath: Routes.apiCirclePresentationSlides(circleSlug, presentationSlug),
		orderPath: Routes.apiCirclePresentationSlideOrder(circleSlug, presentationSlug),
		slidePath: (slideSlug) => Routes.apiCirclePresentationSlide(circleSlug, presentationSlug, slideSlug),
		duplicatePath: (slideSlug) => Routes.duplicateApiCirclePresentationSlide(circleSlug, presentationSlug, slideSlug),
		editPath: (slideSlug) => Routes.editThemePresentationSlide(circleSlug, themeSlug, presentationSlug, slideSlug),
	}
}

export function templateDeck(circleSlug: string, templateSlug: string): SlideDeck {
	return {
		slidesPath: Routes.apiCircleTemplateSlides(circleSlug, templateSlug),
		orderPath: Routes.apiCircleTemplateSlideOrder(circleSlug, templateSlug),
		slidePath: (slideSlug) => Routes.apiCircleTemplateSlide(circleSlug, templateSlug, slideSlug),
		duplicatePath: (slideSlug) => Routes.duplicateApiCircleTemplateSlide(circleSlug, templateSlug, slideSlug),
		editPath: (slideSlug) => Routes.settingsTemplatesEditSlide(circleSlug, templateSlug, slideSlug),
	}
}
