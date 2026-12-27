import { Flex, type ButtonProps } from "@mantine/core"
import clsx from "clsx"
import React from "react"

import { Button, Link } from "@/components"

import { useSlotProps } from "./formFieldUtils"

export interface SubmitProps extends ButtonProps {
	children: React.ReactNode
	disabled?: boolean
	cancelRoute?: string
	ref?: React.Ref<HTMLButtonElement>
}

export function Submit({
	children,
	cancelRoute,
	disabled = false,
	style,
	ref,
	...props
}: SubmitProps) {
	const slotProps = useSlotProps()

	return (
		<Flex gap="md" className={ clsx("submit") }>
			<Button
				type="submit"
				disabled={ disabled || slotProps?.processing }
				style={ [{ flex: 1 }, style] }
				ref={ ref }
				{ ...props }
			>
				{ slotProps?.processing ? "Saving..." : children }
			</Button>
			{ cancelRoute && (
				<Link mt={ 10 } href={ cancelRoute } as="button">Cancel</Link>
			) }
		</Flex>
	)
}
