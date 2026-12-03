import { useNavigate } from 'react-router'
import { Button } from '../../components/justos'
import { useAuth } from '../auth/useAuth'
import { usePedido } from './contexto'
import { HojaCantidad } from './HojaCantidad'
import { IconoBuscar, IconoCarrito, IconoPalomita } from './Iconos'
import { filtrar, plural, primerNombre } from './logica'
import { useCatalogoIndexado } from './useCatalogoIndexado'

/** Flujo 1 · 2 — Buscar ingredientes (con toast y "bump" al agregar). */
export function BuscarPage() {
  const navigate = useNavigate()
  const { perfil } = useAuth()
  const { q, setQ, enCarrito, hoja, abrirHoja, toast, bump } = usePedido()
  const { catalogo, porId, carrito } = useCatalogoIndexado()

  const count = carrito.length
  const products = filtrar(catalogo.data ?? [], q)
  const hayQ = q.trim() !== ''
  const goCart = () => navigate('/pedido/carrito')
  const sp = hoja ? porId.get(hoja) : undefined

  let resultsLabel = hayQ ? plural(products.length, 'resultado', 'resultados') : 'Todos los productos'
  if (catalogo.isPending) resultsLabel = 'Cargando productos…'

  return (
    <div className="jp-frame">
      <div className="jp-search-head">
        <div className="jp-search-top">
          <div>
            <div className="lbl jp-hello">Hola, {primerNombre(perfil?.nombre)}</div>
            <div className="disp jp-screen-title">Nuevo pedido</div>
          </div>
          <button
            type="button"
            className={bump ? 'icb bump jp-cart-btn' : 'icb jp-cart-btn'}
            onClick={goCart}
            aria-label={`Ver carrito, ${count} productos`}
          >
            <IconoCarrito />
            {count > 0 && <span className="jp-cart-count">{count}</span>}
          </button>
        </div>
        <div className="jp-search-box">
          <IconoBuscar className="jp-search-icon" />
          <label htmlFor="q" className="jp-sr">
            Buscar ingrediente
          </label>
          <input
            id="q"
            className="inp jp-search-input"
            enterKeyHint="search"
            placeholder="Tomate, cilantro, pan, harina…"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="jp-results">
        <div className="lbl jp-results-label" aria-live="polite">
          {resultsLabel}
        </div>

        {catalogo.isError ? (
          <div className="jp-empty-search">
            <p className="jp-error" style={{ textAlign: 'center' }}>
              No se pudieron cargar los productos. Revisa tu conexión.
            </p>
            <div style={{ marginTop: 16 }}>
              <Button variant="secondary" onClick={() => catalogo.refetch()}>
                Reintentar
              </Button>
            </div>
          </div>
        ) : (
          <div className="jp-grid">
            {products.map((p) => {
              const e = enCarrito(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  className={e ? 'card in' : 'card'}
                  onClick={() => abrirHoja(p.id)}
                  aria-label={p.nombre + (e ? `, en carrito: ${e.qty} ${p.unidad}` : ', agregar')}
                >
                  <span className="lbl jp-card-cat">{p.categoria}</span>
                  <span className="disp jp-card-name">{p.nombre}</span>
                  <span className="jp-card-foot">
                    <span className="jp-card-unit">por {p.unidad}</span>
                    {e ? (
                      <span className="jp-card-qty">
                        {e.qty} {p.unidad}
                      </span>
                    ) : (
                      <span className="jp-card-plus">+</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {catalogo.isSuccess && products.length === 0 && (
          <p className="jp-empty-search">
            {hayQ ? (
              <>
                No encontramos “{q}”.
                <br />
                Pídele al encargado que lo dé de alta.
              </>
            ) : (
              'Todavía no hay productos dados de alta.'
            )}
          </p>
        )}
      </div>

      {count > 0 && (
        <div className="jp-bottom-bar jp-safe-bottom">
          <Button className="js-full" onClick={goCart}>
            Ver carrito · {count}
          </Button>
        </div>
      )}

      {toast && (
        <div className="toast jp-toast" role="status">
          <span className="jp-toast-check">
            <IconoPalomita />
          </span>
          <span className="jp-toast-text">
            <b>{toast}</b> agregado al carrito
          </span>
        </div>
      )}

      {sp && <HojaCantidad key={sp.id} producto={sp} />}
    </div>
  )
}
