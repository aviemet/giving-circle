import { Page, Section } from "@/components"
import { ThemeOrgForm } from "@/domains/themeOrgs/Form"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"


interface EditOrgProps {
	org: Schema.ThemesOrgsEdit
	theme: Schema.ThemesFunding
}

// @path: /:circle_slug/themes/:theme_slug/orgs/:slug/edit
// @route: editThemeOrg
const EditThemeOrg = ({ org, theme }: EditOrgProps) => {
	const { params } = usePageProps<"editThemeOrg">()

	const title = `Edit: ${org.name || "Org"}`

	return (
		<Page title={ title }>
			<Section>
				<ThemeOrgForm
					method="put"
					to={ Routes.themeOrg(params.circle_slug, params.theme_slug, params.slug) }
					org={ org }
					fundingGoal={ theme.funding_goal }
				/>
			</Section>
		</Page>
	)
}

export default EditThemeOrg
