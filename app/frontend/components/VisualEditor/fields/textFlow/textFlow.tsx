import { Field } from "@puckeditor/core"
import clsx from "clsx"

import {
	TextNowrapIcon,
	TextWrapBalanceIcon,
	TextWrapIcon,
	TextWrapPrettyIcon,
	TextWrapStableIcon,
} from "@/components/Icons"
import { i18n } from "@/lib/i18n"

import * as classes from "./textFlow.css"
import { AdvancedSection, FieldRow, IconSegmented, PuckFieldLabel, UnitNumber } from "../shared"

export type TextWrapValue = "wrap" | "nowrap" | "balance" | "pretty" | "stable"
export type TruncateValue = "none" | "end" | "start"

export type TextFlowValue = {
	lineClamp: number
	textWrap: TextWrapValue
	truncate?: TruncateValue
}

function flowText(key: string) {
	return i18n.t(`slides.editor.fields.text_flow.${key}`)
}

function isTextWrapValue(value: string): value is TextWrapValue {
	return value === "wrap"
		|| value === "nowrap"
		|| value === "balance"
		|| value === "pretty"
		|| value === "stable"
}

function isTruncateValue(value: string): value is TruncateValue {
	return value === "none" || value === "end" || value === "start"
}

export function defaultTextFlow(includeTruncate = false): TextFlowValue {
	return {
		lineClamp: 0,
		textWrap: "wrap",
		...(includeTruncate ? { truncate: "none" as const } : {}),
	}
}

export function normalizeTextFlow(
	flow: Partial<TextFlowValue> | undefined,
	includeTruncate = false,
): TextFlowValue {
	const defaults = defaultTextFlow(includeTruncate)
	return {
		lineClamp: flow?.lineClamp ?? defaults.lineClamp,
		textWrap: flow?.textWrap ?? defaults.textWrap,
		...(includeTruncate
			? { truncate: flow?.truncate ?? defaults.truncate ?? "none" }
			: {}),
	}
}

interface TextFlowFieldControlProps {
	name: string
	value: TextFlowValue | undefined
	onChange: (value: TextFlowValue) => void
	includeTruncate: boolean
}

function TextFlowFieldControl({
	name,
	value,
	onChange,
	includeTruncate,
}: TextFlowFieldControlProps) {
	const localValue = normalizeTextFlow(value, includeTruncate)

	const updateValue = (patch: Partial<TextFlowValue>) => {
		const next = {
			...localValue,
			...patch,
		}
		onChange(next)
	}

	return (
		<div className={ clsx(classes.flowRoot) }>
			<AdvancedSection>
				<FieldRow
					label={ flowText("labels.clamp") }
					tooltip={ flowText("hints.clamp") }
				>
					<UnitNumber
						name={ `${name}.lineClamp` }
						value={ localValue.lineClamp }
						unit=""
						onChange={ (lineClamp) => updateValue({ lineClamp }) }
					/>
				</FieldRow>

				<FieldRow
					label={ flowText("labels.wrap") }
					tooltip={ flowText("hints.wrap") }
				>
					<IconSegmented
						className={ clsx(classes.wrapSegmented) }
						name={ `${name}.textWrap` }
						value={ localValue.textWrap }
						options={ [
							{
								value: "wrap",
								label: <TextWrapIcon />,
								tooltip: `${flowText("wrap.wrap")} — ${flowText("wrap_hints.wrap")}`,
							},
							{
								value: "nowrap",
								label: <TextNowrapIcon />,
								tooltip: `${flowText("wrap.nowrap")} — ${flowText("wrap_hints.nowrap")}`,
							},
							{
								value: "balance",
								label: <TextWrapBalanceIcon />,
								tooltip: `${flowText("wrap.balance")} — ${flowText("wrap_hints.balance")}`,
							},
							{
								value: "pretty",
								label: <TextWrapPrettyIcon />,
								tooltip: `${flowText("wrap.pretty")} — ${flowText("wrap_hints.pretty")}`,
							},
							{
								value: "stable",
								label: <TextWrapStableIcon />,
								tooltip: `${flowText("wrap.stable")} — ${flowText("wrap_hints.stable")}`,
							},
						] }
						onChange={ (nextValue) => {
							if(isTextWrapValue(nextValue)) {
								updateValue({ textWrap: nextValue })
							}
						} }
					/>
				</FieldRow>

				{ includeTruncate && (
					<FieldRow
						label={ flowText("labels.truncate") }
						tooltip={ flowText("hints.truncate") }
					>
						<IconSegmented
							name={ `${name}.truncate` }
							value={ localValue.truncate ?? "none" }
							options={ [
								{
									value: "none",
									label: flowText("truncate.none"),
									tooltip: flowText("truncate_hints.none"),
								},
								{
									value: "end",
									label: flowText("truncate.end"),
									tooltip: flowText("truncate_hints.end"),
								},
								{
									value: "start",
									label: flowText("truncate.start"),
									tooltip: flowText("truncate_hints.start"),
								},
							] }
							onChange={ (nextValue) => {
								if(isTruncateValue(nextValue)) {
									updateValue({ truncate: nextValue })
								}
							} }
						/>
					</FieldRow>
				) }
			</AdvancedSection>
		</div>
	)
}

function textFlowField(params: {
	includeTruncate?: boolean
} = {}): Field<TextFlowValue | undefined> {
	const includeTruncate = params.includeTruncate ?? false
	const label = flowText("label")

	return {
		type: "custom",
		label,
		render: ({ name, onChange, value }) => {
			return (
				<PuckFieldLabel label={ label }>
					<TextFlowFieldControl
						name={ name }
						value={ value }
						onChange={ onChange }
						includeTruncate={ includeTruncate }
					/>
				</PuckFieldLabel>
			)
		},
	}
}

export { textFlowField }
