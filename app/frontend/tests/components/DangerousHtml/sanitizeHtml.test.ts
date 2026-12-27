import { describe, expect, test } from "vitest"

import { htmlToText, sanitizeHtml } from "@/components/DangerousHtml/sanitizeHtml"

describe("components/DangerousHtml/sanitizeHtml", () => {
	test.each([
		"<h1>Title<br>two</h1><hr>",
		"<p><strong>a</strong> <em>b</em> <u>c</u> <s>d</s></p>",
		"<ul><li>a</li><li>b</li></ul>",
		"<table><tbody><tr><td>1</td></tr></tbody></table>",
	])("keeps formatting: %s", (html) => {
		expect(sanitizeHtml(html)).toBe(html)
	})

	test.each([
		["<script>alert(1)</script>after", "after"],
		["<style>p{}</style>after", "after"],
		["<img src=\"x\" onerror=\"alert(1)\">after", "after"],
		["<iframe src=\"https://example.com\"></iframe>after", "after"],
		["<svg onload=\"alert(1)\"></svg>after", "after"],
		["<form><input><button>Go</button></form>", "Go"],
	])("removes unsafe or unsupported tags: %s", (html, expected) => {
		expect(sanitizeHtml(html)).toBe(expected)
	})

	test("removes styles, classes, handlers, data, and aria attributes", () => {
		const html = "<p style=\"position:fixed\" class=\"a\" id=\"b\" onclick=\"alert(1)\" data-a=\"1\" aria-label=\"c\">text</p>"

		expect(sanitizeHtml(html)).toBe("<p>text</p>")
	})

	test.each(["https://example.com/a", "mailto:a@example.com", "tel:+15550100", "ftp://example.com", "/themes", "page.html", "#top"])("keeps the link %s", (href) => {
		const html = `<a href="${href}" target="_blank">link</a>`
		const link = new DOMParser().parseFromString(sanitizeHtml(html), "text/html").querySelector("a")

		expect(link?.getAttribute("href")).toBe(href)
		expect(link?.getAttribute("target")).toBe("_blank")
	})

	test.each(["javascript:alert(1)", "JaVaScRiPt:alert(1)", "java\tscript:alert(1)", "data:text/html,x", "sms:1"])("removes the link target %s", (href) => {
		expect(sanitizeHtml(`<a href="${href}">link</a>`)).toBe("<a>link</a>")
	})
})

describe("components/DangerousHtml/htmlToText", () => {
	test("keeps the words, spaces blocks apart, and decodes entities", () => {
		expect(htmlToText("<p>Food &amp; <b>wa</b>ter</p><p>Shelter<br>Care</p>")).toBe("Food & water Shelter Care")
		expect(htmlToText("Plain text")).toBe("Plain text")
		expect(htmlToText("<p></p>")).toBe("")
	})
})
