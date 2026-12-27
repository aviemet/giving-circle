import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Money, Stack, Table, Text, Title } from "@/components"
import { Select } from "@/components/Inputs"

import { initialDecision, isInTheme, matchOptions, type Decisions } from "./decisions"

interface ImportReviewProps {
	matches: Schema.OrgsImportMatch[]
	themeId: string
	loading?: boolean
	onBack: () => void
	onConfirm: (decisions: Decisions) => void
}

export function ImportReview({ matches, themeId, loading = false, onBack, onConfirm }: ImportReviewProps) {
	const { t } = useTranslation()
	const [decisions, setDecisions] = useState<Decisions>(() => Object.fromEntries(
		matches.map((match) => [match.row, initialDecision(match, themeId)]),
	))

	const hasUndecided = matches.some((match) => !decisions[match.row])

	return (
		<Stack>
			<Title order={ 2 }>{ t("theme_orgs.import_review.title") }</Title>
			<Text>{ t("theme_orgs.import_review.explanation") }</Text>

			<Table wrapper={ false }>
				<Table.Head>
					<Table.Row>
						<Table.HeadCell>{ t("theme_orgs.import_review.columns.name") }</Table.HeadCell>
						<Table.HeadCell>{ t("theme_orgs.import_review.columns.history") }</Table.HeadCell>
						<Table.HeadCell>{ t("theme_orgs.import_review.columns.decision") }</Table.HeadCell>
					</Table.Row>
				</Table.Head>
				<Table.Body>
					{ matches.map((match) => (
						<Table.Row key={ match.id }>
							<Table.Cell>
								<Text>{ match.name }</Text>
								<Text size="sm" c="dimmed">{ t("theme_orgs.import_review.row", { row: match.row }) }</Text>
								{ match.repeated_in_file && (
									<Text size="sm">{ t("theme_orgs.import_review.repeated") }</Text>
								) }
							</Table.Cell>
							<Table.Cell>
								{ match.orgs.map((org) => (
									<Stack key={ org.id } gap={ 0 }>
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
								)) }
							</Table.Cell>
							<Table.Cell>
								<Select
									name={ `decision-${match.row}` }
									aria-label={ `${t("theme_orgs.import_review.columns.decision")}: ${match.name}` }
									options={ matchOptions(match, themeId, t) }
									value={ decisions[match.row] }
									allowDeselect={ false }
									onChange={ (decision) => setDecisions((current) => ({ ...current, [match.row]: decision })) }
								/>
							</Table.Cell>
						</Table.Row>
					)) }
				</Table.Body>
			</Table>

			<Group>
				<Button disabled={ hasUndecided } loading={ loading } onClick={ () => onConfirm(decisions) }>
					{ t("theme_orgs.import_review.import") }
				</Button>
				<Button variant="default" onClick={ onBack }>{ t("theme_orgs.import_review.back") }</Button>
			</Group>
		</Stack>
	)
}
