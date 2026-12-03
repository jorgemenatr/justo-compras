import { cx } from './cx'
import { Stamp } from './Stamp'

export interface InfoBlockProps {
  name?: string
  tagline?: string
  lines?: string[]
  year?: string
  className?: string
}

const LINEAS = ['Paseo de Montejo #437', 'Mérida, Yuc 97000', '(999) 235 9053']

/** Bloque de directorio: wordmark, tagline, dirección y sello. Respeta el orden. */
export function InfoBlock({
  name = 'Justo’s',
  tagline = 'Best sandwiches in town',
  lines = LINEAS,
  year = '2020',
  className,
}: InfoBlockProps) {
  return (
    <div className={cx('js-info', className)}>
      <p className="js-info-word">{name}</p>
      <div className="js-info-tag">{tagline}</div>
      <div className="js-info-foot">
        <address className="js-info-addr">
          {lines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </address>
        <Stamp top="Est.">{year}</Stamp>
      </div>
    </div>
  )
}
