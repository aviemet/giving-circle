import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Paper, Stack, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { HiddenInput, TextInput } from "@/components/Inputs"
import { useConfirmDelete } from "@/components/Modal"
import { Routes } from "@/lib"

interface MemberAccessProps {
	circleSlug: string
	membershipSlug: string
	person: Schema.MembershipsMember
	invitation?: Schema.MembershipInvitation
}

function accessStatus(person: Schema.MembershipsMember, invitation?: Schema.MembershipInvitation) {
	if(person.has_account) return "joined"
	if(!invitation) return "no_account"

	return invitation.expired ? "expired" : "invited"
}

const STATUS_COLORS = {
	joined: "green",
	invited: "blue",
	expired: "orange",
	no_account: "gray",
} as const

/** One person on a membership, and whether they can sign in yet. */
export function MemberAccess({ circleSlug, membershipSlug, person, invitation }: MemberAccessProps) {
	const { t } = useTranslation()
	const confirmDelete = useConfirmDelete()
	const status = accessStatus(person, invitation)

	const handleCancel = (invitationId: string) => confirmDelete({
		title: t("memberships.access.confirm_cancel.title", { name: person.name }),
		body: t("memberships.access.confirm_cancel.body"),
		confirmLabel: t("memberships.access.confirm_cancel.confirm"),
		onConfirm: () => router.delete(Routes.membershipInvitation(circleSlug, membershipSlug, invitationId)),
	})

	return (
		<Paper withBorder p="md">
			<Stack gap="sm">
				<Group>
					<Text fw={ 600 }>{ person.name }</Text>
					<Badge color={ STATUS_COLORS[status] }>{ t(`memberships.access.status.${status}`) }</Badge>
					{ person.account_email && <Text c="dimmed">{ person.account_email }</Text> }
				</Group>

				{ !person.has_account && (
					<Form
						action={ Routes.membershipInvitations(circleSlug, membershipSlug) }
						method="post"
						initialData={ { invitation: { person_id: person.id, email: invitation?.email ?? "" } } }
					>
						<HiddenInput name="invitation.person_id" id={ `invitation-person-${person.id}` } />
						<Group align="flex-end">
							<TextInput
								name="invitation.email"
								id={ `invitation-email-${person.id}` }
								label={ t("memberships.access.email") }
								type="email"
								required
								wrapper={ false }
							/>
							<Submit>
								{ invitation ? t("memberships.access.resend") : t("memberships.access.invite") }
							</Submit>
							{ invitation && (
								<Button variant="default" onClick={ () => handleCancel(invitation.id) }>
									{ t("memberships.access.cancel") }
								</Button>
							) }
						</Group>
					</Form>
				) }
			</Stack>
		</Paper>
	)
}
