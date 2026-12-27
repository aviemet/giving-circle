import { useTranslation } from "react-i18next"

import { Divider, Stack, Title } from "@/components"
import { CardContainer, LivePresentationCard } from "@/features/Cards"

interface LivePresentationsProps {
	presentations: Schema.PresentationsLive[]
}

/** The running presentations a member can join. Takes no space when there are none. */
export function LivePresentations({ presentations }: LivePresentationsProps) {
	const { t } = useTranslation()

	if(presentations.length === 0) return null

	return (
		<Stack gap="md">
			<Title order={ 2 }>{ t("presentations.live.title") }</Title>

			<Divider />

			<CardContainer cols={ { xs: 1, sm: 1, md: 2, xl: 3 } }>
				{ presentations.map(presentation => (
					<LivePresentationCard key={ presentation.id } presentation={ presentation } />
				)) }
			</CardContainer>
		</Stack>
	)
}
