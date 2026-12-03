import { useNavigate } from 'react-router'
import { Button } from '../../components/justos'
import { useEnviarPedido } from '../../hooks/usePedido'
import { usePedido } from './contexto'
import { HojaCantidad } from './HojaCantidad'
import { IconoAtras, IconoBasura, IconoEditar, IconoTienda } from './Iconos'
import { agruparCarrito, resumenCarrito, resumenEnviado } from './logica'
import { useCatalogoIndexado } from './useCatalogoIndexado'

export type EstadoEnviado = { resumen: string }

/** Flujo 1 · 5 — Tu orden, agrupada por proveedor. */
export function CarritoPage() {
  const navigate = useNavigate()
  const { quitar, vaciar, hoja, abrirHoja } = usePedido()
  const { catalogo, porId, carrito } = useCatalogoIndexado()
  const enviar = useEnviarPedido()

  const groups = agruparCarrito(carrito, porId)
  const count = carrito.length
  const cartEmpty = count === 0
  const goSearch = () => navigate('/pedido')
  const sp = hoja ? porId.get(hoja) : undefined

  const send = () => {
    if (!count || enviar.isPending) return
    const resumen = resumenEnviado(count, groups.length)
    enviar.mutate(carrito, {
      onSuccess: () => {
        vaciar()
        navigate('/pedido/enviado', { replace: true, state: { resumen } satisfies EstadoEnviado })
      },
    })
  }

  return (
    <div className="jp-frame">
      <div className="jp-cart-head">
        <button type="button" className="icb" onClick={goSearch} aria-label="Volver a buscar">
          <IconoAtras />
        </button>
        <div>
          <div className="disp jp-screen-title">Tu orden</div>
          <div className="lbl jp-hello">{resumenCarrito(count, groups.length)}</div>
        </div>
      </div>

      <div className="jp-cart-body">
        {groups.map((g) => (
          <section key={g.proveedor} className="jp-group">
            <div className="lbl jp-group-label">
              <IconoTienda />
              {g.proveedor}
            </div>
            <div className="jp-group-box">
              {g.items.map(({ producto: p, entrada: e }) => (
                <div key={p.id} className="jp-row">
                  <div className="jp-row-main">
                    <span className="disp jp-row-name">{p.nombre}</span>
                    <span className="jp-row-qty">
                      {e.qty} {p.unidad}
                    </span>
                    {e.note && <span className="jp-row-note">“{e.note}”</span>}
                  </div>
                  <button type="button" className="icb" onClick={() => abrirHoja(p.id)} aria-label={`Editar ${p.nombre}`}>
                    <IconoEditar />
                  </button>
                  <button
                    type="button"
                    className="icb jp-danger"
                    onClick={() => quitar(p.id)}
                    aria-label={`Quitar ${p.nombre}`}
                  >
                    <IconoBasura />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
        {cartEmpty && !catalogo.isPending && <p className="jp-cart-empty">Tu carrito está vacío.</p>}
      </div>

      <div className="jp-cart-bar jp-safe-bottom">
        {enviar.isError && (
          <p className="jp-error" role="alert">
            No se pudo enviar la orden. Revisa tu conexión e intenta de nuevo.
          </p>
        )}
        <Button className="js-full" disabled={cartEmpty || enviar.isPending} onClick={send}>
          {enviar.isPending ? 'Enviando…' : 'Enviar orden'}
        </Button>
        <Button variant="secondary" className="js-full" onClick={goSearch}>
          Agregar más productos
        </Button>
      </div>

      {sp && <HojaCantidad key={sp.id} producto={sp} />}
    </div>
  )
}
