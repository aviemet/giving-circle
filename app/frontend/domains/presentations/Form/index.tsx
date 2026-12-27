import { useTranslation } from "react-i18next"

import { Grid, Text, Title } from "@/components"
import { Form, Submit } from "@/components/Form"
import { CurrencyInput, HiddenInput, NumberInput, Select, TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib/http"

export type PresentationFormData = {
	presentation: Schema.PresentationsFormData
}

export interface PresentationFormProps {
	to: string
	method?: HTTPVerb
	presentation: Schema.PresentationsFormData
	templates?: Schema.TemplatesIndex[]
}

export const PresentationForm = ({ to, method = "post", presentation, templates }: PresentationFormProps) => {
	const { t } = useTranslation()
	const isNew = !presentation.id
	const isLive = presentation.active
	const orgAmounts = presentation.presentations_orgs_attributes
	const templateOptions = (templates ?? []).map((template) => ({
		value: template.id,
		label: template.name ?? "",
	}))

	return (
		<Form<PresentationFormData>
			action={ to }
			initialData={ { presentation } }
			method={ method }
		>
			<Grid>
				<Grid.Col>
					<TextInput name="presentation.name" label={ t("presentations.form.name") } />
				</Grid.Col>

				{ !isNew && (
					<Grid.Col>
						<NumberInput
							name="presentation.settings.finalist_count"
							label={ t("presentations.form.finalist_count") }
							min={ 1 }
						/>
					</Grid.Col>
				) }

				{ !isNew && (
					<>
						<Grid.Col>
							<CurrencyInput
								name="presentation.funding_goal"
								label={ t("presentations.form.funding_goal") }
								description={ isLive ? t("presentations.form.org_amounts_locked") : t("presentations.form.funding_goal_help") }
								disabled={ isLive }
								min={ 0 }
								decimalScale={ 2 }
							/>
						</Grid.Col>

						{ orgAmounts.length > 0 && (
							<Grid.Col>
								<Title order={ 3 }>{ t("presentations.form.org_amounts") }</Title>
								<Text size="sm" c="dimmed">
									{ isLive ? t("presentations.form.org_amounts_locked") : t("presentations.form.org_amounts_help") }
								</Text>
							</Grid.Col>
						) }

						{ orgAmounts.map((orgAmount, index) => {
							const name = `presentation.presentations_orgs_attributes.${index}`

							return (
								<Grid.Col key={ orgAmount.id } span={ { base: 12, sm: 6 } }>
									<HiddenInput name={ `${name}.id` } />
									<CurrencyInput
										name={ `${name}.ask` }
										label={ orgAmount.org_name }
										disabled={ isLive }
										min={ 0 }
										decimalScale={ 2 }
									/>
								</Grid.Col>
							)
						}) }
					</>
				) }

				{ isNew && templateOptions.length > 0 && (
					<Grid.Col>
						<Select
							name="presentation.template_id"
							label={ t("presentations.form.start_from_template") }
							placeholder={ t("presentations.form.blank_presentation") }
							options={ templateOptions }
							clearable
						/>
					</Grid.Col>
				) }

				<Grid.Col>
					<Submit>
						{ presentation.id ? t("presentations.form.update") : t("presentations.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
