import clsx from "clsx"
import { cloneElement, isValidElement, type ReactNode } from "react"

import { Box, Title } from "@/components"

import { type MemberRootComponentProps } from "./MemberRoot"
import * as classes from "./MemberRoot.css"
import { memberBackground, memberRootSurfaceStyle } from "./memberSurface"
import { buildFlexStyle } from "../../../fields/flex"
import { fontFamilyCss } from "../../../fields/font"
import { buildSpacingStyle } from "../../../fields/spacing"
import { SlideFontFace } from "../../../lib/SlideFontFace"
import * as slideRootClasses from "../../../lib/SlideRoot/SlideRoot.css"

interface RootZoneChildProps {
	className?: string
}

function liveRootZone(children: ReactNode) {
	if(!isValidElement<RootZoneChildProps>(children)) {
		return children
	}

	return cloneElement(children, {
		className: clsx(children.props.className, slideRootClasses.rootZoneContents),
	})
}

export function MemberRootDisplay({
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
				className={ clsx(slideRootClasses.slideRoot, classes.memberRoot) }
				data-slide-snapshot-root=""
				style={ {
					...memberRootSurfaceStyle(memberBackground(background)),
					...(resolvedFontFamily !== undefined ? { fontFamily: resolvedFontFamily } : {}),
					...buildSpacingStyle({ spacing }),
					...buildFlexStyle({ flex }),
				} }
			>
				{ title
					? <Title order={ 2 } className={ clsx(classes.runtimeTitle) }>{ title }</Title>
					: <></>
				}

				{ liveRootZone(children) }
			</Box>
		</>
	)
}
