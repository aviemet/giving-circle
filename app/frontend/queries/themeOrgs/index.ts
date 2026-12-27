import { useMutation } from "@tanstack/react-query"
import axios from "axios"

import { exclude, Routes } from "@/lib"

import { type ReactMutationFunction } from ".."

export const useFindOrgMatches: ReactMutationFunction<
	Schema.OrgsImportMatch[],
	{ names: string[] },
	{ circleSlug: string, themeSlug: string }
> = (options) => {
	const { circleSlug, themeSlug } = options.params

	return useMutation({
		mutationFn: async ({ names }) => {
			const res = await axios.post<Schema.OrgsImportMatch[]>(
				Routes.apiCircleThemeOrgMatches(circleSlug, themeSlug),
				{ orgs: names.map((name) => ({ name })) },
			)

			return res.data
		},
		mutationKey: ["theme", themeSlug, "orgMatches"],
		...exclude(options, "params"),
	})
}
