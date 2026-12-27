import { css } from "@linaria/core"

export const dragHandle = css`
	cursor: grab;
	touch-action: none;

	&:active {
		cursor: grabbing;
	}
`

export const dragging = css`
	opacity: 0.6;
`

export const strip = css`
	display: flex;
	flex-shrink: 0;
	align-items: center;
	gap: 8px;
	padding: 6px 8px;
	overflow-x: auto;
	border-top: 1px solid var(--mantine-color-default-border);
	background-color: var(--mantine-color-body);
`

export const stripItem = css`
	position: relative;
	flex: 0 0 96px;
	min-width: 0;
	overflow: hidden;
	border: 2px solid var(--mantine-color-default-border);
	border-radius: 4px;
	background-color: var(--mantine-color-default);

	&[data-current] {
		border-color: var(--mantine-primary-color-filled);
	}

	& .${ dragHandle } {
		position: absolute;
		top: 2px;
		left: 2px;
		background-color: var(--mantine-color-default);
	}
`

export const stripLink = css`
	display: block;
	color: inherit;
	text-decoration: none;
`

export const stripTitle = css`
	padding: 0 4px;
`
