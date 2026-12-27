import { css } from "@linaria/core"

import { SLIDE_HEIGHT, SLIDE_WIDTH } from "./stageGeometry"

export const frame = css`
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	background-color: #000;
`

/** Smaller sizes are raised so they can be read across a room. Outside a slide the theme sizes apply. */
export const stage = css`
	--mantine-font-size-xxs: 18px;
	--mantine-font-size-xs: 20px;
	--mantine-font-size-sm: 24px;
	--mantine-font-size-md: 28px;
	--mantine-font-size-lg: 32px;
	--mantine-font-size-xl: 36px;
	--slide-font-size-2xl: 42px;
	--slide-font-size-h4: 36px;
	--slide-font-size-h5: 32px;
	--slide-font-size-h6: 28px;
	position: absolute;
	top: 50%;
	left: 50%;
	width: ${ SLIDE_WIDTH }px;
	height: ${ SLIDE_HEIGHT }px;
	container-type: size;
	overflow: hidden;
	transform: translate(-50%, -50%) scale(var(--slide-scale));
`
