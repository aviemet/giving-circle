import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"

import { exclude, isAllowedStatusCode, Routes } from "@/lib"

import { ReactMutationFunction } from ".."

export const useSyncPresentationTemplateSlides: ReactMutationFunction<
	Schema.Presentation,
	null,
	{ circleSlug: string, presentationSlug: string }
> = (options) => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async (data) => {
			const res = await axios.patch(
				Routes.syncSlidesApiCirclePresentation(options.params.circleSlug, options.params.presentationSlug)
			)
			if(!isAllowedStatusCode(res.statusText, [200, 201])) {
				throw new Error("Failed to sync slides")
			}
			return res.data
		},
		mutationKey: ["presentations", options.params.presentationSlug, "slides", "sync"],
		...exclude(options, "params"),
		onSuccess: (data, variables) => {
			queryClient.invalidateQueries({ queryKey: ["presentation", options.params.presentationSlug, "slides"] })
			options?.onSuccess?.(data, variables)
		},
	})
}

export {
	useTogglePresentationInteraction,
	type PresentationInteractionControlsState,
	type TogglePresentationInteractionResult,
} from "./interactions"

export {
	useUpdateInteractionMembershipVotes,
} from "./interactionMemberships"

