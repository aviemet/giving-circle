import { useTranslation } from "react-i18next"

import { ActionIcon, Menu } from "@/components"
import { DotsIcon, DuplicateIcon, EditIcon, MoveEarlierIcon, MoveLaterIcon, RenameIcon, TrashIcon } from "@/components/Icons"

export interface DeckSlideMenuProps {
	slideTitle: string
	editHref: string
	onRename: () => void
	onDuplicate: () => void
	onDelete: () => void
	onMoveEarlier?: () => void
	onMoveLater?: () => void
}

export function DeckSlideMenu({
	slideTitle,
	editHref,
	onRename,
	onDuplicate,
	onDelete,
	onMoveEarlier,
	onMoveLater,
}: DeckSlideMenuProps) {
	const { t } = useTranslation()

	return (
		<Menu withinPortal position="bottom-end" shadow="sm">
			<Menu.Target>
				<ActionIcon variant="subtle" color="gray" aria-label={ `${t("slides.deck.actions")}: ${slideTitle}` }>
					<DotsIcon />
				</ActionIcon>
			</Menu.Target>

			<Menu.Dropdown>
				<Menu.Link href={ editHref } leftSection={ <EditIcon /> }>{ t("slides.deck.edit") }</Menu.Link>
				<Menu.Item leftSection={ <RenameIcon /> } onClick={ onRename }>{ t("slides.deck.rename") }</Menu.Item>
				<Menu.Item leftSection={ <DuplicateIcon /> } onClick={ onDuplicate }>{ t("slides.deck.duplicate") }</Menu.Item>
				<Menu.Item leftSection={ <MoveEarlierIcon /> } disabled={ onMoveEarlier === undefined } onClick={ onMoveEarlier }>
					{ t("slides.deck.move_earlier") }
				</Menu.Item>
				<Menu.Item leftSection={ <MoveLaterIcon /> } disabled={ onMoveLater === undefined } onClick={ onMoveLater }>
					{ t("slides.deck.move_later") }
				</Menu.Item>
				<Menu.Divider />
				<Menu.Item leftSection={ <TrashIcon /> } color="red" onClick={ onDelete }>{ t("slides.deck.delete") }</Menu.Item>
			</Menu.Dropdown>
		</Menu>
	)
}
