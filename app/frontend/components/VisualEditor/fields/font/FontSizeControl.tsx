import clsx from "clsx"

import { Select, TextInput } from "@/components/Inputs"
import { i18n } from "@/lib/i18n"

import {
	isFontSizeModeValue,
	isFontSizePresetValue,
	isHeadingSizePresetValue,
	type FlexibleFontSize,
	type FontSizePreset,
} from "./fontSize"
import * as classes from "./fontSizeControl.css"
import { AdvancedSection, FieldRow, IconSegmented } from "../shared"

function sizeText(key: string) {
	return i18n.t(`slides.editor.fields.font.size.${key}`)
}

interface FontSizeControlProps {
	name: string
	value: FlexibleFontSize
	onChange: (value: FlexibleFontSize) => void
	allowAuto: boolean
}

export function FontSizeControl({
	name,
	value,
	onChange,
	allowAuto,
}: FontSizeControlProps) {
	const presetOptions: { label: string, value: FontSizePreset }[] = [
		...(allowAuto ? [{ label: sizeText("presets.auto"), value: "auto" as const }] : []),
		{ label: "xs", value: "xs" },
		{ label: "sm", value: "sm" },
		{ label: "md", value: "md" },
		{ label: "lg", value: "lg" },
		{ label: "xl", value: "xl" },
		{ label: "2xl", value: "2xl" },
		{ label: "3xl", value: "3xl" },
		{ label: "4xl", value: "4xl" },
		{ label: "5xl", value: "5xl" },
		{ label: "6xl", value: "6xl" },
	]

	if(isHeadingSizePresetValue(value.preset)) {
		presetOptions.push({ label: value.preset, value: value.preset })
	}

	return (
		<div className={ clsx(classes.sizeStack) }>
			{ value.mode === "preset" && (
				<FieldRow label={ sizeText("labels.preset") }>
					<Select
						wrapper={ false }
						name={ `${name}.preset` }
						value={ value.preset }
						options={ presetOptions }
						onChange={ (nextValue) => {
							if(nextValue && isFontSizePresetValue(nextValue)) {
								onChange({
									...value,
									preset: nextValue,
								})
							}
						} }
					/>
				</FieldRow>
			) }

			<AdvancedSection inUse={ value.mode !== "preset" }>
				<FieldRow
					label={ sizeText("labels.mode") }
					tooltip={ sizeText("hints.mode") }
				>
					<IconSegmented
						name={ `${name}.mode` }
						value={ value.mode }
						options={ [
							{
								value: "preset",
								label: sizeText("modes.preset"),
								tooltip: sizeText("mode_hints.preset"),
							},
							{
								value: "custom",
								label: sizeText("modes.custom"),
								tooltip: sizeText("mode_hints.custom"),
							},
							{
								value: "clamp",
								label: sizeText("modes.clamp"),
								tooltip: sizeText("mode_hints.clamp"),
							},
						] }
						onChange={ (nextValue) => {
							if(isFontSizeModeValue(nextValue)) {
								onChange({
									...value,
									mode: nextValue,
								})
							}
						} }
					/>
				</FieldRow>

				{ value.mode === "custom" && (
					<FieldRow
						label={ sizeText("labels.custom") }
						tooltip={ sizeText("hints.custom") }
					>
						<TextInput
							wrapper={ false }
							name={ `${name}.custom` }
							value={ value.custom }
							placeholder={ sizeText("custom_placeholder") }
							onChange={ (event) => {
								onChange({
									...value,
									custom: event.currentTarget.value,
								})
							} }
						/>
					</FieldRow>
				) }

				{ value.mode === "clamp" && (
					<>
						<FieldRow
							label={ sizeText("labels.min") }
							tooltip={ sizeText("hints.min") }
						>
							<TextInput
								wrapper={ false }
								name={ `${name}.clampMin` }
								value={ value.clampMin }
								placeholder="1rem"
								onChange={ (event) => {
									onChange({
										...value,
										clampMin: event.currentTarget.value,
									})
								} }
							/>
						</FieldRow>
						<FieldRow
							label={ sizeText("labels.preferred") }
							tooltip={ sizeText("hints.preferred") }
						>
							<TextInput
								wrapper={ false }
								name={ `${name}.clampPreferred` }
								value={ value.clampPreferred }
								placeholder="5vw"
								onChange={ (event) => {
									onChange({
										...value,
										clampPreferred: event.currentTarget.value,
									})
								} }
							/>
						</FieldRow>
						<FieldRow
							label={ sizeText("labels.max") }
							tooltip={ sizeText("hints.max") }
						>
							<TextInput
								wrapper={ false }
								name={ `${name}.clampMax` }
								value={ value.clampMax }
								placeholder="3rem"
								onChange={ (event) => {
									onChange({
										...value,
										clampMax: event.currentTarget.value,
									})
								} }
							/>
						</FieldRow>
					</>
				) }
			</AdvancedSection>
		</div>
	)
}
