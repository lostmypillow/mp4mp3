import { styled } from '@mui/material/styles'
import type { ComponentPropsWithoutRef, ElementType } from 'react'

export const VisuallyHiddenInput: ElementType<ComponentPropsWithoutRef<'input'>> = styled('input')({
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
})
