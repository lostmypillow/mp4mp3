import type { ComponentPropsWithoutRef } from 'react'

export function VisuallyHiddenInput(props: ComponentPropsWithoutRef<'input'>) {
    return (
        <input
            {...props}
            style={{
                clipPath: 'inset(50%)',
                height: 1,
                overflow: 'hidden',
                position: 'absolute',
                bottom: 0,
                left: 0,
                whiteSpace: 'nowrap',
                width: 1,
                ...props.style,
            }}
        />
    )
}
