import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Card, DangerousHtml, Stack, Text } from "@/components"
import { useCurrency } from "@/lib/hooks"

import * as classes from "../Cards.css"

interface MemberOrgCardProps {
	org: Schema.ThemesOrgsMember
}

/** An organization without any admin actions. */
export function MemberOrgCard({ org }: MemberOrgCardProps) {
	const { t } = useTranslation()
	const [amount, formatter] = useCurrency({ amount: org.ask })

	return (
		<Card shadow="sm" p="xl" radius="md" withBorder>
			<Stack gap="sm">
				<Text fw={ 600 } size="lg" className={ clsx(classes.cardTitle) }>{ org.name }</Text>
				{ amount > 0 && <Text>{ t("themes.member.ask", { amount: formatter.format(amount) }) }</Text> }
				{ org.description && <DangerousHtml>{ org.description }</DangerousHtml> }
			</Stack>
		</Card>
	)
}
