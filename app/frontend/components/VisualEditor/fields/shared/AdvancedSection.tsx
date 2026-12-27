import clsx from "clsx"
import { type ReactNode } from "react"

import { i18n } from "@/lib/i18n"

import * as classes from "./AdvancedSection.css"

interface AdvancedSectionProps {
	children: ReactNode
	/** Opens the section when a setting inside it is in effect. */
	inUse?: boolean
}

export function AdvancedSection({ children, inUse = false }: AdvancedSectionProps) {
	return (
		<details className={ clsx(classes.advanced) } open={ inUse }>
			<summary>{ i18n.t("slides.editor.fields.advanced") }</summary>
			<div className={ clsx(classes.panel) }>{ children }</div>
		</details>
	)
}
