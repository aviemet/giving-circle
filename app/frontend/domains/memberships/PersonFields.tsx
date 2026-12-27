import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { TextInput } from "@/components/Inputs"

interface PersonFieldsProps {
	name: string
	hasAccount: boolean
}

export function PersonFields({ name, hasAccount }: PersonFieldsProps) {
	const { t } = useTranslation()
	const description = hasAccount ? t("memberships.form.name_locked") : undefined

	return (
		<Grid>
			<Grid.Col span={ { base: 12, sm: 6 } }>
				<TextInput
					name={ `${name}.first_name` }
					label={ t("memberships.form.first_name") }
					readOnly={ hasAccount }
					description={ description }
					required
				/>
			</Grid.Col>
			<Grid.Col span={ { base: 12, sm: 6 } }>
				<TextInput
					name={ `${name}.last_name` }
					label={ t("memberships.form.last_name") }
					readOnly={ hasAccount }
					description={ description }
					required
				/>
			</Grid.Col>
		</Grid>
	)
}
