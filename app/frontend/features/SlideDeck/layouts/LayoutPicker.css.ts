import { css } from "@linaria/core"

export const option = css`
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 4px;
`

export const preview = css`
	aspect-ratio: 16 / 9;
	overflow: hidden;
	border: 1px solid var(--mantine-color-default-border);
	border-radius: 4px;
	pointer-events: none;
`

// Covers the preview, so the whole tile is one button.
export const button = css`
	&::after {
		content: "";
		position: absolute;
		inset: 0;
	}

	&:hover::after,
	&:focus-visible::after {
		border: 2px solid var(--mantine-primary-color-filled);
		border-radius: 4px;
	}
`
