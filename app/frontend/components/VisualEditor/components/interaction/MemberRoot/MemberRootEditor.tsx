import clsx from "clsx"

import { Box } from "@/components"

import { type MemberRootComponentProps } from "./MemberRoot"
import * as classes from "./MemberRoot.css"
import { memberBackground, memberRootSurfaceStyle } from "./memberSurface"
import { buildFlexStyle } from "../../../fields/flex"
import { fontFamilyCss } from "../../../fields/font"
import { buildSpacingStyle } from "../../../fields/spacing"
import { SlideFontFace } from "../../../lib/SlideFontFace"
import * as slideRootClasses from "../../../lib/SlideRoot/SlideRoot.css"

export function MemberRootEditor({
	children,
	title,
	background,
	flex,
	font,
	spacing,
}: MemberRootComponentProps) {
	const resolvedFontFamily = fontFamilyCss(font)

	return (
		<>
			<SlideFontFace font={ font } />
			<Box
				className={ clsx(slideRootClasses.slideRoot, slideRootClasses.slideRootEditor, classes.memberRoot) }
				data-slide-snapshot-root=""
				style={ {
					...memberRootSurfaceStyle(memberBackground(background)),
					...(resolvedFontFamily !== undefined ? { fontFamily: resolvedFontFamily } : {}),
					...buildSpacingStyle({ spacing }),
					...buildFlexStyle({ flex }),
				} }
			>
				<span className={ clsx(classes.editorHint) }>{ title || "Member screen" }</span>
				{ children }
			</Box>
		</>
	)
}
