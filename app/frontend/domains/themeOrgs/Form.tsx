import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit, type SubmitWith } from "@/components/Form"
import { CurrencyInput, RichText, TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib/http"

export type ThemeOrgFormData = {
	org: Schema.ThemesOrgsFormData
}

export interface ThemeOrgFormProps {
	to: string
	method?: HTTPVerb
	org: Schema.ThemesOrgsFormData
	submitWith?: SubmitWith<ThemeOrgFormData>
}

export const ThemeOrgForm = ({ to, method = "post", org, submitWith }: ThemeOrgFormProps) => {
	const { t } = useTranslation()

	return (
		<Form<ThemeOrgFormData>
			action={ to }
			initialData={ { org } }
			method={ method }
			submitWith={ submitWith }
		>
			<Grid>

				<Grid.Col>
					<TextInput name="org.name" label={ t("theme_orgs.form.name") } />
				</Grid.Col>

				<Grid.Col>
					<CurrencyInput name="org.ask" label={ t("theme_orgs.form.ask") } min={ 0 } decimalScale={ 2 } />
				</Grid.Col>

				<Grid.Col>
					<RichText name="org.description" label={ t("theme_orgs.form.description") } />
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ org.id ? t("theme_orgs.form.update") : t("theme_orgs.form.create") }
					</Submit>
				</Grid.Col>

			</Grid>
		</Form>
	)
}
