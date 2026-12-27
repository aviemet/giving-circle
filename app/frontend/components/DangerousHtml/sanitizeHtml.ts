import DOMPurify, { type Config } from "dompurify"

// Text formatting, lists, tables, and links only. DOMPurify's own defaults also allow images, styles, forms, and SVG.
const SANITIZE_CONFIG: Config = {
	ALLOWED_TAGS: [
		"address", "article", "aside", "footer", "header", "h1", "h2", "h3", "h4", "h5", "h6", "hgroup", "main", "nav", "section",
		"blockquote", "dd", "div", "dl", "dt", "figcaption", "figure", "hr", "li", "menu", "ol", "p", "pre", "ul",
		"a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn", "em", "i", "kbd", "mark", "q",
		"rb", "rp", "rt", "rtc", "ruby", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr",
		"caption", "col", "colgroup", "table", "tbody", "td", "tfoot", "th", "thead", "tr",
	],
	ALLOWED_ATTR: ["href", "name", "target"],
	ALLOW_DATA_ATTR: false,
	ALLOW_ARIA_ATTR: false,
	// Links may be relative or use one of these schemes.
	ALLOWED_URI_REGEXP: /^(?:(?:https?|ftp|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
}

export function sanitizeHtml(html: string) {
	return DOMPurify.sanitize(html, SANITIZE_CONFIG)
}

const BLOCK_END = /<\/(?:p|div|li|h[1-6]|blockquote|td|th)>|<br\s*\/?>/gi

/** The words alone, for places that can only show or search plain text. */
export function htmlToText(html: string) {
	const { body } = new DOMParser().parseFromString(html.replace(BLOCK_END, " $&"), "text/html")

	return (body.textContent ?? "").replace(/\s+/g, " ").trim()
}
