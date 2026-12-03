import type { ButtonHTMLAttributes } from 'react'
import { cx } from './cx'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'studio'
  size?: 'md' | 'sm'
}

/** Botón píldora en mono MAYÚSCULAS. `primary` = una acción principal por vista. */
export function Button({ variant = 'primary', size = 'md', className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} className={cx('js-btn', `js-btn-${variant}`, `js-btn-${size}`, className)}>
      {children}
    </button>
  )
}
