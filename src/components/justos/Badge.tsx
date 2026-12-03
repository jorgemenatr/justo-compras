import type { ReactNode } from 'react'
import { cx } from './cx'

export interface BadgeProps {
  tone?: 'red' | 'blue' | 'pink' | 'olive'
  className?: string
  children?: ReactNode
}

/** Etiqueta corta en mono. Máximo un badge por elemento. */
export function Badge({ tone = 'red', className, children }: BadgeProps) {
  return <span className={cx('js-badge', `js-badge-${tone}`, className)}>{children}</span>
}
