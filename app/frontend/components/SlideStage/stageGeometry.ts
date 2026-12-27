/** Every slide is laid out at this size, then scaled to fit wherever it is shown. */
export const SLIDE_WIDTH = 1920
export const SLIDE_HEIGHT = 1080

export function slideScaleToFit(width: number, height: number) {
	return Math.min(width / SLIDE_WIDTH, height / SLIDE_HEIGHT)
}

const VIEWPORT_UNIT = /(\d)(vw|vh|vmin|vmax)\b/g

const STAGE_UNITS: Record<string, string> = {
	vw: "cqw",
	vh: "cqh",
	vmin: "cqmin",
	vmax: "cqmax",
}

/**
 * Makes viewport units follow the slide instead of the browser window.
 * Outside a stage, such as on a member's phone, they still follow the window.
 */
export function toStageUnits(cssValue: string) {
	return cssValue.replace(VIEWPORT_UNIT, (_match, digit: string, unit: string) => `${digit}${STAGE_UNITS[unit]}`)
}
