import { type MappingItem } from "@/domains/themeOrgs/ImportMapping"

// Blank CSV cells are null, which String() would turn into the text "null".
const toText = (value: string | number | null | undefined) => value === null || value === undefined ? "" : String(value)

export const headingsMap: MappingItem[] = [
	{
		name: "name",
		label: "Name",
		forms: ["title", "org", "organization", "name", "org name", "organization name"],
		type: toText,
	},
	{
		name: "ask",
		label: "Ask",
		forms: ["ask", "amount", "request"],
		type: (val: string | number) => typeof val === "string" ? parseFloat(val.replace(/[^0-9.]/g, "")) : val,
	},
	{
		name: "description",
		label: "Description",
		forms: ["description", "desc", "about", "details", "info", "project overview"],
		type: toText,
	},
]
