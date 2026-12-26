import { useActionCable } from "@/lib/hooks/useActionCable"
import { type ElementControlsPayload } from "@/types/ElementControlsPayload"


interface ActivePresentationInteractionSnapshot {
	id: string
	slug: string
	accepting_responses: boolean
}

interface ActivePresentationSnapshot {
	interactions?: ActivePresentationInteractionSnapshot[]
	element_controls?: ElementControlsPayload
	active_slide_id?: string | null
	deck_version?: string
}

interface ActivePresentationMessage {
	type: "slide_switched" | "active_presentation_updated"
	active_slide?: string
	active_presentation?: ActivePresentationSnapshot
}

interface UseActivePresentationChannelOptions {
	presentationId: string
	enabled?: boolean
	onSlideSwitched?: (slideId: string) => void
	onActivePresentationUpdated?: (snapshot: ActivePresentationSnapshot) => void
	onConnected?: () => void
	onDisconnected?: () => void
}

export const useActivePresentationChannel = ({
	presentationId,
	enabled = true,
	onSlideSwitched,
	onActivePresentationUpdated,
	onConnected,
	onDisconnected,
}: UseActivePresentationChannelOptions) => {
	const { perform } = useActionCable<ActivePresentationMessage>({
		channelName: "ActivePresentationChannel",

		params: { presentation_id: presentationId },
		enabled: enabled && presentationId.length > 0,

		onReceived: (data) => {
			switch(data.type) {
				case "slide_switched":
					if(data.active_slide && onSlideSwitched) {
						onSlideSwitched(data.active_slide)
					}
					break
				case "active_presentation_updated":
					if(data.active_presentation && onActivePresentationUpdated) {
						onActivePresentationUpdated(data.active_presentation)
					}
					break
			}
		},
		onConnected,
		onDisconnected,
	})

	const switchSlide = (slideId: string) => {
		perform("switch_slide", { slide_id: slideId })
	}

	return {
		switchSlide,
	}
}
