import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../features/auth/useAuth'
import { ETIQUETA_ROL } from '../lib/tipos'
import { puedeEntrar, SECCIONES } from './permisos'

export function Layout() {
  const { perfil, cerrarSesion } = useAuth()
  const secciones = Object.values(SECCIONES).filter((s) => puedeEntrar(perfil?.rol, s))

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="py-3">
          <p className="leading-tight font-semibold">{perfil?.nombre}</p>
          <p className="text-xs text-slate-500">{perfil && ETIQUETA_ROL[perfil.rol]}</p>
        </div>
        <button
          type="button"
          onClick={cerrarSesion}
          className="rounded-lg px-3 py-2 text-sm text-slate-600 active:bg-slate-100"
        >
          Cerrar sesión
        </button>
      </header>

      <main className="flex-1 px-4 py-4">
        <Outlet />
      </main>

      {secciones.length > 1 && (
        <nav className="sticky bottom-0 grid border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]"
             style={{ gridTemplateColumns: `repeat(${secciones.length}, minmax(0, 1fr))` }}>
          {secciones.map((s) => (
            <NavLink
              key={s.ruta}
              to={s.ruta}
              end
              className={({ isActive }) =>
                `py-3 text-center text-sm font-medium ${isActive ? 'text-emerald-700' : 'text-slate-500'}`
              }
            >
              {s.etiqueta}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}
