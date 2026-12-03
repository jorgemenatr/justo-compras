import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Button } from '../../components/justos'
import { useAprobarPedido, useCambiarItem, usePedidosDelDia, useReabrirPedido } from '../../hooks/useComprador'
import { useProveedores } from '../../hooks/useCatalogo'
import { diaRelativo, horaCorta, hoyCorto } from '../../lib/fechas'
import { SECCIONES } from '../../routes/permisos'
import { useAuth } from '../auth/useAuth'
import { IconoBasura } from '../pedido/Iconos'
import { fmt, plural } from '../pedido/logica'
import { IconoChevron, IconoMasChico, IconoMenosChico } from './Iconos'
import {
  estadoTarjeta,
  etiquetaPendientes,
  siguienteCantidad,
  SIN_PROVEEDOR,
  vivos,
  type PedidoComprador,
} from './logica'
import './comprador.css'

/** Flujo 2 · 1–3 — Pedidos del día: revisar, editar y aprobar. */
export function PedidosPage() {
  const navigate = useNavigate()
  const { perfil, cerrarSesion } = useAuth()
  const pedidos = usePedidosDelDia()
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set())
  const aprobar = useAprobarPedido()
  const reabrir = useReabrirPedido()
  const cambiar = useCambiarItem()

  const lista = pedidos.data ?? []
  const n = lista.length
  const ok = lista.filter((p) => p.estado === 'aprobado').length
  const pend = n - ok
  const allOk = n > 0 && pend === 0
  const error = aprobar.isError || reabrir.isError || cambiar.isError

  const toggle = (id: string) =>
    setAbiertos((s) => {
      const c = new Set(s)
      if (c.has(id)) c.delete(id)
      else c.add(id)
      return c
    })
  const approve = (id: string) => {
    aprobar.mutate(id)
    setAbiertos((s) => {
      const c = new Set(s)
      c.delete(id)
      return c
    })
  }

  return (
    <div className="jc-frame">
      <div className="jc-head">
        <div className="jc-head-row">
          <div>
            <div className="lbl jc-muted">Comprador · Hoy, {hoyCorto()}</div>
            <h1 className="disp jc-title">Pedidos</h1>
          </div>
          <div className="jc-count">
            {ok}/{n} aprobados
          </div>
        </div>
        <div className="bar">
          <div className="jc-bar-fill" style={{ width: `${n ? (ok / n) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="jc-orders">
        {lista.map((o) => (
          <TarjetaPedido
            key={o.id}
            pedido={o}
            abierto={abiertos.has(o.id)}
            onToggle={() => toggle(o.id)}
            onAprobar={() => approve(o.id)}
            onReabrir={() => reabrir.mutate(o.id)}
            onCambiar={(itemId, cambio) => cambiar.mutate({ pedidoId: o.id, itemId, cambio })}
          />
        ))}

        {pedidos.isPending && <p className="jc-empty">Cargando pedidos…</p>}
        {pedidos.isError && (
          <p className="jc-empty jc-red">No se pudieron cargar los pedidos. Revisa tu conexión.</p>
        )}
        {pedidos.isSuccess && n === 0 && (
          <p className="jc-empty">
            No hay pedidos por revisar.
            <br />
            Cuando alguien envíe uno, aparece aquí.
          </p>
        )}

        <nav className="jc-links" aria-label="Más opciones">
          <button type="button" className="jc-link" onClick={() => navigate(SECCIONES.pedido.ruta)}>
            Hacer un pedido
          </button>
          {perfil?.rol === 'admin' && (
            <>
              <button type="button" className="jc-link" onClick={() => navigate(SECCIONES.catalogo.ruta)}>
                Catálogo
              </button>
              <button type="button" className="jc-link" onClick={() => navigate(SECCIONES.usuarios.ruta)}>
                Usuarios
              </button>
            </>
          )}
          <button type="button" className="jc-link" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </nav>
      </div>

      <div className="jc-bottom jc-safe-bottom">
        {error && (
          <p className="jc-error" role="alert">
            No se guardó el último cambio. Revisa tu conexión e intenta de nuevo.
          </p>
        )}
        <Button className="js-full" disabled={!allOk} onClick={() => navigate('/pedidos/lista')}>
          Generar lista de compra
        </Button>
        <p className="jc-caption">
          {allOk
            ? 'Todos los pedidos están aprobados.'
            : n === 0
              ? 'Todavía no hay pedidos.'
              : `Aprueba ${etiquetaPendientes(pend)} para continuar.`}
        </p>
      </div>
    </div>
  )
}

type Cambio = Parameters<ReturnType<typeof useCambiarItem>['mutate']>[0]['cambio']

function TarjetaPedido({
  pedido: o,
  abierto,
  onToggle,
  onAprobar,
  onReabrir,
  onCambiar,
}: {
  pedido: PedidoComprador
  abierto: boolean
  onToggle: () => void
  onAprobar: () => void
  onReabrir: () => void
  onCambiar: (itemId: string, cambio: Cambio) => void
}) {
  const proveedores = useProveedores()
  const status = estadoTarjeta(o)
  const editable = o.estado === 'enviado'
  const locked = !editable
  const cls = 'ord' + (abierto ? ' open' : status === 'ok' ? ' ok' : '')
  const opciones = (proveedores.data ?? []).filter((p) => p.activo)

  return (
    <article className={cls}>
      <button type="button" className="hd" onClick={onToggle} aria-expanded={abierto}>
        <span className="jc-hd-row">
          <span className="lbl jc-dept">{o.departamento ?? 'Sin departamento'}</span>
          {status === 'ok' && <Badge tone="olive">Aprobado</Badge>}
          {status === 'ed' && <Badge tone="blue">Editado</Badge>}
          {status === 'p' && <Badge tone="pink">Por revisar</Badge>}
        </span>
        <span className="jc-hd-row2">
          <span className="disp jc-user">{o.autor}</span>
          <IconoChevron arriba={abierto} />
        </span>
        <span className="jc-meta">
          <span>
            {diaRelativo(o.creado_en)} · {horaCorta(o.creado_en)}
          </span>
          <span>·</span>
          <span className="jc-meta-total">{plural(vivos(o).length, 'producto', 'productos')}</span>
        </span>
      </button>

      {abierto && (
        <div className="fade jc-body">
          {o.items.map((it) => {
            const p = it.producto
            const qtyLabel = `${fmt(it.cantidad)} ${p.unidad}`
            const live = !it.quitado
            const supNombre =
              (proveedores.data ?? []).find((x) => x.id === it.proveedor_id)?.nombre ?? SIN_PROVEEDOR
            // Si el proveedor actual está desactivado, que siga apareciendo en el select.
            const opcionesItem =
              it.proveedor_id && !opciones.some((x) => x.id === it.proveedor_id)
                ? [{ id: it.proveedor_id, nombre: supNombre }, ...opciones]
                : opciones
            return (
              <div key={it.id} className="jc-item">
                <div className="jc-item-top">
                  <div className="jc-item-main">
                    <div className={it.quitado ? 'done jc-item-name' : 'jc-item-name'}>{p.nombre}</div>
                    {it.nota && live && <div className="jc-item-note">“{it.nota}”</div>}
                  </div>
                  {live && editable && (
                    <button
                      type="button"
                      className="icb jc-red"
                      onClick={() => onCambiar(it.id, { quitado: true })}
                      aria-label={`Quitar ${p.nombre}`}
                    >
                      <IconoBasura />
                    </button>
                  )}
                  {live && locked && <span className="jc-qty">{qtyLabel}</span>}
                  {it.quitado && editable && (
                    <button type="button" className="jc-undo" onClick={() => onCambiar(it.id, { quitado: false })}>
                      Deshacer
                    </button>
                  )}
                </div>
                {live && editable && (
                  <div className="jc-edit-row">
                    <div className="jc-stepper">
                      <button
                        type="button"
                        className="icb jc-blue"
                        onClick={() => onCambiar(it.id, { cantidad: siguienteCantidad(it.cantidad, p.paso, -1) })}
                        aria-label={`Menos ${p.nombre}`}
                      >
                        <IconoMenosChico />
                      </button>
                      <span className="jc-stepper-qty">{qtyLabel}</span>
                      <button
                        type="button"
                        className="icb jc-blue"
                        onClick={() => onCambiar(it.id, { cantidad: siguienteCantidad(it.cantidad, p.paso, 1) })}
                        aria-label={`Más ${p.nombre}`}
                      >
                        <IconoMasChico />
                      </button>
                    </div>
                    <select
                      className="sel"
                      aria-label={`Proveedor de ${p.nombre}`}
                      value={it.proveedor_id ?? ''}
                      onChange={(e) => onCambiar(it.id, { proveedor_id: e.target.value || null })}
                    >
                      {!it.proveedor_id && <option value="">{SIN_PROVEEDOR}</option>}
                      {opcionesItem.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {live && locked && <div className="lbl jc-sup">{supNombre}</div>}
              </div>
            )
          })}
          <div className="jc-actions">
            {editable ? (
              <Button className="js-full" onClick={onAprobar}>
                {o.editado ? 'Aprobar con cambios' : 'Aprobar pedido'}
              </Button>
            ) : (
              <Button variant="secondary" className="js-full" onClick={onReabrir}>
                Reabrir para editar
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
