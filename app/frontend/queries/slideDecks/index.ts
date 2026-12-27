import { useMutation } from "@tanstack/react-query"
import axios from "axios"

import { type PuckSlideData } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { exclude } from "@/lib"

import { type ReactMutationFunction } from ".."
import { type SlideDeck } from "./slideDeck"

export { presentationDeck, templateDeck, type SlideDeck } from "./slideDeck"

interface DeckResponse {
	slides: Schema.SlidesDeck[]
}

interface UpdateDeckSlideData {
	slideSlug: string
	title?: string
	data?: PuckSlideData
	thumbnail?: string
}

export const useCreateDeckSlide: ReactMutationFunction<
	Schema.SlidesDeck,
	{ title: string, data?: PuckSlideData },
	SlideDeck
> = (options) => {
	return useMutation({
		mutationFn: async (data) => {
			const res = await axios.post(options.params.slidesPath, { slide: data })
			return res.data
		},
		mutationKey: ["slide-deck", options.params.slidesPath, "create"],
		...exclude(options, "params"),
	})
}

export const useUpdateDeckSlide: ReactMutationFunction<
	Schema.SlidesDeck,
	UpdateDeckSlideData,
	SlideDeck
> = (options) => {
	return useMutation({
		mutationFn: async ({ slideSlug, ...slide }) => {
			const res = await axios.patch(options.params.slidePath(slideSlug), { slide })
			return res.data
		},
		mutationKey: ["slide-deck", options.params.slidesPath, "update"],
		...exclude(options, "params"),
	})
}

export const useReorderDeckSlides: ReactMutationFunction<
	DeckResponse,
	{ slideIds: string[] },
	SlideDeck
> = (options) => {
	return useMutation({
		mutationFn: async ({ slideIds }) => {
			const res = await axios.patch(options.params.orderPath, { slide_ids: slideIds })
			return res.data
		},
		mutationKey: ["slide-deck", options.params.slidesPath, "reorder"],
		// Quick successive moves must reach the server in the order they were made.
		scope: { id: options.params.orderPath },
		...exclude(options, "params"),
	})
}

export const useDuplicateDeckSlide: ReactMutationFunction<
	DeckResponse,
	{ slideSlug: string },
	SlideDeck
> = (options) => {
	return useMutation({
		mutationFn: async ({ slideSlug }) => {
			const res = await axios.post(options.params.duplicatePath(slideSlug))
			return res.data
		},
		mutationKey: ["slide-deck", options.params.slidesPath, "duplicate"],
		...exclude(options, "params"),
	})
}

export const useDeleteDeckSlide: ReactMutationFunction<
	DeckResponse,
	{ slideSlug: string },
	SlideDeck
> = (options) => {
	return useMutation({
		mutationFn: async ({ slideSlug }) => {
			const res = await axios.delete(options.params.slidePath(slideSlug))
			return res.data
		},
		mutationKey: ["slide-deck", options.params.slidesPath, "delete"],
		...exclude(options, "params"),
	})
}
