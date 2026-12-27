import { css } from "@linaria/core"

export const iterateSlot = css`
	flex: 1 1 auto;
	width: 100%;
	min-width: 0;
`

export const hint = css`
	position: absolute;
	bottom: 0;
	left: 0;
	z-index: 7;
	font-size: calc(12 * var(--chrome-px));
	opacity: 0.7;
	pointer-events: none;
`
