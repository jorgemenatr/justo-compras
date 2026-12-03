import { createBrowserRouter, Navigate } from 'react-router'
import { UsuariosPage } from '../features/admin/UsuariosPage'
import { LoginPage } from '../features/auth/LoginPage'
import { CatalogoPage } from '../features/catalogo/CatalogoPage'
import { ListaPage } from '../features/comprador/ListaPage'
import { PedidosPage } from '../features/comprador/PedidosPage'
import { BuscarPage } from '../features/pedido/BuscarPage'
import { CarritoPage } from '../features/pedido/CarritoPage'
import { EnviadoPage } from '../features/pedido/EnviadoPage'
import { PedidoProvider } from '../features/pedido/PedidoProvider'
import { RequireAuth, RequireRol } from './guards'
import { Inicio } from './Inicio'
import { Layout } from './Layout'
import { SECCIONES } from './permisos'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      { index: true, element: <Inicio /> },
      {
        // Flujo 1 · pantallas completas, sin el menú del Layout.
        path: 'pedido',
        element: (
          <RequireRol seccion={SECCIONES.pedido}>
            <PedidoProvider />
          </RequireRol>
        ),
        children: [
          { index: true, element: <BuscarPage /> },
          { path: 'carrito', element: <CarritoPage /> },
          { path: 'enviado', element: <EnviadoPage /> },
        ],
      },
      {
        // Flujo 2 · pantallas completas.
        path: 'pedidos',
        element: <RequireRol seccion={SECCIONES.pedidos} />,
        children: [
          { index: true, element: <PedidosPage /> },
          { path: 'lista', element: <ListaPage /> },
        ],
      },
      {
        // Pantallas de admin provisionales (Tailwind) hasta rediseñarlas.
        element: <Layout />,
        children: [
          {
            path: 'catalogo',
            element: (
              <RequireRol seccion={SECCIONES.catalogo}>
                <CatalogoPage />
              </RequireRol>
            ),
          },
          {
            path: 'usuarios',
            element: (
              <RequireRol seccion={SECCIONES.usuarios}>
                <UsuariosPage />
              </RequireRol>
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
