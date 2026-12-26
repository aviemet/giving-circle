import { useTranslation } from "react-i18next"

import { Page, Stack, Title } from "@/components"
import { AddMembers } from "@/domains/presentations/active/AddMembers"
import { MembersTable } from "@/domains/presentations/active/MembersTable"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

interface ActivePresentationMembersProps {
	presentation: Schema.PresentationsPersisted
	members: Schema.PresentationsActiveMember[]
	available_memberships: Schema.MembershipsPersisted[]
	finalist_interaction_slug?: string | null
}

// @path: /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin/members
// @route: themePresentationMembers
const ActivePresentationMembers = ({
	presentation,
	members,
	available_memberships,
	finalist_interaction_slug,
}: ActivePresentationMembersProps) => {
	const { t } = useTranslation()
	const { params } = usePageProps<"themePresentationMembers">()
	const title = t("presentations.active.members.title")

	return (
		<Page
			title={ title }
			heading={ <Title>{ title }</Title> }
		>
			<Stack>
				<AddMembers
					href={ Routes.themePresentationMemberships(params.circle_slug, params.theme_slug, presentation.slug) }
					memberships={ available_memberships }
				/>
				<MembersTable
					circleSlug={ params.circle_slug }
					themeSlug={ params.theme_slug }
					presentationSlug={ presentation.slug }
					finalistInteractionSlug={ finalist_interaction_slug }
					records={ members }
				/>
			</Stack>
		</Page>
	)
}

export default withLayout(ActivePresentationMembers, "presentation")
