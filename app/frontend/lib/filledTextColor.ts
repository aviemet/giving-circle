import {
	defaultVariantColorsResolver,
	getPrimaryShade,
	isLightColor,
	parseThemeColor,
	type MantineTheme,
	type VariantColorsResolver,
} from "@mantine/core"

export function filledTextColorVar(color: string) {
	return `--mantine-color-${color}-filled-text`
}

/** Black or white for each theme color, whichever reads better on that color's filled shade. */
export function filledTextColorVariables(theme: MantineTheme, colorScheme: "light" | "dark"): Record<string, string> {
	const shade = getPrimaryShade(theme, colorScheme)

	return Object.fromEntries(Object.entries(theme.colors).map(([color, shades]) => [
		filledTextColorVar(color),
		isLightColor(shades[shade]) ? "var(--mantine-color-black)" : "var(--mantine-color-white)",
	]))
}

/** Mantine always puts white text on filled buttons, which is hard to read on the lighter colors. */
export const variantColorResolver: VariantColorsResolver = (input) => {
	const colors = defaultVariantColorsResolver(input)
	const parsed = parseThemeColor({ color: input.color, theme: input.theme })
	if(input.variant !== "filled" || !parsed.isThemeColor || parsed.shade !== undefined) return colors

	return { ...colors, color: `var(${filledTextColorVar(parsed.color)}, var(--mantine-color-white))` }
}
