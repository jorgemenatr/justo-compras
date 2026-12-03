import { Navigate, useNavigate } from 'react-router'
import { Button, Stamp } from '../../components/justos'
import { usePedidosDelDia, useTerminarCompra } from '../../hooks/useComprador'
import { useProveedores } from '../../hooks/useCatalogo'
import { IconoAtras } from '../pedido/Iconos'
import { fmt } from '../pedido/logica'
import { listaDeCompra, metaLista } from './logica'
import { useChecks } from './useChecks'
import './comprador.css'

/** Flujo 2 · 4 — Lista de compra por proveedor. */
export function ListaPage() {
  const navigate = useNavigate()
  const pedidos = usePedidosDelDia()
  const proveedores = useProveedores()
  const { checked, toggle, limpiar } = useChecks()
  const terminar = useTerminarCompra()

  if (pedidos.isPending || proveedores.isPending) {
    return (
      <div className="jc-frame">
        <p className="jc-empty">Cargando lista…</p>
      </div>
    )
  }

  const aprobados = (pedidos.data ?? []).filter((p) => p.estado === 'aprobado')
  if (pedidos.isSuccess && aprobados.length === 0 && !terminar.isPending) {
    return <Navigate to="/pedidos" replace />
  }

  const groups = listaDeCompra(aprobados, proveedores.data ?? [])
  let total = 0
  let got = 0
  for (const g of groups) {
    total += g.lineas.length
    got += g.lineas.filter((l) => checked[l.clave]).length
  }
  const allGot = total > 0 && got === total

  const finish = () => {
    const msg = allGot
      ? '¿Terminar la compra? Los pedidos aprobados salen de la lista.'
      : `Faltan ${total - got} de ${total} productos por marcar. ¿Terminar la compra de todos modos?`
    if (!window.confirm(msg)) return
    terminar.mutate(
      aprobados.map((p) => p.id),
      {
        onSuccess: () => {
          limpiar()
          navigate('/pedidos', { replace: true })
        },
      },
    )
  }

  return (
    <div className="jc-frame">
      <div className="jc-list-head">
        <div className="jc-list-top">
          <button type="button" className="icb" onClick={() => navigate('/pedidos')} aria-label="Volver a pedidos">
            <IconoAtras />
          </button>
          <div className="jc-grow">
            <div className="lbl jc-muted">{metaLista(aprobados.length, groups.length)}</div>
            <h1 className="disp jc-list-title">Lista de compra</h1>
          </div>
        </div>
        <div className="jc-progress">
          <div className="bar">
            <div className="jc-bar-fill" style={{ width: `${total ? (got / total) * 100 : 0}%` }} />
          </div>
          <span className="jc-got">
            {got} de {total}
          </span>
        </div>
      </div>

      <div className="jc-list">
        {allGot && (
          <div className="fade jc-done-banner">
            <Stamp className="js-stamp-onolive" top="Compra">
              Completa
            </Stamp>
            <span className="jc-done-text">Ya tienes todo. Buen viaje de regreso.</span>
          </div>
        )}

        {groups.map((g) => {
          const gGot = g.lineas.filter((l) => checked[l.clave]).length
          const completo = gGot === g.lineas.length
          return (
            <section key={g.proveedorId ?? ''} className="jc-group">
              <div className="jc-group-head">
                <h2 className="disp jc-group-name">{g.proveedor}</h2>
                <span
                  className="jc-group-count"
                  style={{ color: completo ? 'var(--cap-olive)' : 'var(--ink-muted)' }}
                >
                  {gGot} / {g.lineas.length}
                </span>
              </div>
              <div className="jc-box">
                {g.lineas.map((l) => {
                  const on = !!checked[l.clave]
                  const qtyLabel = `${fmt(l.cantidad)} ${l.unidad}`
                  return (
                    <label key={l.clave} className="chk">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggle(l.clave)}
                        aria-label={`${l.nombre}, ${qtyLabel}`}
                      />
                      <span className={on ? 'done jc-line' : 'jc-line'}>
                        <span className="jc-line-name">{l.nombre}</span>
                        <span className="jc-line-who">Para {l.para.join(', ')}</span>
                      </span>
                      <span className={on ? 'done jc-line-qty' : 'jc-line-qty'}>{qtyLabel}</span>
                    </label>
                  )
                })}
              </div>
            </section>
          )
        })}

        {/* No está en el prototipo: cierra el ciclo (los pedidos pasan a "comprado"). */}
        <div className="jc-finish">
          {terminar.isError && (
            <p className="jc-error" role="alert">
              No se pudo terminar la compra. Revisa tu conexión e intenta de nuevo.
            </p>
          )}
          <Button
            variant={allGot ? 'primary' : 'secondary'}
            className="js-full"
            disabled={terminar.isPending}
            onClick={finish}
          >
            {terminar.isPending ? 'Terminando…' : 'Terminar compra'}
          </Button>
        </div>
      </div>
    </div>
  )
}
