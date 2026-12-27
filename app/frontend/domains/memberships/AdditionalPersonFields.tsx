import { useFormField } from "@/components/Form"
import { HiddenInput } from "@/components/Inputs"

import { PersonFields } from "./PersonFields"

interface AdditionalPersonFieldsProps {
	name: string
	people: Schema.MembershipsPerson[]
}

export function AdditionalPersonFields({ name, people }: AdditionalPersonFieldsProps) {
	// Rows move up when one is removed, so the person is found by id and not by position.
	const [id] = useFormField(`${name}.id`)
	const person = people.find((candidate) => candidate.id === id)

	return (
		<>
			<HiddenInput name={ `${name}.id` } />
			<PersonFields name={ name } hasAccount={ person?.has_account ?? false } />
		</>
	)
}
