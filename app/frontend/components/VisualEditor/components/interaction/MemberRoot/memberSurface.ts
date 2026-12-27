import { isLightColor } from "@mantine/core"
import { type CSSProperties } from "react"

import {
	buildBackgroundImageStyle,
	hasBackgroundColor,
	normalizeBackgroundValue,
	type BackgroundValue,
} from "../../../fields/backgroundImage"

export type MemberColorScheme = "light" | "dark"

type SurfaceStyle = CSSProperties & Record<`--${string}`, string>

/** A member screen without a color follows the member's light or dark mode. */
export function memberBackground(background: Partial<BackgroundValue> | undefined): BackgroundValue {
	return normalizeBackgroundValue({ color: "", ...background })
}

/** The scheme that stays readable on the chosen color. Undefined when no color is chosen. */
export function memberColorScheme(background: BackgroundValue): MemberColorScheme | undefined {
	const { color } = background
	if(color === undefined || !hasBackgroundColor(color)) return undefined

	return isLightColor(color) ? "light" : "dark"
}

export function memberBackgroundColor({ color }: BackgroundValue): string {
	return color !== undefined && hasBackgroundColor(color) ? color : "var(--mantine-color-body)"
}

/**
 * Black or white text for the chosen color. Dimmed text matches it, because a mid-tone
 * background leaves no room for a fainter shade.
 */
export function memberTextStyle(background: BackgroundValue): SurfaceStyle {
	const scheme = memberColorScheme(background)
	if(scheme === undefined) return {}

	const textColor = scheme === "light" ? "var(--mantine-color-black)" : "var(--mantine-color-white)"

	return {
		color: textColor,
		"--mantine-color-dimmed": textColor,
	}
}

export function memberRootSurfaceStyle(background: BackgroundValue): SurfaceStyle {
	return {
		"--puck-slide-root-bg": memberBackgroundColor(background),
		...memberTextStyle(background),
		...buildBackgroundImageStyle(background.image),
	}
}
