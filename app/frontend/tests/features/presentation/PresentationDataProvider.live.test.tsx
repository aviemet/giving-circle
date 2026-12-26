import { router } from "@inertiajs/react"
import { act, renderHook } from "@testing-library/react"
import { type ReactNode } from "react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { PresentationDataProvider, usePresentationDataContext } from "@/features/presentation/PresentationDataProvider"
import { createCircleMock, createPresentationPresentation } from "@/tests/helpers/fixtures"

const { channel } = vi.hoisted(() => {
	const captured: { update?: (snapshot: { active_slide_id?: string, deck_version?: string }) => void } = {}
	return { channel: captured }
})

vi.mock("@/pages/Presentations/Active/useActivePresentationChannel", () => ({
	useActivePresentationChannel: (options: { onActivePresentationUpdated?: typeof channel.update }) => {
		channel.update = options.onActivePresentationUpdated
		return { switchSlide: vi.fn() }
	},
}))

const value = {
	circle: createCircleMock(),
	presentation: createPresentationPresentation({ deck_version: "current" }),
}

function renderPresentationData() {
	return renderHook(() => usePresentationDataContext(), {
		wrapper: ({ children }: { children: ReactNode }) => (
			<PresentationDataProvider value={ value }>{ children }</PresentationDataProvider>
		),
	})
}

describe("features/presentation/PresentationDataProvider live updates", () => {
	beforeEach(() => {
		vi.mocked(router.reload).mockClear()
	})

	test("adopts the live slide sent when the connection is restored", () => {
		const { result } = renderPresentationData()

		act(() => channel.update?.({ active_slide_id: "slide-9", deck_version: "current" }))

		expect(result.current.activeSlideId).toBe("slide-9")
		expect(router.reload).not.toHaveBeenCalled()
	})

	test("reloads the presentation when the deck has changed", () => {
		renderPresentationData()

		act(() => channel.update?.({ deck_version: "newer" }))

		expect(router.reload).toHaveBeenCalledWith({ only: ["presentation"] })
	})
})
