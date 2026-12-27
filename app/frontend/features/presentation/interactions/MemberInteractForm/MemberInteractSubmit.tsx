import { type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { Submit, useFormFieldError } from "@/components/Form"

import { useMemberInteractionFormContext } from "../form"
import { pledgeFieldKeys } from "./pledgeFieldKeys"

interface MemberInteractSubmitProps {
	children: ReactNode
}

/** A pledge can only be submitted once it names an organization and an amount. */
export function MemberInteractSubmit({ children }: MemberInteractSubmitProps) {
	const { t } = useTranslation()
	const { activeInteraction, getOrgMoneyMapEntries } = useMemberInteractionFormContext()

	const submitError = useFormFieldError("presentation_interaction_response.response_data")
	const isPledgeMissing = pledgeFieldKeys(activeInteraction).some((fieldKey) => (
		!getOrgMoneyMapEntries(fieldKey).some((entry) => entry.amount_cents > 0)
	))

	return (
		<>
			{ submitError !== undefined && (
				<Text size="sm" ta="center" c="red" mb="xs" role="alert">{ submitError }</Text>
			) }
			{ isPledgeMissing && (
				<Text size="sm" ta="center" mb="xs">
					{ t("presentations.interact.form.pledge_required") }
				</Text>
			) }
			<Submit disabled={ isPledgeMissing }>{ children }</Submit>
		</>
	)
}
