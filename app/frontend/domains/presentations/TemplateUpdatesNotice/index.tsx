import { useTranslation } from "react-i18next"

import { Alert, ButtonLink, Group, Text } from "@/components"

interface TemplateUpdatesNoticeProps {
	count: number
	href: string
}

export function TemplateUpdatesNotice({ count, href }: TemplateUpdatesNoticeProps) {
	const { t } = useTranslation()

	if(count === 0) return null

	return (
		<Alert title={ t("presentations.template_updates.available.title") } mb="md">
			<Group justify="space-between">
				<Text size="sm">
					{ count === 1
						? t("presentations.template_updates.available.body_one")
						: t("presentations.template_updates.available.body_other", { count }) }
				</Text>
				<ButtonLink size="xs" href={ href }>
					{ t("presentations.template_updates.available.review") }
				</ButtonLink>
			</Group>
		</Alert>
	)
}
