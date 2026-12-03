# justo-compras

Sistema de compras para un restaurante. **Lee primero `docs/especificacion.md`** (la especificación completa)
y, cuando exista, `docs/vistas.md` (Parte 2: vistas y design system).

## Estado actual
- [x] Fase 1 — rama `fase-1-base`: scaffold, Supabase, Edge Functions, login por PIN, guards por rol.
- [x] Fase 2 — rama `fase-2-export` (sale de `fase-1-base`): `src/lib/export/` con tests.
- [ ] Fase 3 — vistas (rama `claude/serene-archimedes-02czcn`, sale de `fase-2-export`). Ver `docs/vistas.md`.
  - [x] Design system portado (`src/components/justos`, `src/styles`).
  - [x] Flujo 1 · empleado (login nombre+PIN, buscar, hoja, carrito, enviado) contra Supabase.
  - [x] Flujo 2 · comprador (pedidos del día, editar/aprobar, lista de compra, terminar).
  - [ ] Exportar lista (WhatsApp/Excel). [ ] Admin.
- [ ] Fase 4 — PWA, `netlify.toml`, `keep-alive.yml`, README de setup.

Nada está mergeado a `main` todavía (cada deploy a producción en Netlify gasta créditos).

## Supabase
- Proyecto: `justo-compras`, ref `sjppyglxtpeqthuuuhgq`, región us-east-1.
- Migraciones aplicadas: `esquema`, `seguridad`, `rpcs`, `advisors`, `pedidos` (los archivos de `supabase/migrations/`).
  `pedidos` reemplazó compras/compra_items por pedidos/pedido_items (modelo del handoff de diseño).
  Cualquier cambio de esquema va como migración NUEVA, en el repo y aplicada al proyecto.
- Seed aplicado: datos de los prototipos (5 proveedores sin teléfono, 16 productos).
- Usuarios demo con PIN 123456: Ana López, Luis Pech, Marco Chan, Sofía Canul (empleados), Comprador Demo y
  Jorge Domínguez (compradores). `supabase/demo-pedidos.sql` recrea los 4 pedidos del prototipo.
- Edge Functions desplegadas: `login-pin` (verify_jwt=false; recibe `{ nombre, pin }`) y `admin-usuarios`
  (verify_jwt=true; PIN de 6 dígitos, acepta `departamento`, 409 si el nombre ya existe).
- Security advisors en cero. Volver a correrlos después de cada migración.
- Los RPC con permisos elevados viven en el schema `private` (no expuesto); en `public` solo hay wrappers
  `security invoker`. `verificar_pin` y `establecer_pin` solo los ejecuta `service_role`.
- Tras cambiar el esquema, regenera `src/lib/database.types.ts`.

## Convenciones
- UI en español de México; fechas con los helpers de `src/lib/fechas.ts` (America/Merida).
- Diseño: `docs/handoff/` es la fuente de verdad. Clases de `bundle.css` y del `<helmet>` de los prototipos se
  conservan literales; nada de Tailwind en pantallas nuevas.
- Datos con TanStack Query; las query keys están centralizadas en `src/hooks/keys.ts`.
- Roles y secciones: `src/routes/permisos.ts` es la fuente única para guards y menú.
- `excel.ts` pesa ~400 kB: impórtalo con `await import()` al exportar.
- Pruebas: `npm test`. Build: `npm run build`. Lint: `npm run lint` (oxlint).
- `.env.local` (no versionado) con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (publishable key).

## Pendientes del usuario
- Desactivar "Allow new users to sign up" en el dashboard de Supabase (Authentication).
- Crear el primer admin con `scripts/crear-admin.mjs` (necesita la service_role key; correrlo en su máquina).

## Decisiones por confirmar con el usuario
1. (Resueltas por el handoff) los checks de la lista son locales y los productos repetidos se suman.
2. Tomadas sin preguntar: catálogo en orden alfabético; "Cerrar sesión" en la pantalla de Enviado; login acepta
   el primer nombre si es único; comprador/admin también pueden hacer pedidos; `admin-usuarios` tiene `reactivar`;
   teléfono del proveedor opcional; oxlint en vez de ESLint.
