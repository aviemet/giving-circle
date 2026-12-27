import { merge } from "es-toolkit/compat"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid, Title } from "@/components"
import { DynamicFields, Form, Submit } from "@/components/Form"
import { CurrencyInput, HiddenInput, Switch, TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib/http"

import { AdditionalPersonFields } from "./AdditionalPersonFields"
import { PersonFields } from "./PersonFields"

type MembershipFormData = {
	membership: Schema.MembershipsFormData
}

export interface MembershipFormProps {
	to: string
	method?: HTTPVerb
	membership: Schema.MembershipsFormData
}

export const MembershipForm = ({ to, method = "post", membership }: MembershipFormProps) => {
	const { t } = useTranslation()
	const [isActive, setIsActive] = useState(membership.active)

	return (
		<Form<MembershipFormData>
			action={ to }
			initialData={ { membership } }
			method={ method }
			// With no rows left there is nothing to submit, and the server keeps people it is not told about.
			transform={ (data) => merge({ membership: { others: [] } }, data) }
		>
			<Grid>
				<Grid.Col>
					<Title order={ 3 }>{ t("memberships.form.primary_person") }</Title>
				</Grid.Col>
				<Grid.Col>
					<PersonFields name="membership.person" hasAccount={ membership.person.has_account } />
				</Grid.Col>
				<Grid.Col>
					<DynamicFields
						basePath="membership.others"
						initialCount={ membership.others.length }
						label={ <Title order={ 3 }>{ t("memberships.form.additional_people") }</Title> }
					>
						{ (_index, name) => <AdditionalPersonFields name={ name } people={ membership.others } /> }
					</DynamicFields>
				</Grid.Col>
				<Grid.Col>
					<TextInput
						name="membership.name"
						label={ t("memberships.form.name") }
						description={ membership.id ? undefined : t("memberships.form.name_description") }
						required={ membership.id !== undefined }
					/>
				</Grid.Col>
				<Grid.Col>
					<TextInput name="membership.number" label={ t("memberships.form.number") } required />
				</Grid.Col>
				<Grid.Col>
					<CurrencyInput name="membership.funds" label={ t("memberships.form.funds") } min={ 0 } decimalScale={ 2 } />
				</Grid.Col>
				<Grid.Col>
					<HiddenInput name="membership.active" value={ String(isActive) } readOnly />
					<Switch
						label={ t("memberships.form.active") }
						checked={ isActive }
						onChange={ (event) => setIsActive(event.currentTarget.checked) }
					/>
				</Grid.Col>
				<Grid.Col>
					<Submit>
						{ membership.id ? t("memberships.form.update") : t("memberships.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
