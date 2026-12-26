import { router } from "@inertiajs/react"
import { modals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Button, Text } from "@/components"

interface EndPresentationButtonProps {
	href: string
}

export function EndPresentationButton({ href }: EndPresentationButtonProps) {
	const { t } = useTranslation()

	const handleClick = () => {
		modals.openConfirmModal({
			title: t("presentations.active.controls.end.title"),
			children: <Text size="sm">{ t("presentations.active.controls.end.body") }</Text>,
			labels: {
				confirm: t("presentations.active.controls.end.confirm"),
				cancel: t("presentations.active.controls.end.cancel"),
			},
			confirmProps: { color: "red" },
			onConfirm: () => router.post(href),
		})
	}

	return (
		<Button color="red" variant="light" onClick={ handleClick }>
			{ t("presentations.active.controls.end.confirm") }
		</Button>
	)
}
