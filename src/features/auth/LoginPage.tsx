import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate } from 'react-router'
import { Aviso } from '../../components/ui/Aviso'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { useEmpleadosLogin } from '../../hooks/useEmpleadosLogin'
import { useAuth } from './useAuth'
import { ErrorLogin, loginConPin } from './api'
import { PinPad } from './PinPad'

type Empleado = { id: string; nombre: string }

export function LoginPage() {
  const { session } = useAuth()
  const [elegido, setElegido] = useState<Empleado | null>(null)

  if (session) return <Navigate to="/" replace />

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-8">
      <h1 className="mb-1 text-center text-2xl font-bold">Justo Compras</h1>
      {elegido ? (
        <PasoPin empleado={elegido} onCambiar={() => setElegido(null)} />
      ) : (
        <PasoNombre onElegir={setElegido} />
      )}
    </main>
  )
}

function PasoNombre({ onElegir }: { onElegir: (e: Empleado) => void }) {
  const { data, isPending, isError, refetch } = useEmpleadosLogin()

  return (
    <>
      <p className="mb-6 text-center text-slate-600">¿Quién eres?</p>
      {isPending && (
        <div className="flex justify-center py-10 text-emerald-600">
          <Spinner className="size-8" />
        </div>
      )}
      {isError && (
        <div className="space-y-3">
          <Aviso tipo="error">No se pudo cargar la lista. Revisa tu conexión.</Aviso>
          <Button variante="secundario" anchoCompleto onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      )}
      {data && data.length === 0 && (
        <Aviso>Todavía no hay usuarios. Pide a un administrador que te dé de alta.</Aviso>
      )}
      {data && data.length > 0 && (
        <ul className="grid grid-cols-2 gap-3">
          {data.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onElegir(e)}
                className="flex h-20 w-full items-center justify-center rounded-2xl bg-white px-3 text-center text-lg font-medium ring-1 ring-slate-200 active:bg-slate-100"
              >
                {e.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function PasoPin({ empleado, onCambiar }: { empleado: Empleado; onCambiar: () => void }) {
  const [pin, setPin] = useState('')
  const login = useMutation({
    mutationFn: () => loginConPin(empleado.id, pin),
    onError: () => setPin(''),
  })

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-6 flex items-center justify-center gap-2">
        <p className="text-lg">
          Hola, <span className="font-semibold">{empleado.nombre}</span>
        </p>
        <Button variante="fantasma" className="h-9 px-2 text-sm" onClick={onCambiar}>
          Cambiar
        </Button>
      </div>

      <p className="mb-4 text-center text-slate-600">Escribe tu PIN</p>

      <div className="mb-4 min-h-12">
        {login.isError && (
          <Aviso tipo="error">
            {login.error instanceof ErrorLogin ? login.error.message : 'Ocurrió un error.'}
          </Aviso>
        )}
      </div>

      <PinPad
        valor={pin}
        onCambio={(v) => {
          if (login.isError) login.reset()
          setPin(v)
        }}
        onEnviar={() => login.mutate()}
        deshabilitado={login.isPending}
      />

      {login.isPending && (
        <div className="mt-6 flex justify-center text-emerald-600">
          <Spinner />
        </div>
      )}
    </div>
  )
}
