import { css } from "@linaria/core"

export const sizingFieldRoot = css`
	display: flex;
	flex-direction: column;
	row-gap: var(--puck-field-section-gap, 4px);
`

export const sizingFieldSection = css`
	display: flex;
	flex-direction: column;
	row-gap: var(--puck-field-section-gap, 4px);
`

export const dimensionRow = css`
	display: grid;
	grid-template-columns: 5.5rem minmax(0, 1fr) 3.75rem;
	column-gap: 4px;
	align-items: center;
	width: 100%;
	min-width: 0;
`

export const dimensionRowLabel = css`
	font-size: var(--puck-field-prop-label-font-size, 0.625rem);
	font-weight: var(--puck-field-prop-label-font-weight, 600);
	letter-spacing: 0.01em;
	text-transform: none;
	color: var(--puck-field-prop-label-color, #d97706);
	line-height: 1;
`

export const dimensionRowUnitOnly = css`
	display: grid;
	grid-template-columns: 5.5rem 3.75rem;
	column-gap: 4px;
	align-items: center;
	width: 100%;
	min-width: 0;
`

export const fineTuneRow = css`
	display: grid;
	grid-template-columns: 5.5rem minmax(0, 1fr);
	column-gap: 4px;
	align-items: center;
	width: 100%;
	min-width: 0;
`

export const dimensionStack = css`
	display: flex;
	flex-direction: column;
	row-gap: var(--puck-field-section-gap, 4px);
	width: 100%;
	min-width: 0;
`

export const modeSegmented = css`
	width: 100%;

	& .mantine-SegmentedControl-label {
		padding-inline: 0.2rem;
		font-size: 0.6875rem;
	}
`
