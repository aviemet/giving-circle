import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { CurrencyInput, Textarea, TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib/http"

type ThemeFormData = {
	theme: Schema.ThemesFormData
}

export interface ThemeFormProps {
	to: string
	method?: HTTPVerb
	theme: Schema.ThemesFormData
}

export function ThemeForm({ to, method = "post", theme }: ThemeFormProps) {
	const { t } = useTranslation()

	return (
		<Form<ThemeFormData>
			action={ to }
			initialData={ { theme } }
			method={ method }
		>
			<Grid>
				<Grid.Col>
					<TextInput name="theme.name" label={ t("themes.form.name") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="theme.heading" label={ t("themes.form.heading") } />
				</Grid.Col>
				<Grid.Col>
					<Textarea name="theme.description" label={ t("themes.form.description") } />
				</Grid.Col>
				<Grid.Col>
					<CurrencyInput
						name="theme.funding_goal"
						label={ t("themes.form.funding_goal") }
						description={ t("themes.form.funding_goal_help") }
						min={ 0 }
						decimalScale={ 2 }
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ theme.id ? t("themes.form.update") : t("themes.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
