import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Menu, Money, Table, type TableColumn } from "@/components"
import { useConfirmDelete } from "@/components/Modal"
import { Routes } from "@/lib"

interface MembersTableProps {
	circleSlug: string
	themeSlug: string
	presentationSlug: string
	finalistInteractionSlug?: string | null
	records: Schema.PresentationsActiveMember[]
}

export function MembersTable({
	circleSlug,
	themeSlug,
	presentationSlug,
	finalistInteractionSlug,
	records,
}: MembersTableProps) {
	const { t } = useTranslation()
	const confirmDelete = useConfirmDelete()

	const columns: TableColumn<Schema.PresentationsActiveMember>[] = [
		{
			accessor: "name",
			title: t("presentations.active.members.columns.name"),
			sortable: false,
		},
		{
			accessor: "number",
			title: t("presentations.active.members.columns.number"),
			sortable: false,
		},
		{
			accessor: "funds",
			title: t("presentations.active.members.columns.funds"),
			sortable: false,
			render: (member) => (
				member.funds ? <Money>{ member.funds }</Money> : null
			),
		},
		{
			accessor: "presentation_funds",
			title: t("presentations.active.members.columns.available"),
			sortable: false,
			render: (member) => (
				member.presentation_funds ? <Money>{ member.presentation_funds }</Money> : null
			),
		},
	]

	if(finalistInteractionSlug) {
		columns.push({
			accessor: "finalist_votes",
			title: t("presentations.active.members.columns.votes"),
			sortable: false,
		})
	}

	columns.push(
		{
			accessor: "email",
			title: t("presentations.active.members.columns.email"),
			sortable: false,
			render: (member) => member.email ?? "",
		},
		{
			accessor: "actions",
			title: t("presentations.active.members.columns.actions"),
			sortable: false,
			render: (member) => (
				<Menu position="bottom-end">
					<Menu.Target />
					<Menu.Dropdown>
						<Menu.Link
							href={ Routes.circlePresentationInteract(circleSlug, presentationSlug) }
							target="_blank"
						>
							{ t("presentations.active.members.actions.interactions") }
						</Menu.Link>
						<Menu.Item
							color="red"
							onClick={ () => confirmDelete({
								title: t("presentations.active.members.confirm_remove.title", { name: member.name }),
								body: t("presentations.active.members.confirm_remove.body"),
								confirmLabel: t("presentations.active.members.confirm_remove.confirm"),
								onConfirm: () => router.delete(
									Routes.themePresentationMembership(circleSlug, themeSlug, presentationSlug, member.id),
								),
							}) }
						>
							{ t("presentations.active.members.actions.remove") }
						</Menu.Item>
					</Menu.Dropdown>
				</Menu>
			),
		},
	)

	return (
		<Table.DataTable
			columns={ columns }
			records={ records }
			model="members"
		/>
	)
}
