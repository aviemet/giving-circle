import { Render } from "@puckeditor/core"
import clsx from "clsx"
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text, Title } from "@/components"
import { Form } from "@/components/Form"
import { HiddenInput } from "@/components/Inputs"
import {
	memberBackground,
	memberBackgroundColor,
	memberColorScheme,
	memberTextStyle,
} from "@/components/VisualEditor/components/interaction"
import { memberPuckConfig } from "@/components/VisualEditor/config"
import { buildBackgroundImageStyle, type BackgroundValue } from "@/components/VisualEditor/fields/backgroundImage"
import { buildSpacingStyle, type BoxModelValue } from "@/components/VisualEditor/fields/spacing"
import { responseDataFrom } from "@/domains/presentation/interactions/Form/ResponseFields"
import { PresentationDataProvider } from "@/features/presentation/PresentationDataProvider"
import { Routes } from "@/lib"
import { useLayoutStore } from "@/store"
import { type Money } from "@/types"

import * as classes from "./MemberInteractForm.css"
import { MemberInteractSubmit } from "./MemberInteractSubmit"
import { pledgeFieldKeys } from "./pledgeFieldKeys"
import {
	MemberInteractionFormProvider,
	type ActiveInteractionProps,
} from "../form"
import { withMemberUiDefaults } from "../memberUi/withMemberUiDefaults"

export interface MemberInteractFormProps {
	circleSlug: string
	presentationSlug: string
	circle: Schema.CirclesPersisted
	theme?: Schema.ThemesPersisted
	presentation: Schema.PresentationsPresentation
	activeInteraction: ActiveInteractionProps
	responseData?: unknown
	availableFunds: Money | null
	availableVotes: number | null
	/** Identifies one filled-in form, so the server records it once however often it arrives. */
	submissionId: string
}

type FormPayload = {
	presentation_interaction_response: {
		submission_id: string
		response_data: Record<string, unknown>
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value)
}

function memberUiFromInteraction(activeInteraction: ActiveInteractionProps) {
	if(isRecord(activeInteraction.member_ui) && Object.keys(activeInteraction.member_ui).length > 0) {
		return activeInteraction.member_ui
	}

	return null
}

function hasMemberUiContent(memberUi: Record<string, unknown> | null): memberUi is Record<string, unknown> {
	if(memberUi === null) return false
	const content = memberUi.content
	return Array.isArray(content) && content.length > 0
}

function pageSurfaceStyle(background: BackgroundValue): CSSProperties {
	return {
		backgroundColor: memberBackgroundColor(background),
		...memberTextStyle(background),
		...buildBackgroundImageStyle(background.image),
	}
}

/** Lines the submit button up with the content above it. */
function actionsStyle(spacing: BoxModelValue | undefined): CSSProperties {
	const { marginLeft, marginRight, paddingLeft, paddingRight } = buildSpacingStyle({ spacing })

	return { marginLeft, marginRight, paddingLeft, paddingRight }
}

function MemberInteractFormInner({
	circleSlug,
	presentationSlug,
	activeInteraction,
	responseData,
	availableFunds,
	availableVotes,
	submissionId,
	memberUi,
	onSaved,
}: MemberInteractFormProps & { memberUi: Record<string, unknown>, onSaved: () => void }) {
	const { t } = useTranslation()
	const config = memberPuckConfig
	const hasExistingResponse = Object.keys(responseDataFrom(responseData)).length > 0
	const renderData = useMemo(() => withMemberUiDefaults(memberUi), [memberUi])
	// The button is disabled on the next render. This also stops a second press before that.
	const isSubmittingRef = useRef(false)

	const handleBefore = () => {
		if(isSubmittingRef.current) return false
		isSubmittingRef.current = true
		return true
	}

	const handleFinish = () => {
		isSubmittingRef.current = false
	}

	const rootProps = renderData.root?.props
	const background = memberBackground(rootProps?.background)
	const colorScheme = memberColorScheme(background)
	const setForcedColorScheme = useLayoutStore((state) => state.setForcedColorScheme)

	useLayoutEffect(() => {
		setForcedColorScheme(colorScheme)

		return () => setForcedColorScheme(undefined)
	}, [colorScheme, setForcedColorScheme])

	return (
		<MemberInteractionFormProvider
			mode="runtime"
			activeInteraction={ activeInteraction }
			responseData={ responseData }
			availableFunds={ availableFunds }
			availableVotes={ availableVotes }
		>
			<Form<FormPayload>
				action={ Routes.circlePresentationInteract(circleSlug, presentationSlug) }
				method="patch"
				className={ clsx(classes.page) }
				style={ pageSurfaceStyle(background) }
				onBefore={ handleBefore }
				onFinish={ handleFinish }
				onSuccess={ onSaved }
			>
				<HiddenInput name="presentation_interaction_response.submission_id" value={ submissionId } />
				<div className={ clsx(classes.canvas) }>
					<Render config={ config } data={ renderData } />
				</div>
				<div className={ clsx(classes.actions) } style={ actionsStyle(rootProps?.spacing) }>
					<MemberInteractSubmit>
						{ hasExistingResponse
							? t("presentations.interact.form.update")
							: t("presentations.interact.form.finalize") }
					</MemberInteractSubmit>
				</div>
			</Form>
		</MemberInteractionFormProvider>
	)
}

export function MemberInteractForm(props: MemberInteractFormProps) {
	const { t } = useTranslation()
	const { circle, presentation, theme, activeInteraction } = props
	const [savedCount, setSavedCount] = useState(0)
	const memberUi = memberUiFromInteraction(activeInteraction)

	if(!hasMemberUiContent(memberUi)) {
		return (
			<div className={ clsx(classes.page) }>
				<Stack className={ clsx(classes.shell) } gap="md">
					<Title order={ 2 }>{ activeInteraction.name }</Title>
					<Text>{ t("presentations.interact.form.unsupported") }</Text>
				</Stack>
			</div>
		)
	}

	// Every pledge is a new one, so its form starts over. Votes and allocations stay, to be updated.
	const handleSaved = () => {
		if(pledgeFieldKeys(activeInteraction).length > 0) setSavedCount((count) => count + 1)
	}

	return (
		<PresentationDataProvider value={ { circle, presentation, theme } }>
			<MemberInteractFormInner key={ savedCount } { ...props } memberUi={ memberUi } onSaved={ handleSaved } />
		</PresentationDataProvider>
	)
}
