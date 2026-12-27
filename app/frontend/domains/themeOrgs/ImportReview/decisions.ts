import { type TFunction } from "i18next"

// These match the decisions the server accepts. Any other decision is the id of an existing org.
export const DIFFERENT_ORG = "different"
export const SKIP_ROW = "skip"

// The decision for each row number, or null until one is made.
export type Decisions = Record<number, string | null>

export function isInTheme(org: Schema.OrgsWithRounds, themeId: string) {
	return org.rounds.some((round) => round.theme_id === themeId)
}

// Suggests an answer only when there is one likely match. The user still confirms it.
export function initialDecision(match: Schema.OrgsImportMatch, themeId: string) {
	if(match.repeated_in_file || match.orgs.length !== 1) return null

	const [org] = match.orgs
	return isInTheme(org, themeId) ? SKIP_ROW : org.id
}

// The existing orgs that can still join the theme, and a separate org.
export function orgOptions(match: Schema.OrgsImportMatch, themeId: string, t: TFunction) {
	const sameOrgOptions = match.orgs
		.filter((org) => !isInTheme(org, themeId))
		.map((org) => {
			const history = org.rounds.map((round) => round.theme_name).join(", ")
			const label = history === ""
				? t("theme_orgs.import_review.same", { name: org.name })
				: t("theme_orgs.import_review.same_with_history", { name: org.name, history })

			return { value: org.id, label }
		})

	return [
		...sameOrgOptions,
		{ value: DIFFERENT_ORG, label: t("theme_orgs.import_review.different") },
	]
}

export function matchOptions(match: Schema.OrgsImportMatch, themeId: string, t: TFunction) {
	return [
		...orgOptions(match, themeId, t),
		{ value: SKIP_ROW, label: t("theme_orgs.import_review.skip") },
	]
}
