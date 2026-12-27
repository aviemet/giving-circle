import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Page, Section, Text, Title } from "@/components"
import { ThemeOrgForm, type ThemeOrgFormData } from "@/domains/themeOrgs/Form"
import { ReturningOrgChoice } from "@/domains/themeOrgs/ReturningOrgChoice"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { useFindOrgMatches } from "@/queries"

interface NewThemeOrgProps {
	org: Schema.ThemesOrgsFormData
	theme: Schema.ThemesFunding
}

interface PendingOrg {
	data: ThemeOrgFormData
	match: Schema.OrgsImportMatch
}

// @path: /:circle_slug/themes/:theme_slug/orgs/new
// @route: newThemeOrg
const NewThemeOrg = ({ org, theme }: NewThemeOrgProps) => {
	const { t } = useTranslation()
	const { params } = usePageProps<"newThemeOrg">()
	const title = t("theme_orgs.new.title")
	const createUrl = Routes.themeOrgs(params.circle_slug, params.theme_slug)

	const [pendingOrg, setPendingOrg] = useState<PendingOrg>()
	const [choiceError, setChoiceError] = useState<string>()
	const [saving, setSaving] = useState(false)
	const findOrgMatches = useFindOrgMatches({
		params: { circleSlug: params.circle_slug, themeSlug: params.theme_slug },
	})

	// Rejects with the server's errors, which the form shows on its fields.
	const addOrg = (data: ThemeOrgFormData) => new Promise<void>((resolve, reject) => {
		router.post(createUrl, { org: { ...data.org } }, {
			onError: (errors) => reject({ errors }),
			// Does nothing after a rejection.
			onFinish: () => resolve(),
		})
	})

	const handleSubmit = async (data: ThemeOrgFormData) => {
		const [match] = await findOrgMatches.mutateAsync({ names: [data.org.name ?? ""] })

		if(match === undefined) {
			await addOrg(data)
		} else {
			setChoiceError(undefined)
			setPendingOrg({ data, match })
		}
	}

	const handleDecision = (decision: string) => {
		if(pendingOrg === undefined) return

		setSaving(true)
		setChoiceError(undefined)
		router.post(createUrl, { org: { ...pendingOrg.data.org, decision } }, {
			onError: (errors) => setChoiceError(Object.values(errors).join(" ")),
			onFinish: () => setSaving(false),
		})
	}

	return (
		<Page title={ title }>
			<Section>
				<Title>{ title }</Title>

				{ findOrgMatches.isError && (
					<Text role="alert" c="red">{ t("theme_orgs.returning.check_failed") }</Text>
				) }

				{ pendingOrg !== undefined && (
					<ReturningOrgChoice
						match={ pendingOrg.match }
						themeId={ theme.id }
						error={ choiceError }
						loading={ saving }
						onBack={ () => setPendingOrg(undefined) }
						onConfirm={ handleDecision }
					/>
				) }

				{ /* Stays mounted during the question, so going back keeps what was typed. */ }
				<Box hidden={ pendingOrg !== undefined }>
					<ThemeOrgForm to={ createUrl } org={ org } fundingGoal={ theme.funding_goal } submitWith={ handleSubmit } />
				</Box>
			</Section>
		</Page>
	)
}

export default NewThemeOrg
