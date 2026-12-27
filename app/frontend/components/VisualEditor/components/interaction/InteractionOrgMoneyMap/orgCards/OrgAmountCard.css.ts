import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const card = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	padding: ${ vars.spacing.md };
	border-radius: ${ vars.radius.md };
	border: 1px solid currentColor;
	background-color: var(--mantine-primary-color-filled);
	min-height: 9.5rem;
`

export const header = css`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: ${ vars.spacing.xs };
`

export const iconButton = css`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 2.75rem;
	height: 2.75rem;
	padding: 0;
	border: 0;
	border-radius: ${ vars.radius.sm };
	background: transparent;
	color: inherit;
	cursor: pointer;

	&:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
`

export const amount = css`
	font-size: 1.75rem;
	font-weight: 700;
	line-height: 1.1;
	text-align: center;
`

export const orgName = css`
	margin-top: auto;
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	text-align: center;
	line-height: 1.3;
	overflow-wrap: anywhere;
`

export const slider = css`
	padding-inline: ${ vars.spacing.xxs };

	& .mantine-Slider-track {
		--slider-track-bg: color-mix(in srgb, currentColor 35%, transparent);
	}

	& .mantine-Slider-bar {
		background-color: currentColor;
	}

	& .mantine-Slider-thumb {
		color: inherit;
		border-color: currentColor;
		background-color: currentColor;
		width: 1.25rem;
		height: 1.25rem;
	}
`

export const numericInput = css`
	&& .mantine-NumberInput-input {
		background-color: transparent;
		border-color: currentColor;
		color: inherit;
		text-align: center;
		font-size: 1.25rem;
		font-weight: 700;
		min-height: 2.75rem;
	}

	&& .mantine-NumberInput-section {
		color: inherit;
	}
`
