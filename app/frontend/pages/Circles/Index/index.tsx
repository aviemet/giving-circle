import { useTranslation } from "react-i18next"

import { Container, Divider, Group, Link, Page, Section, Stack, Text, Title } from "@/components"
import { NewIcon } from "@/components/Icons"
import { LivePresentations } from "@/domains/presentations/LivePresentations"
import { CardContainer, CircleCard, NewCircleCard, ThemeCard } from "@/features/Cards"
import { Routes } from "@/lib"

const dashboardGridCols = { xs: 1, sm: 1, md: 2, lg: 2, xl: 3 } as const

interface CircleIndexProps {
	available_circles: Schema.CirclesIndex[]
	live_presentations: Schema.PresentationsLive[]
	recent_themes: Schema.ThemesDashboard[]
	can_create_circle: boolean
}

// @path: /circles
// @route: circles
const CirclesIndex = ({
	available_circles,
	live_presentations,
	recent_themes,
	can_create_circle,
}: CircleIndexProps) => {
	const { t } = useTranslation()
	const hasCircles = available_circles.length > 0

	return (
		<Page
			title={ t("circles.index.title") }
			heading={ null }
			hideNavMenu
		>
			<Section>
				<Container>
					<Stack gap="xl">
						<LivePresentations presentations={ live_presentations } />

						<Stack gap="md">
							<Group justify="space-between" align="center">
								<Title order={ 2 }>{ t("circles.index.circlesSectionTitle") }</Title>
								{ can_create_circle && (
									<Link as="button" href={ Routes.newCircle() } aria-label={ t("circles.index.newCircle") }>
										<NewIcon />
										{ t("circles.index.newCircle") }
									</Link>
								) }
							</Group>

							<Divider />

							{ hasCircles && (
								<CardContainer cols={ dashboardGridCols }>
									{ available_circles.map(circle => (
										<CircleCard key={ circle.id } circle={ circle } />
									)) }
								</CardContainer>
							) }

							{ !hasCircles && can_create_circle && (
								<CardContainer>
									<NewCircleCard />
								</CardContainer>
							) }

							{ !hasCircles && !can_create_circle && (
								<Text c="dimmed">{ t("circles.index.noCircles") }</Text>
							) }
						</Stack>

						{ recent_themes.length > 0 && (
							<Stack gap="md">
								<Title order={ 2 }>{ t("circles.index.recentThemesTitle") }</Title>

								<Divider />

								<CardContainer cols={ dashboardGridCols }>
									{ recent_themes.map(theme => (
										<ThemeCard
											key={ theme.id }
											theme={ theme }
											metaLine={ theme.circle.name }
										/>
									)) }
								</CardContainer>
							</Stack>
						) }
					</Stack>
				</Container>
			</Section>
		</Page>
	)
}

export default CirclesIndex
