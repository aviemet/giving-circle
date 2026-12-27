import { StateCreator } from "zustand"

import { defaultColor } from "@/lib/theme"

export interface ColorSlice {
	primaryColor: string
	setPrimaryColor: (color: string) => void
	/** Overrides the light or dark mode for the whole page, without changing the saved preference. */
	forcedColorScheme: "light" | "dark" | undefined
	setForcedColorScheme: (colorScheme: "light" | "dark" | undefined) => void
}

export const createColorSlice: StateCreator<ColorSlice> =
	(set) => ({
		primaryColor: defaultColor,

		setPrimaryColor: color => set(() => ({
			primaryColor: color,
		})),

		forcedColorScheme: undefined,

		setForcedColorScheme: colorScheme => set(() => ({
			forcedColorScheme: colorScheme,
		})),
	})
