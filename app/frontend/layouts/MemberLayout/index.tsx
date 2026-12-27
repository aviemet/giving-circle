import { useTranslation } from "react-i18next"

import { AppShell, Group, Link } from "@/components"
import { UserHeaderMenu } from "@/features"
import { Routes } from "@/lib"
import { useTheme } from "@/lib/hooks"

import { LayoutProps } from ".."
import { AppFooter } from "../AppLayout/AppFooter"

/** For members without a role in the circle, who have no use for the admin menus or search. */
export function MemberLayout({ children }: LayoutProps) {
	const { t } = useTranslation()
	const theme = useTheme()

	return (
		<AppShell
			header={ { height: theme.other.header.height } }
			footer={ { height: theme.other.footer.height } }
			padding="sm"
		>
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Link href={ Routes.circles() }>{ t("navigation.circles") }</Link>
					<UserHeaderMenu />
				</Group>
			</AppShell.Header>

			<AppFooter />

			<AppShell.Main>{ children }</AppShell.Main>
		</AppShell>
	)
}
