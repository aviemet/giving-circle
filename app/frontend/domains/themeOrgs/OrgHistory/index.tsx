import { useTranslation } from "react-i18next"

import { Money, Stack, Text } from "@/components"

import { isInTheme } from "../ImportReview/decisions"

interface OrgHistoryProps {
	org: Schema.OrgsWithRounds
	themeId: string
}

/** The themes an organization has been in, with its ask in each. */
export function OrgHistory({ org, themeId }: OrgHistoryProps) {
	const { t } = useTranslation()

	return (
		<Stack gap={ 0 }>
			{ org.rounds.length === 0 && (
				<Text>{ t("theme_orgs.import_review.no_history") }</Text>
			) }
			{ org.rounds.map((round) => (
				<Text key={ round.id }>
					{ round.theme_name }: <Money>{ round.ask }</Money>
				</Text>
			)) }
			{ isInTheme(org, themeId) && (
				<Text size="sm" fw="bold">{ t("theme_orgs.import_review.in_this_theme") }</Text>
			) }
		</Stack>
	)
}
