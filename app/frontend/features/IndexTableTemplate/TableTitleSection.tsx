import { router } from "@inertiajs/react"
import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Menu, Group, Divider, Button, Link } from "@/components"
import { TrashIcon, DotsIcon } from "@/components/Icons"
import { useConfirmDelete } from "@/components/Modal"
import { useTableContext } from "@/components/Table"

import * as classes from "./IndexPage.css"

type MenuOption = {
	label: string
	href?: string
	icon?: React.ReactNode
	onClick?: () => void
}

export interface IndexTableTitleSectionProps {
	children: React.ReactNode
	contextMenu?: {
		label?: string
		options?: MenuOption[]
		icon?: React.ReactNode
		deleteRoute?: string
	}
}

export function IndexTableTitleSection({ children, contextMenu }: IndexTableTitleSectionProps) {
	const { t } = useTranslation()
	const { selectedRecordIds } = useTableContext()
	const confirmDelete = useConfirmDelete()

	const deleteRecords = () => {
		const deleteRoute = contextMenu?.deleteRoute
		if(!deleteRoute) return

		confirmDelete({
			title: selectedRecordIds.length === 1
				? t("common.confirm_delete.selected_one")
				: t("common.confirm_delete.selected_other", { count: selectedRecordIds.length }),
			onConfirm: () => router.visit(deleteRoute, {
				method: "delete",
				data: { ids: selectedRecordIds },
			}),
		})
	}

	return (
		<Group justify="space-between" align="center" style={ { marginBottom: 12 } } gap="sm">
			<Group className={ clsx(classes.content) }>
				{ children }
			</Group>
			{ contextMenu?.options && <Menu position="bottom-end">
				<Menu.Target>
					<Button
						variant="filled"
						radius="xl"
						rightSection={ <DotsIcon size={ 16 } /> }
					>
						{ contextMenu.label || "Actions" }
					</Button>
				</Menu.Target>

				<Menu.Dropdown>
					{ contextMenu.options.map(({ label, icon, href, onClick }, index) => {
						if(typeof href === "string") {
							return (
								<Menu.Link
									key={ index }
									leftSection={ icon }
									component={ Link }
									href={ href }
								>
									{ label }
								</Menu.Link>
							)
						}

						return (
							<Menu.Item
								key={ index }
								leftSection={ icon }
								component="button"
								onClick={ onClick }
							>
								{ label }
							</Menu.Item>
						)
					}) }

					{ contextMenu?.deleteRoute && selectedRecordIds.length > 0 && <>
						<Divider />

						<Menu.Item leftSection={ <TrashIcon size={ 14 } color="red" /> } onClick={ deleteRecords }>
							{ t("common.actions.delete") }
						</Menu.Item>
					</> }

				</Menu.Dropdown>
			</Menu> }
		</Group>
	)
}
