import { type Config } from "@puckeditor/core"

import {
	containerConfig,
	gridConfig,
	headingConfig,
	headingDefaultProps,
	textConfig,
	textDefaultProps,
} from "@/components/VisualEditor/components"
import {
	interactionBooleanInputConfig,
	interactionOrgMoneyMapConfig,
	interactionOrgReferenceConfig,
	memberBackground,
	memberRootDefaultProps,
	memberRootFields,
	MemberRoot,
	type MemberPuckComponentProps,
	type MemberRootProps,
} from "@/components/VisualEditor/components/interaction"
import { defaultTextFontValue } from "@/components/VisualEditor/fields"
import { i18n } from "@/lib/i18n"

export type MemberEditorConfig = Config<{
	components: MemberPuckComponentProps
	root: MemberRootProps
	categories: ["layout", "inputs"]
}>

/** Slides start with white text. Member screens leave the color out, so text contrasts with the background. */
const memberHeadingConfig: typeof headingConfig = {
	...headingConfig,
	defaultProps: {
		...headingDefaultProps,
		font: defaultTextFontValue({ color: "", sizePreset: "auto" }),
	},
}

const memberTextConfig: typeof textConfig = {
	...textConfig,
	defaultProps: {
		...textDefaultProps,
		font: defaultTextFontValue({ color: "", sizePreset: "xl" }),
	},
}

export const memberPuckOverrides: MemberEditorConfig = {
	root: {
		inline: true,
		fields: memberRootFields,
		defaultProps: memberRootDefaultProps,
		resolveData: ({ props }) => {
			if(props === undefined) {
				return {}
			}

			return {
				props: {
					...props,
					background: memberBackground(props.background),
				},
			}
		},
		render: (props) => <MemberRoot { ...props } />,
	},
	components: {
		Heading: memberHeadingConfig,
		Text: memberTextConfig,
		Container: containerConfig,
		Grid: gridConfig,
		InteractionOrgMoneyMap: interactionOrgMoneyMapConfig,
		InteractionBooleanInput: interactionBooleanInputConfig,
		InteractionOrgReference: interactionOrgReferenceConfig,
	},
	categories: {
		layout: {
			title: i18n.t("presentations.interactions.member_ui.categories.layout"),
			components: ["Container", "Grid", "Heading", "Text"],
		},
		inputs: {
			title: i18n.t("presentations.interactions.member_ui.categories.inputs"),
			components: ["InteractionOrgMoneyMap", "InteractionBooleanInput", "InteractionOrgReference"],
		},
	},
}
