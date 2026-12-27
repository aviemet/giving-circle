import { modals } from "@mantine/modals"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"

interface ConfirmDeleteOptions {
	title: string
	body?: string
	confirmLabel?: string
	onConfirm: () => void
}

/** Every action that deletes saved data must go through this. */
export function useConfirmDelete() {
	const { t } = useTranslation()

	return useCallback(({ title, body, confirmLabel, onConfirm }: ConfirmDeleteOptions) => {
		modals.openConfirmModal({
			title,
			children: <Text>{ body ?? t("common.confirm_delete.body") }</Text>,
			labels: {
				confirm: confirmLabel ?? t("common.actions.delete"),
				cancel: t("common.actions.cancel"),
			},
			confirmProps: { color: "red" },
			onConfirm,
		})
	}, [t])
}
