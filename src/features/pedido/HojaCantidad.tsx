import { useEffect, useState } from 'react'
import { Badge, Button } from '../../components/justos'
import { usePedido } from './contexto'
import { IconoCerrar, IconoMas, IconoMenos, IconoTienda } from './Iconos'
import { cantidadValida, fmt, SIN_PROVEEDOR, type ProductoCatalogo } from './logica'

/** Bottom sheet "Cantidad y nota". Se monta solo mientras está abierta. */
export function HojaCantidad({ producto }: { producto: ProductoCatalogo }) {
  const { enCarrito, guardar, cerrarHoja, avisarAgregado } = usePedido()
  const previo = enCarrito(producto.id)
  const [qty, setQty] = useState(previo?.qty ?? '')
  const [note, setNote] = useState(previo?.note ?? '')
  const [tried, setTried] = useState(false)

  const qn = parseFloat(qty)
  const qOk = cantidadValida(qty) !== null
  const qtyErr = tried && !qOk

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cerrarHoja()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cerrarHoja])

  const save = () => {
    if (!qOk) {
      setTried(true)
      return
    }
    guardar(producto.id, { qty: fmt(qn), note: note.trim() })
    cerrarHoja()
    if (!previo) avisarAgregado(producto.nombre)
  }

  return (
    <>
      <button type="button" className="fade jp-scrim" onClick={cerrarHoja} aria-label="Cerrar" />
      <div className="sheet jp-sheet" role="dialog" aria-modal="true" aria-label={`Cantidad de ${producto.nombre}`}>
        <span className="jp-grab" />
        <div className="jp-sheet-top">
          <div className="jp-sheet-titles">
            <Badge tone="blue">{producto.categoria ?? ''}</Badge>
            <h2 className="disp jp-sheet-name">{producto.nombre}</h2>
          </div>
          <button type="button" className="icb jp-close" onClick={cerrarHoja} aria-label="Cerrar">
            <IconoCerrar />
          </button>
        </div>
        <div className="jp-supplier">
          <IconoTienda size={22} />
          <div>
            <div className="lbl jp-supplier-label">Se compra usualmente en</div>
            <div className="jp-supplier-name">{producto.proveedor?.nombre ?? SIN_PROVEEDOR}</div>
          </div>
        </div>
        <div className="jp-field">
          <label className="lbl jp-qty-label" htmlFor="qty">
            Cantidad <span className="jp-danger">· obligatoria</span>
          </label>
          <div className="jp-qty-row">
            <button
              type="button"
              className="icb jp-step jp-step-minus"
              onClick={() => setQty(fmt(Math.max(0, (qn || 0) - producto.paso)))}
              aria-label="Menos"
            >
              <IconoMenos />
            </button>
            <div className="jp-qty-wrap">
              <input
                id="qty"
                className={qtyErr ? 'inp err jp-qty-input' : 'inp jp-qty-input'}
                type="number"
                inputMode="decimal"
                min="0"
                step={producto.paso}
                placeholder="0"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                aria-invalid={qtyErr || undefined}
                aria-describedby={qtyErr ? 'qty-err' : undefined}
              />
              <span className="jp-qty-unit">{producto.unidad}</span>
            </div>
            <button
              type="button"
              className="icb jp-step jp-step-plus"
              onClick={() => setQty(fmt((qn || 0) + producto.paso))}
              aria-label="Más"
            >
              <IconoMas />
            </button>
          </div>
          {qtyErr && (
            <p id="qty-err" className="jp-qty-error">
              Indica cuánto necesitas para poder guardar.
            </p>
          )}
        </div>
        <div className="jp-field">
          <label className="lbl jp-field-label" htmlFor="nt">
            Nota (opcional)
          </label>
          <textarea
            id="nt"
            className="inp jp-note"
            rows={2}
            maxLength={200}
            placeholder="Ej. bien maduros, para salsa"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <Button className="js-full" onClick={save}>
          {previo ? 'Actualizar' : 'Guardar en carrito'}
        </Button>
      </div>
    </>
  )
}
