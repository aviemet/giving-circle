import clsx from "clsx"
import { type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { ButtonLink, Container, Paper, Stack, Text, Title } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Field, HiddenInput, PasswordInput } from "@/components/Inputs"
import { Routes, withLayout } from "@/lib"

interface InvitationShowProps {
	status: "invalid" | "new_account" | "sign_in" | "accept" | "wrong_account"
	token?: string
	email?: string
	circle_name?: string
}

// @path: /invitation
// @route: invitation
const InvitationShow = ({ status, token = "", email = "", circle_name = "" }: InvitationShowProps) => {
	const { t } = useTranslation()

	const content: Record<InvitationShowProps["status"], ReactNode> = {
		invalid: <Text>{ t("invitations.accept.invalid_body") }</Text>,
		new_account: (
			<Form action={ Routes.invitation() } method="patch" initialData={ { token, user: { password: "" } } }>
				<Text mb="md">{ t("invitations.accept.choose_password", { email }) }</Text>
				<HiddenInput name="token" />
				<Field mb={ 16 }>
					<PasswordInput
						name="user.password"
						label={ t("devise.ui.password") }
						autoComplete="new-password"
						required
					/>
				</Field>
				<Submit className={ clsx("large") }>{ t("invitations.accept.create_account") }</Submit>
			</Form>
		),
		sign_in: (
			<>
				<Text>{ t("invitations.accept.sign_in_body", { email }) }</Text>
				<ButtonLink href={ Routes.newUserSession() }>{ t("invitations.accept.sign_in") }</ButtonLink>
			</>
		),
		accept: (
			<Form action={ Routes.invitation() } method="patch" initialData={ { token } }>
				<Text mb="md">{ t("invitations.accept.accept_body", { email }) }</Text>
				<HiddenInput name="token" />
				<Submit className={ clsx("large") }>{ t("invitations.accept.accept") }</Submit>
			</Form>
		),
		wrong_account: (
			<>
				<Text>{ t("invitations.accept.wrong_account_body", { email }) }</Text>
				<ButtonLink href={ Routes.destroyUserSession() }>{ t("invitations.accept.sign_out") }</ButtonLink>
			</>
		),
	}

	return (
		<Container size="xs" py="xl">
			<Paper withBorder shadow="lg" radius="lg" p="xl">
				<Stack>
					<Title order={ 2 }>
						{ status === "invalid"
							? t("invitations.accept.invalid_heading")
							: t("invitations.accept.heading", { circle: circle_name }) }
					</Title>
					{ content[status] }
				</Stack>
			</Paper>
		</Container>
	)
}

export default withLayout(InvitationShow, "auth")
