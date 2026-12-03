import { useLocation, useNavigate } from 'react-router'
import { Button, Stamp } from '../../components/justos'
import { useAuth } from '../auth/useAuth'
import type { EstadoEnviado } from './CarritoPage'
import { primerNombre } from './logica'

/** Flujo 1 · 6 — Orden enviada. */
export function EnviadoPage() {
  const navigate = useNavigate()
  const { perfil, cerrarSesion } = useAuth()
  const estado = useLocation().state as EstadoEnviado | null

  return (
    <div className="jp-frame">
      <div className="fade jp-sent">
        <Stamp size="lg" top="Orden">
          Enviada
        </Stamp>
        <h1 className="disp jp-sent-title">Listo, {primerNombre(perfil?.nombre)}.</h1>
        <p className="jp-sent-text">
          Enviaste {estado?.resumen ?? 'tu pedido'}. El pedido ya quedó registrado para el comprador.
        </p>
        <div className="jp-sent-cta">
          <Button className="js-full" onClick={() => navigate('/pedido', { replace: true })}>
            Nuevo pedido
          </Button>
        </div>
        {/* No está en el prototipo: hace falta para teléfonos compartidos. */}
        <button type="button" className="jp-link" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
