import { useTranslation } from "react-i18next"

import { Container, Divider, Page, Stack, Text, Title } from "@/components"
import { LivePresentations } from "@/domains/presentations/LivePresentations"
import { CardContainer, MemberOrgCard } from "@/features/Cards"
import { Routes, withLayout } from "@/lib"

interface MemberThemeProps {
	theme: Schema.ThemesPersisted
	orgs: Schema.ThemesOrgsMember[]
	live_presentations: Schema.PresentationsLive[]
}

// @path: /:circle_slug/themes/:theme_slug
// @route: theme
const MemberTheme = ({ theme, orgs, live_presentations }: MemberThemeProps) => {
	const { t } = useTranslation()

	return (
		<Page
			title={ theme.name }
			breadcrumbs={ [
				{ title: t("themes.show.breadcrumbs.circles"), href: Routes.circles() },
				{ title: theme.circle.name, href: Routes.circle(theme.circle.slug) },
				{ title: theme.name, href: Routes.theme(theme.circle.slug, theme.slug) },
			] }
		>
			<Container py="md">
				<Stack gap="xl">
					<Stack gap="xs">
						<Title>{ theme.name }</Title>
						{ theme.heading && <Text size="lg">{ theme.heading }</Text> }
						{ theme.description && <Text>{ theme.description }</Text> }
					</Stack>

					<LivePresentations presentations={ live_presentations } />

					<Stack gap="md">
						<Title order={ 2 }>{ t("themes.member.organizations") }</Title>

						<Divider />

						{ orgs.length === 0 && <Text c="dimmed">{ t("themes.member.noOrganizations") }</Text> }

						<CardContainer cols={ { xs: 1, sm: 1, md: 2, xl: 3 } }>
							{ orgs.map(org => <MemberOrgCard key={ org.id } org={ org } />) }
						</CardContainer>
					</Stack>
				</Stack>
			</Container>
		</Page>
	)
}

export default withLayout(MemberTheme, "member")
