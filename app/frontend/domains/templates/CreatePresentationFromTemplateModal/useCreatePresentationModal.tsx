import { modals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import {
	CreatePresentationFromTemplateModalContent,
	type CreatePresentationFromTemplateModalContentProps,
} from "./CreatePresentationFromTemplateModalContent"

export function useCreatePresentationModal(props: CreatePresentationFromTemplateModalContentProps) {
	const { t } = useTranslation()

	return () => {
		modals.open({
			title: t("templates.index.createPresentationModal.title"),
			children: <CreatePresentationFromTemplateModalContent { ...props } />,
		})
	}
}
