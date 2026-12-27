import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit, type SubmitWith } from "@/components/Form"
import { CurrencyInput, RichText, TextInput } from "@/components/Inputs"
import { useCurrency } from "@/lib/hooks"
import { type HTTPVerb } from "@/lib/http"
import { type Money } from "@/types"

export type ThemeOrgFormData = {
	org: Schema.ThemesOrgsFormData
}

export interface ThemeOrgFormProps {
	to: string
	method?: HTTPVerb
	org: Schema.ThemesOrgsFormData
	/** The theme's goal, which applies when the org has no specific amount. */
	fundingGoal?: Money | null
	submitWith?: SubmitWith<ThemeOrgFormData>
}

export const ThemeOrgForm = ({ to, method = "post", org, fundingGoal, submitWith }: ThemeOrgFormProps) => {
	const { t } = useTranslation()
	const [goalAmount, goalFormatter] = useCurrency({ amount: fundingGoal ?? 0 })
	const hasGoal = goalAmount > 0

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
					<CurrencyInput
						name="org.ask"
						label={ t("theme_orgs.form.ask") }
						description={ hasGoal
							? t("theme_orgs.form.ask_help_goal", { goal: goalFormatter.format(goalAmount) })
							: t("theme_orgs.form.ask_help_no_goal") }
						min={ 0 }
						decimalScale={ 2 }
					/>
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
