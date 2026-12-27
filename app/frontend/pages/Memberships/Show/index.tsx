import { useTranslation } from "react-i18next"

import { Badge, Group, Menu, Money, Page, Section, Stack, Text, Title } from "@/components"
import { MemberAccess } from "@/domains/memberships/MemberAccess"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

interface ShowMembershipProps {
	membership: Schema.MembershipsShow
}

// @path: /:circle_slug/memberships/:slug
// @route: membership
const ShowMembership = ({ membership }: ShowMembershipProps) => {
	const { t } = useTranslation()
	const { params, active_circle } = usePageProps<"membership">()
	const title = membership.name

	if(!active_circle) return <></>

	return (
		<Page
			title={ title }
			heading={
				<Group>
					<Title>{ title }</Title>
					<Menu position="bottom-end">
						<Menu.Target />
						<Menu.Dropdown>
							<Menu.Link href={ Routes.editMembership(params.circle_slug, membership.slug) }>
								{ t("memberships.show.edit") }
							</Menu.Link>
						</Menu.Dropdown>
					</Menu>
				</Group>
			}
			breadcrumbs={ [
				{ title: t("memberships.index.breadcrumbs.circles"), href: Routes.circles() },
				{ title: active_circle.name, href: Routes.circle(params.circle_slug) },
				{ title: t("memberships.index.breadcrumbs.members"), href: Routes.circleMemberships(params.circle_slug) },
				{ title, href: window.location.href },
			] }
		>
			<Section>
				<Stack>
					<Group gap="xl">
						<div>
							<Text size="sm" c="dimmed">{ t("memberships.show.number") }</Text>
							<Text>{ membership.number }</Text>
						</div>
						<div>
							<Text size="sm" c="dimmed">{ t("memberships.show.funds") }</Text>
							<Text component="div"><Money>{ membership.funds }</Money></Text>
						</div>
						<div>
							<Text size="sm" c="dimmed">{ t("memberships.show.status") }</Text>
							<Badge color={ membership.active ? "green" : "gray" }>
								{ membership.active ? t("memberships.show.active") : t("memberships.show.inactive") }
							</Badge>
						</div>
					</Group>

					<Title order={ 3 }>{ t("memberships.show.people") }</Title>
					{ membership.members.map((person) => (
						<MemberAccess
							key={ person.id }
							circleSlug={ params.circle_slug }
							membershipSlug={ membership.slug }
							person={ person }
							invitation={ membership.pending_invitations.find((invitation) => invitation.person_id === person.id) }
						/>
					)) }
				</Stack>
			</Section>
		</Page>
	)
}

export default ShowMembership
