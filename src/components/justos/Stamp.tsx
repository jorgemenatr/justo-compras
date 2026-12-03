import type { ReactNode } from 'react'
import { cx } from './cx'

export interface StampProps {
  top?: string
  tone?: 'red' | 'blue'
  size?: 'md' | 'lg'
  className?: string
  children?: ReactNode
}

/** Sello en píldora horizontal: `EST. · 2020`. Nunca más de uno por pieza. */
export function Stamp({ top = 'Est.', tone, size, className, children = '2020' }: StampProps) {
  return (
    <span
      className={cx('js-stamp', tone === 'blue' && 'js-stamp-blue', size === 'lg' && 'js-stamp-lg', className)}
      role="img"
      aria-label={`${top} ${typeof children === 'string' || typeof children === 'number' ? children : ''}`.trim()}
    >
      <span className="js-stamp-top" aria-hidden="true">
        {top}
      </span>
      <span className="js-stamp-dot" aria-hidden="true" />
      <span className="js-stamp-main" aria-hidden="true">
        {children}
      </span>
    </span>
  )
}
