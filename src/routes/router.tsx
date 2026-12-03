import { createBrowserRouter, Navigate } from 'react-router'
import { UsuariosPage } from '../features/admin/UsuariosPage'
import { LoginPage } from '../features/auth/LoginPage'
import { CatalogoPage } from '../features/catalogo/CatalogoPage'
import { ChecklistPage } from '../features/checklist/ChecklistPage'
import { CompraPage } from '../features/compra/CompraPage'
import { RequireAuth, RequireRol } from './guards'
import { Layout } from './Layout'
import { SECCIONES } from './permisos'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <CompraPage /> },
      {
        path: 'checklist',
        element: (
          <RequireRol seccion={SECCIONES.checklist}>
            <ChecklistPage />
          </RequireRol>
        ),
      },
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
  { path: '*', element: <Navigate to="/" replace /> },
])
