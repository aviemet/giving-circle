import { router } from "@inertiajs/react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import { useState } from "react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { AddSlideButton, DeckBuilder, SlideStrip } from "@/features/SlideDeck"
import { presentationDeck, templateDeck } from "@/queries"
import { createSlidesDeck } from "@/tests/helpers/fixtures"
import { server } from "@/tests/helpers/mockServer"
import { render } from "@/tests/helpers/utils"

const deck = templateDeck("circle-1", "night")
const intro = createSlidesDeck({ id: "1", slug: "intro", title: "Intro" })
const timer = createSlidesDeck({ id: "2", slug: "timer", title: "Timer" })
const results = createSlidesDeck({ id: "3", slug: "results", title: "Results" })

// Stands in for Inertia, which re-renders the page when its props are replaced.
function DeckPage({ view }: { view: "builder" | "strip" }) {
	const [slides, setSlides] = useState([intro, timer, results])
	vi.mocked(router.replaceProp).mockImplementation((_name, value) => {
		setSlides((current) => typeof value === "function" ? value(current, { slides: current }) : value)
	})

	if(view === "strip") return <SlideStrip deck={ deck } slides={ slides } currentSlideId="2" />

	return (
		<>
			<AddSlideButton deck={ deck } slideCount={ slides.length } />
			<DeckBuilder deck={ deck } slides={ slides } emptyText="Empty" />
		</>
	)
}

function slideTitles() {
	return screen.getAllByRole("link").map((link) => link.textContent)
}

async function chooseAction(slideTitle: string, action: string) {
	const user = userEvent.setup()
	await user.click(screen.getByRole("button", { name: `Slide actions: ${slideTitle}` }))
	await user.click(await screen.findByRole("menuitem", { name: action }))
	return user
}

describe("features/SlideDeck", () => {
	beforeEach(() => {
		vi.mocked(router.visit).mockClear()
	})

	test("moves a slide and saves the whole order", async () => {
		const saved = vi.fn()
		server.use(http.patch(deck.orderPath, async ({ request }) => {
			saved(await request.json())
			return HttpResponse.json({ slides: [] })
		}))
		render(<DeckPage view="builder" />)

		await chooseAction("Intro", "Move later")

		await waitFor(() => expect(saved).toHaveBeenCalledWith({ slide_ids: ["2", "1", "3"] }))
		expect(slideTitles()).toEqual(["Timer", "Intro", "Results"])
	})

	test("restores the order when it cannot be saved", async () => {
		server.use(http.patch(deck.orderPath, () => HttpResponse.json({}, { status: 422 })))
		render(<DeckPage view="builder" />)

		await chooseAction("Intro", "Move later")

		expect(await screen.findByText(/deck could not be updated/i)).toBeInTheDocument()
		expect(slideTitles()).toEqual(["Intro", "Timer", "Results"])
	})

	test("duplicates a slide", async () => {
		const copy = createSlidesDeck({ id: "4", slug: "intro-copy", title: "Intro copy" })
		server.use(http.post(deck.duplicatePath("intro"), () => (
			HttpResponse.json({ slides: [intro, copy, timer, results] })
		)))
		render(<DeckPage view="builder" />)

		await chooseAction("Intro", "Duplicate")

		await waitFor(() => expect(slideTitles()).toEqual(["Intro", "Intro copy", "Timer", "Results"]))
	})

	test("renames a slide and follows its new address", async () => {
		server.use(http.patch(deck.slidePath("intro"), async ({ request }) => {
			expect(await request.json()).toEqual({ slide: { title: "Welcome" } })
			return HttpResponse.json({ ...intro, slug: "welcome", title: "Welcome" })
		}))
		render(<DeckPage view="builder" />)

		const user = await chooseAction("Intro", "Rename")
		const input = await screen.findByLabelText("Title")
		await user.clear(input)
		await user.type(input, "Welcome{Enter}")

		expect(await screen.findByRole("link", { name: "Welcome" })).toHaveAttribute("href", deck.editPath("welcome"))
	})

	test("deletes a slide only after confirmation", async () => {
		const deleted = vi.fn()
		server.use(http.delete(deck.slidePath("intro"), () => {
			deleted()
			return HttpResponse.json({ slides: [timer, results] })
		}))
		render(<DeckPage view="builder" />)

		const user = await chooseAction("Intro", "Delete")
		const confirm = await screen.findByRole("button", { name: "Delete" })
		expect(deleted).not.toHaveBeenCalled()
		await user.click(confirm)

		await waitFor(() => expect(slideTitles()).toEqual(["Timer", "Results"]))
	})

	test("asks for a layout, then opens the new slide in the editor", async () => {
		server.use(http.post(deck.slidesPath, async ({ request }) => {
			expect(await request.json()).toMatchObject({ slide: { title: "Slide 4", data: { content: [{ type: "Container" }] } } })
			return HttpResponse.json(createSlidesDeck({ id: "4", slug: "slide-4", title: "Slide 4" }), { status: 201 })
		}))
		render(<DeckPage view="builder" />)

		const user = userEvent.setup()
		await user.click(screen.getByRole("button", { name: "Add slide" }))
		await user.click(await screen.findByRole("button", { name: "Blank" }, { timeout: 15000 }))

		await waitFor(() => expect(router.visit).toHaveBeenCalledWith(deck.editPath("slide-4")))
	}, 20000)

	test("shows an empty deck", () => {
		render(<DeckBuilder deck={ deck } slides={ [] } emptyText="No slides yet" />)

		expect(screen.getByText("No slides yet")).toBeInTheDocument()
	})

	test("strip links to every slide and marks the open one", () => {
		render(<DeckPage view="strip" />)

		expect(slideTitles()).toEqual(["Intro", "Timer", "Results"])
		expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Timer")
		expect(screen.getByRole("link", { name: "Results" })).toHaveAttribute("href", deck.editPath("results"))
	})

	test("template and presentation decks use their own addresses", () => {
		const presentation = presentationDeck("circle-1", "theme-1", "night")

		expect(presentation.orderPath).toBe("/api/circles/circle-1/presentations/night/slide_order")
		expect(deck.orderPath).toBe("/api/circles/circle-1/templates/night/slide_order")
	})
})
