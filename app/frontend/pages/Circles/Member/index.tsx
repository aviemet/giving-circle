import { useTranslation } from "react-i18next"

import { Container, Divider, Page, Stack, Text, Title } from "@/components"
import { LivePresentations } from "@/domains/presentations/LivePresentations"
import { CardContainer, ThemeCard } from "@/features/Cards"
import { withLayout } from "@/lib"

interface MemberCircleProps {
	circle: Schema.CirclesPersisted
	themes: Schema.ThemesPersisted[]
	live_presentations: Schema.PresentationsLive[]
}

// @path: /:circle_slug
// @route: circle
const MemberCircle = ({ circle, themes, live_presentations }: MemberCircleProps) => {
	const { t } = useTranslation()

	return (
		<Page title={ circle.name }>
			<Container py="md">
				<Stack gap="xl">
					<Title>{ circle.name }</Title>

					<LivePresentations presentations={ live_presentations } />

					<Stack gap="md">
						<Title order={ 2 }>{ t("circles.member.themes") }</Title>

						<Divider />

						{ themes.length === 0 && <Text c="dimmed">{ t("circles.member.noThemes") }</Text> }

						<CardContainer cols={ { xs: 1, sm: 1, md: 2, xl: 3 } }>
							{ themes.map(theme => <ThemeCard key={ theme.id } theme={ theme } />) }
						</CardContainer>
					</Stack>
				</Stack>
			</Container>
		</Page>
	)
}

export default withLayout(MemberCircle, "member")
