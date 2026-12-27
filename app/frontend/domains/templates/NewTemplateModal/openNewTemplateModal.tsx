import { modals } from "@mantine/modals"

import { Form } from "@/components/Form"
import { Routes } from "@/lib"

import { NewTemplateForm, type NewTemplateFormData } from "./NewTemplateForm"

export function openNewTemplateModal(circleSlug: string) {
	modals.open({
		title: "Create New Presentation Template",
		children: (
			<Form<NewTemplateFormData>
				action={ Routes.settingsTemplates(circleSlug) }
				method="post"
				initialData={ { template: { name: "" } } }
				onSuccess={ () => modals.closeAll() }
			>
				<NewTemplateForm />
			</Form>
		),
	})
}
