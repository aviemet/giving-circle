import clsx from "clsx"

import { Box } from "@/components"
import { isFullyFunded, remainingNeed } from "@/features/presentation/values/allocatedTotals"
import { currency } from "@/lib/formatters"

import { type AllocatedTotalEntry, type BarGraphColors } from "./BarGraphAllocatedTotals"
import * as classes from "./BarGraphAllocatedTotals.css"

interface LabelColumnProps {
	entry: AllocatedTotalEntry
	colors: BarGraphColors
}

export function LabelColumn({
	entry,
	colors,
}: LabelColumnProps) {
	const fullyFunded = isFullyFunded(entry)

	return (
		<Box className={ clsx(classes.labelColumn) }>
			<Box className={ clsx(classes.orgName) } style={ { color: colors.textColor } }>
				{ entry.orgName }
			</Box>
			<Box className={ clsx(classes.needLine) } style={ { color: colors.needColor } }>
				Need: { fullyFunded
					? "--"
					: currency.compact(remainingNeed(entry))
				}
			</Box>
		</Box>
	)
}
