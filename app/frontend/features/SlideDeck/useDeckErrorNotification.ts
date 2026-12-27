import { showNotification } from "@mantine/notifications"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"

export function useDeckErrorNotification() {
	const { t } = useTranslation()

	return useCallback(() => {
		showNotification({ message: t("slides.deck.error"), color: "red" })
	}, [t])
}
