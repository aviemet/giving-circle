import { Render } from "@puckeditor/core"
import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { AsyncBoundary, SimpleGrid, UnstyledButton } from "@/components"
import { SlideStage } from "@/components/SlideStage"
import { slidePuckConfig } from "@/components/VisualEditor/config"
import { type PuckSlideData } from "@/components/VisualEditor/lib/EditorSave/editorPersistence"
import { PresentationDataProvider } from "@/features/presentation/PresentationDataProvider"
import { useMockCircle } from "@/queries"

import * as classes from "./LayoutPicker.css"
import { SLIDE_LAYOUT_KEYS, slideLayoutData } from "./slideLayouts"

interface LayoutPickerProps {
	onChoose: (data: PuckSlideData) => void
}

export default function LayoutPicker({ onChoose }: LayoutPickerProps) {
	const { t } = useTranslation()
	const { data: mockCircle } = useMockCircle()

	return (
		<AsyncBoundary isLoading={ mockCircle === undefined }>
			{ mockCircle && (
				<PresentationDataProvider
					value={ {
						circle: mockCircle,
						theme: mockCircle.themes[0],
						presentation: { name: "", orgs: mockCircle.orgs },
						isEditor: true,
					} }
				>
					<SimpleGrid cols={ { base: 1, xs: 2, md: 3 } }>
						{ SLIDE_LAYOUT_KEYS.map((key) => (
							<div key={ key } className={ clsx(classes.option) }>
								<div className={ clsx(classes.preview) } inert>
									<SlideStage>
										<Render config={ slidePuckConfig } data={ slideLayoutData(key) } metadata={ {} } />
									</SlideStage>
								</div>
								<UnstyledButton className={ clsx(classes.button) } onClick={ () => onChoose(slideLayoutData(key)) }>
									{ t(`slides.layouts.names.${key}`) }
								</UnstyledButton>
							</div>
						)) }
					</SimpleGrid>
				</PresentationDataProvider>
			) }
		</AsyncBoundary>
	)
}
