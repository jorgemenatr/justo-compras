# Proyecto: Sistema de compras para restaurante

> Especificación original del proyecto (Parte 1). La Parte 2 (vistas y design system) va en `docs/vistas.md`.

## Contexto
App web para un restaurante. Los empleados registran durante la semana lo que hace falta comprar.
Dos veces por semana alguien "cierra la compra" y el sistema:
1. Agrupa los artículos por proveedor.
2. Genera un mensaje de WhatsApp por proveedor (link wa.me con el texto ya escrito).
3. Genera una lista con checkboxes para la persona que va a hacer las compras.
4. Exporta la compra completa a un archivo Excel (.xlsx).

No necesitamos un histórico en la base de datos: el Excel sirve como registro.
Es un sistema chico (menos de 10 usuarios) y tiene que costar $0 de infraestructura.

## Stack (ya decidido, no cambiar sin preguntar)
- **Frontend:** Vite + React + TypeScript + Tailwind CSS. SPA, mobile-first (se usa casi siempre desde el celular).
- **PWA:** manifest + service worker básico (vite-plugin-pwa) para instalarla en el celular. Sin modo offline complejo.
- **Backend:** Supabase en plan Free (Postgres + Auth + RLS + Edge Functions). No hay servidor propio.
- **Hosting:** Netlify en plan Free, con deploy desde GitHub.
- **Excel:** SheetJS instalado desde el tarball oficial (https://cdn.sheetjs.com), NO la versión vieja de npm. El archivo se genera en el navegador.
- **WhatsApp:** solo links `https://wa.me/52XXXXXXXXXX?text=...` con encodeURIComponent. Sin la API de WhatsApp Business.
- **Estado del servidor:** TanStack Query. Nada de Redux.
- **Ruteo:** React Router.
- **Idioma:** toda la UI en español de México. Zona horaria America/Merida.

## Estructura de carpetas
```
/
├─ supabase/
│  ├─ migrations/          # SQL versionado (Supabase CLI)
│  ├─ functions/
│  │  ├─ login-pin/        # valida el PIN y entrega la sesión
│  │  └─ admin-usuarios/   # alta, baja y cambio de PIN (solo admin)
│  └─ seed.sql             # proveedores/productos de ejemplo
├─ src/
│  ├─ lib/
│  │  ├─ supabase.ts       # cliente único
│  │  ├─ database.types.ts # generado con `supabase gen types`
│  │  └─ export/
│  │     ├─ agrupar.ts     # agrupa items por proveedor (función pura, testeable)
│  │     ├─ whatsapp.ts    # arma texto + URL wa.me por proveedor
│  │     └─ excel.ts       # genera el .xlsx
│  ├─ hooks/               # useCompraAbierta, useItems, useProductos, etc. (TanStack Query)
│  ├─ features/            # una carpeta por área: auth, compra, catalogo, checklist, admin
│  ├─ components/ui/       # componentes base reutilizables
│  ├─ routes/              # definición de rutas y guards por rol
│  └─ main.tsx
├─ .github/workflows/
│  └─ keep-alive.yml       # cron, ver abajo
├─ netlify.toml            # build + redirect SPA (/* → /index.html 200)
└─ .env.example            # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
```

## Modelo de datos (Postgres)
- **profiles**: id (= auth.users.id), nombre, rol ('admin' | 'empleado' | 'comprador'), activo.
- **credenciales_pin**: user_id, pin_hash (bcrypt con pgcrypto), intentos_fallidos, bloqueado_hasta.
  - Sin ninguna política RLS para clientes: solo la service_role (Edge Functions) la lee y escribe.
- **proveedores**: id, nombre, telefono_whatsapp (solo dígitos, con lada de país), activo, notas.
- **productos**: id, nombre, unidad (kg, pz, caja, litro...), proveedor_id, categoria, activo.
- **compras**: id, estado ('abierta' | 'cerrada'), creada_en, cerrada_en, cerrada_por.
  - Solo puede haber UNA compra abierta: índice único parcial `WHERE estado = 'abierta'`.
- **compra_items**: id, compra_id, producto_id (nullable), texto_libre (si el producto no está en el catálogo),
  proveedor_id (se copia del producto, editable), cantidad, unidad, nota, registrado_por, comprado (bool), creado_en.
  - CHECK: debe tener producto_id o texto_libre.

Todo con timestamps `timestamptz` y `default now()`.

## RPCs (funciones de Postgres)
- `empleados_para_login()`: ejecutable por anon. Devuelve SOLO id y nombre de los usuarios activos, para la pantalla de login.
- `obtener_o_crear_compra_abierta()`: devuelve la compra abierta y la crea si no existe.
- `cerrar_compra(compra_id)`: valida el rol, cambia el estado y la fecha, y deja lista la siguiente compra.
- `ping()`: consulta trivial a la base para el keep-alive.

## Autenticación por PIN
Los empleados ya usan PIN en el sistema de comandas del restaurante, así que el login es igual:
eligen su nombre y teclean un PIN de 4 a 6 dígitos.
- Cada empleado es un usuario real de Supabase Auth con un email sintético (ej. `emp-<uuid>@compras.local`),
  pero NUNCA se usa contraseña desde el cliente. El PIN no es el password de Auth.
- Edge Function `login-pin`: recibe user_id + PIN, revisa el bloqueo (5 intentos fallidos → 15 min),
  compara contra pin_hash, reinicia intentos y genera un magic link con la Admin API (`generateLink`),
  devolviendo solo el `hashed_token`. El cliente llama a `supabase.auth.verifyOtp({ token_hash, type: 'magiclink' })`.
- Edge Function `admin-usuarios` (solo rol admin, verificado con el JWT): crear usuario con nombre, rol y PIN,
  cambiar PIN, desactivar usuario.
- Registro público DESACTIVADO en Supabase Auth.
- La sesión se queda guardada en el dispositivo; hay botón de cerrar sesión.
- Teclado numérico grande en pantalla para el PIN.

## Seguridad (obligatorio)
- RLS activado en TODAS las tablas, sin excepción. La anon key es pública.
- Función helper `rol_actual()` (security definer, search_path fijo) que lee profiles.
- Reglas:
  - Cualquier usuario autenticado y activo puede leer el catálogo y la compra abierta.
  - Solo admin puede crear, editar o desactivar proveedores y productos.
  - Un empleado puede agregar items a la compra abierta y editar o borrar SOLO los suyos mientras siga abierta.
  - Comprador y admin pueden marcar items como comprados y cerrar la compra.
  - Nadie modifica items de una compra cerrada.
- La service_role key solo vive en las Edge Functions y en GitHub Secrets. NUNCA en el frontend ni en Netlify.
- Al terminar, correr los security advisors de Supabase y corregir lo que salga.

## Exportación
- `agrupar.ts`: recibe los items y devuelve { proveedor, items[] }[], con un grupo "Sin proveedor" para texto libre sin asignar.
- `whatsapp.ts`: plantilla de mensaje fácil de editar (saludo, lista con cantidad + unidad + producto, nota, cierre).
  Valida el teléfono; si no es válido, muestra el error en vez de generar un link roto.
- `excel.ts`: una hoja "Resumen" con todo y una hoja por proveedor. Archivo: `compra_YYYY-MM-DD.xlsx`.
- Tests unitarios (Vitest) de agrupar.ts y whatsapp.ts.

## Mantener vivo Supabase Free
Los proyectos Free se pausan tras 7 días sin actividad. GitHub Action `keep-alive.yml` con cron diario
que llama al RPC `ping()`. La URL y la key van en GitHub Secrets.

## Netlify Free: cuidar créditos
Cada deploy a producción cuesta créditos (300 al mes). Trabajar en ramas y probar con deploy previews;
mergear a main solo cuando haya algo listo para el cliente.

## Forma de trabajar
1. Antes de escribir código, mostrar un plan con las fases y esperar OK.
2. Fase 1: scaffold, Supabase (migraciones, RLS, RPCs, seed, tipos), Edge Functions de auth, login por PIN y guards por rol.
3. Fase 2: libs de exportación con tests.
4. Fase 3: vistas (Parte 2).
5. Fase 4: PWA, netlify.toml, keep-alive y README con pasos de setup (crear proyecto en Supabase, desplegar
   Edge Functions, variables, secrets de GitHub, conectar Netlify, crear el primer admin).
- Commits pequeños por fase. Si algo choca con la Parte 2, preguntar antes de decidir.
