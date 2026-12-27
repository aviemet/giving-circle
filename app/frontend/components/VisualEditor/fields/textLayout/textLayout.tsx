import { Field } from "@puckeditor/core"
import clsx from "clsx"

import { i18n } from "@/lib/i18n"

import * as classes from "./textLayout.css"
import { AdvancedSection, FieldRow, IconSegmented, PuckFieldLabel } from "../shared"

export type TextLayoutValue = {
	inline: boolean
	inherit: boolean
	span: boolean
}

function layoutText(key: string) {
	return i18n.t(`slides.editor.fields.text_layout.${key}`)
}

export function defaultTextLayout(): TextLayoutValue {
	return {
		inline: false,
		inherit: false,
		span: false,
	}
}

export function normalizeTextLayout(
	layout: Partial<TextLayoutValue> | undefined,
): TextLayoutValue {
	const defaults = defaultTextLayout()
	return {
		inline: layout?.inline ?? defaults.inline,
		inherit: layout?.inherit ?? defaults.inherit,
		span: layout?.span ?? defaults.span,
	}
}

interface TextLayoutFieldControlProps {
	name: string
	value: TextLayoutValue | undefined
	onChange: (value: TextLayoutValue) => void
}

function TextLayoutFieldControl({ name, value, onChange }: TextLayoutFieldControlProps) {
	const localValue = normalizeTextLayout(value)

	const updateValue = (patch: Partial<TextLayoutValue>) => {
		const next = {
			...localValue,
			...patch,
		}
		onChange(next)
	}

	return (
		<div className={ clsx(classes.layoutRoot) }>
			<AdvancedSection>
				<FieldRow
					label={ layoutText("labels.inline") }
					tooltip={ layoutText("hints.inline") }
				>
					<IconSegmented
						className={ clsx(classes.layoutToggles) }
						name={ `${name}.inline` }
						value={ String(localValue.inline) }
						options={ [
							{
								value: "false",
								label: layoutText("boolean.off"),
								tooltip: layoutText("inline_hints.off"),
							},
							{
								value: "true",
								label: layoutText("boolean.on"),
								tooltip: layoutText("inline_hints.on"),
							},
						] }
						onChange={ (nextValue) => {
							updateValue({ inline: nextValue === "true" })
						} }
					/>
				</FieldRow>
				<FieldRow
					label={ layoutText("labels.inherit") }
					tooltip={ layoutText("hints.inherit") }
				>
					<IconSegmented
						className={ clsx(classes.layoutToggles) }
						name={ `${name}.inherit` }
						value={ String(localValue.inherit) }
						options={ [
							{
								value: "false",
								label: layoutText("boolean.off"),
								tooltip: layoutText("inherit_hints.off"),
							},
							{
								value: "true",
								label: layoutText("boolean.on"),
								tooltip: layoutText("inherit_hints.on"),
							},
						] }
						onChange={ (nextValue) => {
							updateValue({ inherit: nextValue === "true" })
						} }
					/>
				</FieldRow>
				<FieldRow
					label={ layoutText("labels.span") }
					tooltip={ layoutText("hints.span") }
				>
					<IconSegmented
						className={ clsx(classes.layoutToggles) }
						name={ `${name}.span` }
						value={ String(localValue.span) }
						options={ [
							{
								value: "false",
								label: layoutText("boolean.off"),
								tooltip: layoutText("span_hints.off"),
							},
							{
								value: "true",
								label: layoutText("boolean.on"),
								tooltip: layoutText("span_hints.on"),
							},
						] }
						onChange={ (nextValue) => {
							updateValue({ span: nextValue === "true" })
						} }
					/>
				</FieldRow>
			</AdvancedSection>
		</div>
	)
}

export function textLayoutField(): Field<TextLayoutValue | undefined> {
	const label = layoutText("label")
	return {
		type: "custom",
		label,
		render: ({ name, onChange, value }) => {
			return (
				<PuckFieldLabel label={ label }>
					<TextLayoutFieldControl
						name={ name }
						value={ value }
						onChange={ onChange }
					/>
				</PuckFieldLabel>
			)
		},
	}
}
