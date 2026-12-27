import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text, Title } from "@/components"
import { Radio } from "@/components/Inputs"

import { initialDecision, isInTheme, orgOptions } from "../ImportReview/decisions"
import { OrgHistory } from "../OrgHistory"

interface ReturningOrgChoiceProps {
	match: Schema.OrgsImportMatch
	themeId: string
	error?: string
	loading?: boolean
	onBack: () => void
	onConfirm: (decision: string) => void
}

/** Asks whether an organization being added is one that the circle already has. */
export function ReturningOrgChoice({
	match,
	themeId,
	error,
	loading = false,
	onBack,
	onConfirm,
}: ReturningOrgChoiceProps) {
	const { t } = useTranslation()
	const options = orgOptions(match, themeId, t)
	const suggested = initialDecision(match, themeId)
	const [decision, setDecision] = useState(
		() => options.find((option) => option.value === suggested)?.value ?? null,
	)
	const explanation = match.orgs.every((org) => isInTheme(org, themeId))
		? t("theme_orgs.returning.explanation_in_theme")
		: t("theme_orgs.returning.explanation")
	const title = t("theme_orgs.returning.title", { name: match.name })

	const handleConfirm = () => {
		if(decision !== null) onConfirm(decision)
	}

	return (
		<Stack>
			<Title order={ 2 }>{ title }</Title>
			<Text>{ explanation }</Text>

			{ match.orgs.map((org) => <OrgHistory key={ org.id } org={ org } themeId={ themeId } />) }

			<Radio.Group aria-label={ title } value={ decision } onChange={ setDecision }>
				<Stack gap="xs">
					{ options.map((option) => (
						<Radio key={ option.value } value={ option.value } label={ option.label } />
					)) }
				</Stack>
			</Radio.Group>

			{ error !== undefined && <Text role="alert" c="red">{ error }</Text> }

			<Group>
				<Button disabled={ decision === null } loading={ loading } onClick={ handleConfirm }>
					{ t("theme_orgs.returning.confirm") }
				</Button>
				<Button variant="default" onClick={ onBack }>{ t("theme_orgs.returning.back") }</Button>
			</Group>
		</Stack>
	)
}
