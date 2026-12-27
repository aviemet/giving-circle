import { interactionConfigFrom } from "@/domains/presentation/interactions/Form/interactionConfig"

import { type ActiveInteractionProps } from "../form"

/** The fields that hold pledges. Empty for votes and allocations. */
export function pledgeFieldKeys(activeInteraction: ActiveInteractionProps): string[] {
	return interactionConfigFrom(activeInteraction.config).outputs
		.filter((output) => output.metric === "pledge_totals")
		.map((output) => output.source_field)
}
