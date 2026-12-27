import {
	barGraphAllocatedTotalsConfig,
	cardConfig,
	containerConfig,
	gridConfig,
	headingConfig,
	leverageBarConfig,
	textConfig,
	timerConfig,
} from "@/components/VisualEditor/components"
import {
	defaultBackgroundValue,
	defaultTextFontValue,
	type FontSizePreset,
} from "@/components/VisualEditor/fields"
import { ITERATE_FINALIST_ORGS, ITERATE_ORGS, type IterateCollection } from "@/components/VisualEditor/fields/iterate"
import { type PuckSlideData } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { i18n } from "@/lib/i18n"

export const SLIDE_LAYOUT_KEYS = [
	"title",
	"two_columns",
	"organizations",
	"timer",
	"allocation",
	"results",
	"blank",
] as const

export type SlideLayoutKey = typeof SLIDE_LAYOUT_KEYS[number]

type Block = NonNullable<PuckSlideData["content"]>[number]

function text(key: string) {
	return i18n.t(`slides.layouts.text.${key}`)
}

function heading(id: string, title: string, sizePreset: FontSizePreset = "5xl"): Block {
	return {
		type: "Heading",
		props: {
			...headingConfig.defaultProps,
			id,
			title,
			alignment: "center",
			font: defaultTextFontValue({ sizePreset }),
		},
	}
}

function paragraph(id: string, content: string, alignment: "left" | "center"): Block {
	return {
		type: "Text",
		props: {
			...textConfig.defaultProps,
			id,
			content,
			alignment,
			font: defaultTextFontValue({ sizePreset: "3xl" }),
		},
	}
}

interface ContainerOptions {
	direction?: "row" | "column"
	centered?: boolean
	padding?: number
}

function container(id: string, content: Block[], { direction = "column", centered = false, padding = 0 }: ContainerOptions = {}): Block {
	return {
		type: "Container",
		props: {
			...containerConfig.defaultProps,
			id,
			content,
			flex: {
				...containerConfig.defaultProps?.flex,
				flexDirection: direction,
				justifyContent: centered ? "center" : "flex-start",
				gap: { amount: 48, unit: "px" },
			},
			spacing: {
				margin: { top: 0, right: 0, bottom: 0, left: 0, unit: "px" },
				padding: { top: padding, right: padding, bottom: padding, left: padding, unit: "px" },
			},
		},
	}
}

function organizationGrid(id: string, iterate: IterateCollection): Block {
	return {
		type: "Grid",
		props: {
			...gridConfig.defaultProps,
			id: `${id}-grid`,
			iterate,
			content: [{
				type: "Card",
				props: {
					...cardConfig.defaultProps,
					id: `${id}-card`,
					title: `#${iterate}[].name `,
					description: "",
					sizing: { mode: "fill", height: { amount: 9, unit: "rem" } },
					flex: {
						...cardConfig.defaultProps?.flex,
						alignItems: "center",
						justifyContent: "center",
					},
				},
			}],
		},
	}
}

function layoutContent(key: SlideLayoutKey): Block[] {
	switch(key) {
		case "title":
			return [container("title-body", [
				heading("title-heading", text("title"), "6xl"),
				paragraph("title-subtitle", text("subtitle"), "center"),
			], { centered: true, padding: 96 })]
		case "two_columns":
			return [
				heading("columns-heading", text("heading")),
				container("columns-body", [
					container("columns-left", [paragraph("columns-left-text", text("left_column"), "left")]),
					container("columns-right", [paragraph("columns-right-text", text("right_column"), "left")]),
				], { direction: "row", padding: 96 }),
			]
		case "organizations":
			return [
				heading("organizations-heading", text("organizations")),
				container("organizations-body", [organizationGrid("organizations", ITERATE_ORGS)], { padding: 64 }),
			]
		case "timer":
			return [container("timer-body", [{
				type: "Timer",
				props: {
					...timerConfig.defaultProps,
					id: "timer",
					font: defaultTextFontValue({ sizePreset: "6xl" }),
				},
			}])]
		case "allocation":
			return [container("allocation-body", [
				{
					type: "BarGraphAllocatedTotals",
					props: { ...barGraphAllocatedTotalsConfig.defaultProps, id: "allocation-graph" },
				},
				{
					type: "LeverageBar",
					props: { ...leverageBarConfig.defaultProps, id: "allocation-leverage" },
				},
			], { padding: 64 })]
		case "results":
			return [
				heading("results-heading", text("results")),
				container("results-body", [organizationGrid("results", ITERATE_FINALIST_ORGS)], { padding: 64 }),
			]
		case "blank":
			return [container("blank-body", [])]
	}
}

export function slideLayoutData(key: SlideLayoutKey): PuckSlideData {
	return {
		content: layoutContent(key),
		root: { props: { background: defaultBackgroundValue("#000000") } },
	}
}
