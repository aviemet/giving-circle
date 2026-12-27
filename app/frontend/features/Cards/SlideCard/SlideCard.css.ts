import { css } from "@linaria/core"

export const card = css`
	position: relative;
`

// The link covers the whole card. The controls sit above it.
export const link = css`
	min-width: 0;
	flex: 1;
	color: inherit;
	text-decoration: none;

	&::after {
		content: "";
		position: absolute;
		inset: 0;
		z-index: 1;
	}
`

export const control = css`
	position: relative;
	z-index: 2;
	display: flex;
`
