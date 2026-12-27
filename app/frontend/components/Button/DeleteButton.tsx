import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { ActionIcon } from "@/components"
import { TrashIcon } from "@/components/Icons"
import { useConfirmDelete } from "@/components/Modal"

interface DeleteButtonProps {
	href: string
	label: string
}

const DeleteButton = ({ href, label }: DeleteButtonProps) => {
	const { t } = useTranslation()
	const confirmDelete = useConfirmDelete()
	const title = t("common.confirm_delete.title", { name: label })

	const handleClick = () => {
		confirmDelete({ title, onConfirm: () => router.delete(href) })
	}

	return (
		<ActionIcon variant="subtle" color="red" aria-label={ title } onClick={ handleClick }><TrashIcon /></ActionIcon>
	)
}

export { DeleteButton }
