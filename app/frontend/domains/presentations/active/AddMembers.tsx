import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { MultiSelect } from "@/components/Inputs"

interface AddMembersProps {
	href: string
	memberships: Schema.MembershipsPersisted[]
}

export function AddMembers({ href, memberships }: AddMembersProps) {
	const { t } = useTranslation()
	const [selectedIds, setSelectedIds] = useState<string[]>([])

	if(memberships.length === 0) return null

	const handleAdd = (membershipIds: string[]) => {
		router.post(href, { membership_ids: membershipIds }, {
			onSuccess: () => setSelectedIds([]),
		})
	}

	return (
		<Group align="flex-end">
			<MultiSelect
				name="membership_ids"
				label={ t("presentations.active.members.add.label") }
				options={ memberships.map((membership) => ({ value: membership.id, label: membership.name })) }
				value={ selectedIds }
				onChange={ setSelectedIds }
				searchable
				wrapper={ false }
			/>
			<Button disabled={ selectedIds.length === 0 } onClick={ () => handleAdd(selectedIds) }>
				{ t("presentations.active.members.add.submit") }
			</Button>
			<Button variant="default" onClick={ () => handleAdd(memberships.map((membership) => membership.id)) }>
				{ t("presentations.active.members.add.all") }
			</Button>
		</Group>
	)
}
