import { type SubmitEvent, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { TextInput } from "@/components/Inputs"

interface RenameSlideFormProps {
	initialTitle: string
	onSubmit: (title: string) => void
}

export function RenameSlideForm({ initialTitle, onSubmit }: RenameSlideFormProps) {
	const { t } = useTranslation()
	const [title, setTitle] = useState(initialTitle)
	const trimmedTitle = title.trim()

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if(trimmedTitle.length === 0) return

		onSubmit(trimmedTitle)
	}

	return (
		<form onSubmit={ handleSubmit }>
			<Stack>
				<TextInput
					name="title"
					label={ t("slides.deck.title") }
					data-autofocus
					value={ title }
					onChange={ (event) => setTitle(event.currentTarget.value) }
				/>
				<Group justify="flex-end">
					<Button type="submit" disabled={ trimmedTitle.length === 0 }>
						{ t("slides.deck.save") }
					</Button>
				</Group>
			</Stack>
		</form>
	)
}
