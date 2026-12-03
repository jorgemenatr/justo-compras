import type { ReactNode } from 'react'
import { cx } from './cx'

export interface MenuItemProps {
  name: string
  price: string
  description?: string
  badge?: ReactNode
  className?: string
}

/** Fila de menú: nombre en display, precio en mono rojo, descripción en ink-muted. */
export function MenuItem({ name, price, description, badge, className }: MenuItemProps) {
  return (
    <div className={cx('js-menu', className)}>
      <div className="js-menu-name">
        {name}
        {badge ?? null}
      </div>
      <div className="js-menu-price">{price}</div>
      {description ? <p className="js-menu-desc">{description}</p> : null}
    </div>
  )
}
