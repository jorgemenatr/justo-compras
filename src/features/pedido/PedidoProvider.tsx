import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Contexto, type PedidoContexto } from './contexto'
import type { Carrito, EntradaCarrito } from './logica'
import './pedido.css'

const clave = (userId: string) => `justos:carrito:${userId}`

function leer(userId: string | undefined): Carrito {
  if (!userId) return []
  try {
    const crudo = JSON.parse(localStorage.getItem(clave(userId)) ?? '[]')
    return Array.isArray(crudo) ? (crudo as Carrito) : []
  } catch {
    return []
  }
}

/**
 * Estado del flujo del empleado: carrito (guardado en el dispositivo por si se
 * recarga la página), búsqueda, hoja de cantidad y el aviso de "agregado".
 */
export function PedidoProvider({ children }: { children?: ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user.id
  const [carrito, setCarrito] = useState<Carrito>(() => leer(userId))
  const [q, setQ] = useState('')
  const [hoja, setHoja] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [bump, setBump] = useState(false)
  const t1 = useRef<number>(undefined)
  const t2 = useRef<number>(undefined)

  useEffect(() => {
    if (userId) localStorage.setItem(clave(userId), JSON.stringify(carrito))
  }, [userId, carrito])

  useEffect(
    () => () => {
      clearTimeout(t1.current)
      clearTimeout(t2.current)
    },
    [],
  )

  const guardar = useCallback((id: string, entrada: EntradaCarrito) => {
    setCarrito((c) => {
      const i = c.findIndex(([x]) => x === id)
      if (i < 0) return [...c, [id, entrada]]
      const copia = [...c]
      copia[i] = [id, entrada]
      return copia
    })
  }, [])

  const quitar = useCallback((id: string) => setCarrito((c) => c.filter(([x]) => x !== id)), [])
  const vaciar = useCallback(() => {
    setCarrito([])
    setQ('')
  }, [])

  const avisarAgregado = useCallback((nombre: string) => {
    setToast(nombre)
    setBump(true)
    clearTimeout(t1.current)
    clearTimeout(t2.current)
    t1.current = window.setTimeout(() => setBump(false), 600)
    t2.current = window.setTimeout(() => setToast(''), 2000)
  }, [])

  const valor = useMemo<PedidoContexto>(
    () => ({
      carrito,
      enCarrito: (id) => carrito.find(([x]) => x === id)?.[1],
      guardar,
      quitar,
      vaciar,
      q,
      setQ,
      hoja,
      abrirHoja: setHoja,
      cerrarHoja: () => setHoja(null),
      toast,
      bump,
      avisarAgregado,
    }),
    [carrito, guardar, quitar, vaciar, q, hoja, toast, bump, avisarAgregado],
  )

  return <Contexto.Provider value={valor}>{children ?? <Outlet />}</Contexto.Provider>
}
