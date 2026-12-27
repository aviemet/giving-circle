import { router } from "@inertiajs/react"
import React, { useState, useEffect, useRef, useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Code, Dropzone, Page, Text, Title, type FileWithPath } from "@/components"
import { ImportMapping, TriggerHandle, triggerRefAction } from "@/domains/themeOrgs/ImportMapping"
import { ImportReview } from "@/domains/themeOrgs/ImportReview"
import { type Decisions } from "@/domains/themeOrgs/ImportReview/decisions"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { parseCsvFile } from "@/lib/papaParse"
import { useFindOrgMatches } from "@/queries"
import { useLayoutStore } from "@/store"

import { headingsMap } from "./headingsMap"

interface OrgsImportProps {
	theme: Schema.ThemesInertiaShare
	circle: Schema.CirclesInertiaShare
}

// @path: /:circle_slug/themes/:theme_slug/orgs/import
// @route: themeOrgsImport
const ThemeOrgsImport = ({ circle, theme }: OrgsImportProps) => {
	const { t } = useTranslation()
	const { params } = usePageProps<"themeOrgsImport">()

	const sidebarVisible = useLayoutStore((state) => state.sidebarVisible)
	const toggleSidebarOpen = useLayoutStore((state) => state.toggleSidebarOpen)
	const [displayImportTable, setDisplayImportTable] = useState(false)

	const [pendingOrgs, setPendingOrgs] = useState<Record<string, unknown>[]>([])
	const [pendingHeadings, setPendingHeadings] = useState<string[]>([])

	const [mappedOrgs, setMappedOrgs] = useState<Record<string, unknown>[]>([])
	const [matches, setMatches] = useState<Schema.OrgsImportMatch[]>([])
	const [importing, setImporting] = useState(false)
	const findOrgMatches = useFindOrgMatches({
		params: { circleSlug: params.circle_slug, themeSlug: params.theme_slug },
	})
	const reviewing = matches.length > 0

	const acceptButtonRef = useRef<TriggerHandle>(null)
	const cancelButtonRef = useRef<TriggerHandle>(null)

	const handleFileInputChange = (files: FileWithPath[]) => {
		const file = files[0]

		parseCsvFile(file, {
			onComplete: (data, headers) => {
				setPendingOrgs(data)

				if(headers) {
					setPendingHeadings(headers)
				}

				setDisplayImportTable(true)
			},
		})
	}

	useEffect(() => {
		if(displayImportTable && sidebarVisible) {
			toggleSidebarOpen(false)
		} else {
			toggleSidebarOpen(true)
		}
		// In this case, adding the extra deps causes this useEffect to malfunction
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [displayImportTable])

	const importOrgs = (data: Record<string, unknown>[]) => {
		router.post(
			Routes.themeOrgs(params.circle_slug, params.theme_slug),
			// @ts-ignore
			{ orgs: data },
			{
				onStart: () => setImporting(true),
				onFinish: () => setImporting(false),
				onSuccess: () => {
					toggleSidebarOpen(true)
				},
			},
		)
	}

	const handleMappedData = (data: Record<string, unknown>[]) => {
		if(data.length === 0) return

		setMappedOrgs(data)
		findOrgMatches.mutate({ names: data.map((row) => String(row.name ?? "")) }, {
			onSuccess: (found) => {
				if(found.length === 0) {
					importOrgs(data)
				} else {
					setMatches(found)
				}
			},
		})
	}

	const handleDecisions = (decisions: Decisions) => {
		importOrgs(mappedOrgs.map((row, i) => ({ ...row, decision: decisions[i + 1] })))
	}

	const handleCancel = () => {
		setPendingOrgs([])
		setPendingHeadings([])
		setDisplayImportTable(false)
	}

	const siteTitle = useMemo(() => {
		if(!displayImportTable || reviewing) return undefined

		return <>
			<Title>Orgs Import</Title>
			<Button loading={ findOrgMatches.isPending || importing } onClick={ () => triggerRefAction(acceptButtonRef) }>Accept</Button>
			<Button onClick={ () => triggerRefAction(cancelButtonRef) } color="red">Cancel</Button>
		</>
	}, [displayImportTable, reviewing, findOrgMatches.isPending, importing])

	return (
		<Page
			title={ t("theme_orgs.index.import_title") }
			heading={ siteTitle }
		>
			{ findOrgMatches.isError && (
				<Text role="alert" c="red">{ t("theme_orgs.import_review.check_failed") }</Text>
			) }
			{ reviewing && (
				<ImportReview
					matches={ matches }
					themeId={ theme.id }
					loading={ importing }
					onBack={ () => setMatches([]) }
					onConfirm={ handleDecisions }
				/>
			) }
			{ displayImportTable
				? (
					// Stays mounted during the review, so going back keeps the column choices.
					<Box hidden={ reviewing }>
						<ImportMapping
							headings={ pendingHeadings }
							rows={ pendingOrgs }
							mapping={ headingsMap }
							triggerAcceptRef={ acceptButtonRef }
							triggerCancelRef={ cancelButtonRef }
							onAccept={ handleMappedData }
							onCancel={ handleCancel }
						/>
					</Box>
				)
				:
				<>
					<Text mb="sm">Import a <Code>.csv</Code> file containing the nominee organization details for this theme. You can click in the space below or drag and drop the file.</Text>
					<Text mb="sm">The file should contain the organizations&apos; name, grant request amount, and an optional brief description</Text>
					<Dropzone onDrop={ handleFileInputChange } h="100%" />
				</>
			}
		</Page>
	)
}

export default ThemeOrgsImport
