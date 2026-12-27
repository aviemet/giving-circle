import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Page, Paper, Section, Stack, Text, Title } from "@/components"
import { Select } from "@/components/Inputs"
import { useConfirmDelete } from "@/components/Modal"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

interface AdminsIndexProps {
	admins: Schema.CirclesAdmin[]
	candidates: Schema.CirclesAdmin[]
}

function accountLabel({ name, email }: Schema.CirclesAdmin) {
	return name === email ? email : `${name} (${email})`
}

// @path: /settings/:circle_slug/admins
// @route: settingsAdmins
const AdminsIndex = ({ admins, candidates }: AdminsIndexProps) => {
	const { t } = useTranslation()
	const { params } = usePageProps<"settingsAdmins">()
	const confirmDelete = useConfirmDelete()
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const title = t("settings.admins.index.title")

	const handleAdd = () => {
		router.post(Routes.settingsAdmins(params.circle_slug), { user_id: selectedId }, {
			onSuccess: () => setSelectedId(null),
		})
	}

	const handleRemove = (admin: Schema.CirclesAdmin) => confirmDelete({
		title: t("settings.admins.confirm_remove.title", { name: admin.name }),
		body: t("settings.admins.confirm_remove.body"),
		confirmLabel: t("settings.admins.confirm_remove.confirm"),
		onConfirm: () => router.delete(Routes.settingsAdmin(params.circle_slug, admin.id)),
	})

	return (
		<Page title={ title } heading={ <Title>{ title }</Title> }>
			<Section>
				<Stack>
					<Text>{ t("settings.admins.index.description") }</Text>

					{ admins.map((admin) => (
						<Paper key={ admin.id } withBorder p="md">
							<Group justify="space-between">
								<Text>{ accountLabel(admin) }</Text>
								<Button
									variant="default"
									onClick={ () => handleRemove(admin) }
									aria-label={ t("settings.admins.confirm_remove.title", { name: admin.name }) }
								>
									{ t("settings.admins.actions.remove") }
								</Button>
							</Group>
						</Paper>
					)) }

					{ candidates.length === 0
						? <Text c="dimmed">{ t("settings.admins.index.candidates_empty") }</Text>
						: (
							<Group align="flex-end">
								<Select
									name="user_id"
									label={ t("settings.admins.index.candidates_label") }
									options={ candidates.map((candidate) => ({ value: candidate.id, label: accountLabel(candidate) })) }
									value={ selectedId }
									onChange={ setSelectedId }
									searchable
									wrapper={ false }
								/>
								<Button disabled={ selectedId === null } onClick={ handleAdd }>
									{ t("settings.admins.actions.add") }
								</Button>
							</Group>
						) }
				</Stack>
			</Section>
		</Page>
	)
}

export default AdminsIndex
