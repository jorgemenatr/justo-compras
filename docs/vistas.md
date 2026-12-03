# Parte 2 · Vistas y design system

Fuente: el handoff de diseño en `docs/handoff/` (copia literal del zip `justos-compras-handoff`).
Léelo en este orden: `HANDOFF.md` → `design-system/README.md` → `prototypes/*.dc.html`.
Los `.dc.html` son la especificación de layout, copy, estados y animaciones: la lógica está en la
clase `Component` al final de cada archivo (`seed()` = datos de ejemplo, `renderVals()` = comportamiento).

> El handoff reemplaza el modelo "una compra abierta con items sueltos" de `especificacion.md`
> por **pedidos por empleado** que el comprador revisa y aprueba. Ver "Esquema" abajo.

## Estructura

```
src/
├─ styles/
│  ├─ tokens.css            # copia literal de design-system/tokens.css (+ tokens.json)
│  └─ justos.css            # copia literal de components/bundle.css (sin el @import de fuentes)
├─ components/justos/       # port .tsx de bundle.js: Button, Badge, Stamp, MenuItem, InfoBlock
│                           # mismas clases (js-btn, js-badge…) y props de index.d.ts
├─ features/
│  ├─ auth/LoginPage.tsx    # flujo 1 · 1 (nombre + PIN de 6 casillas)
│  ├─ pedido/               # flujo 1 · 2–6 (empleado)
│  │  ├─ pedido.css         # <helmet> del prototipo literal + clases .jp-* = estilos inline
│  │  ├─ logica.ts (+test)  # búsqueda sin acentos, agrupar carrito, textos (renderVals)
│  │  ├─ PedidoProvider     # carrito (localStorage por usuario), búsqueda, hoja, toast/bump
│  │  ├─ BuscarPage, HojaCantidad, CarritoPage, EnviadoPage, Iconos
│  └─ comprador/            # flujo 2 (comprador)
│     ├─ comprador.css      # <helmet> del prototipo con alcance .jc-frame (su .fade/.icb difieren)
│     ├─ logica.ts (+test)  # estados de tarjeta, lista sumada por proveedor + producto
│     ├─ PedidosPage        # acordeón, − / +, proveedor, quitar/deshacer, aprobar/reabrir
│     ├─ ListaPage          # lista por proveedor, checks (useChecks → localStorage), terminar
├─ hooks/usePedido.ts       # useCatalogoPedido, useEnviarPedido
├─ hooks/useComprador.ts    # usePedidosDelDia (cada 20 s), cambios optimistas, aprobar/reabrir/terminar
└─ routes/                  # /login, /pedido(/carrito|/enviado), /pedidos, /catalogo, /usuarios
```

- Fuentes: `<link>` de Google Fonts en `index.html` (Fraunces con eje SOFT, DM Mono, Archivo).
- Tailwind sigue instalado solo para las pantallas provisionales de admin; sus estilos van en capas,
  así que `tokens.css`/`justos.css`/`pedido.css` (sin capa) siempre ganan. Se quita al rediseñar admin.
- Cada pantalla vive en `.jp-frame`: ancho 100 % hasta 480 px, alto `100dvh`. A 390 px es idéntica al
  prototipo; las barras de abajo suman `env(safe-area-inset-bottom)`.

## Esquema (migración `20261203090000_pedidos.sql`, aplicada)

| Handoff | Tabla | Notas |
|---|---|---|
| suppliers | `proveedores` | sin cambios (teléfono WhatsApp opcional) |
| products | `productos` | + `paso` (0.5 kg / 1 pza); `proveedor_id` = default_supplier_id |
| users | `profiles` + `credenciales_pin` | + `departamento` (Cocina, Barra, Panadería, Meseros); nombre único sin acentos/mayúsculas |
| orders | `pedidos` | `estado` enviado → aprobado → comprado, `editado`, `departamento` copiado al enviar |
| order_items | `pedido_items` | `proveedor_id` copiado del producto (editable), `quitado`, `posicion`; un producto por pedido |

- Se borraron `compras`, `compra_items` y sus RPCs (estaban vacías) y `empleados_para_login`.
- RPCs (lógica en `private`, envoltorios INVOKER en `public`): `enviar_pedido(items jsonb)`,
  `aprobar_pedido`, `reabrir_pedido`, `marcar_pedidos_comprados(ids[])`. Solo service_role:
  `verificar_pin_nombre(nombre, pin)` (nombre completo o primer nombre si es único).
- RLS: el empleado ve solo sus pedidos y no los puede editar. Comprador/admin ven todos y solo pueden
  cambiar `cantidad`, `proveedor_id` y `quitado` de pedidos **sin aprobar**; un trigger marca `editado`.
- La lista de compra se calcula en el cliente (items no quitados de pedidos aprobados, sumados por
  proveedor + producto). Los checks NO van a la base: `localStorage`.
- PIN: exactamente 6 dígitos. Bloqueo igual que antes (5 intentos → 15 min).

## Orden de construcción

1. ✅ Design system (tokens, bundle.css, 5 componentes).
2. ✅ Flujo 1 · empleado: login → buscar → hoja de cantidad → agregado (toast + bump) → carrito → enviado.
3. ✅ Flujo 2 · comprador: pedidos del día (acordeón, editar/quitar/deshacer, aprobar/reabrir, avance) →
   lista de compra por proveedor (checks en localStorage, "Compra completa") → terminar compra.
4. Exportar la lista: WhatsApp por proveedor y Excel (adaptar `src/lib/export/` a la lista sumada;
   `prepararItems` ya recibe un `ItemFuente` genérico). Al terminar: `marcar_pedidos_comprados`.
5. Admin con el mismo sistema: usuarios (con departamento), productos (con paso), proveedores.
6. Fase 4: PWA, netlify.toml, keep-alive, README, code-splitting por rol.

## Datos de ejemplo (de los prototipos)

- 5 proveedores y 16 productos (unión de ambos prototipos) en `supabase/seed.sql`. Categorías que no
  venían en el prototipo del comprador: Limón = Fruta, Café = Abarrotes, Leche = Lácteos,
  Servilletas = Desechables.
- Usuarios, todos con PIN `123456`: Ana López (Cocina), Luis Pech (Panadería), Marco Chan (Barra),
  Sofía Canul (Meseros) y "Comprador Demo". Se crearon con SQL directo; `scripts/crear-usuarios-demo.mjs`
  hace lo mismo con la Admin API. **Bórralos o cámbiales el PIN antes de usar la app de verdad.**
- `supabase/demo-pedidos.sql`: borra todos los pedidos y crea los 4 del prototipo del comprador con
  fecha de hoy (Ana, Luis, Marco, Sofía). Útil para volver a probar el flujo 2.

## Desviaciones del prototipo (a propósito)

- Catálogo ordenado alfabéticamente (el prototipo tenía un orden fijo a mano).
- Estados que el prototipo no cubre: "Cargando productos…", error al cargar con "Reintentar",
  error al enviar, "Entrando…"/"Enviando…", mensajes del servidor en el login (PIN incorrecto, bloqueo).
- "Cerrar sesión" como link discreto en la pantalla de Enviado (el prototipo no tiene dónde salir).
- El carrito sobrevive a una recarga (localStorage por usuario).
- Escape cierra la hoja; `prefers-reduced-motion` apaga las animaciones.
- Flujo 2: "Terminar compra" al final de la lista (pide confirmación; los aprobados pasan a `comprado`
  y los checks se borran). Es primario cuando todo está marcado, secundario si falta algo.
- Flujo 2: links discretos al final de Pedidos ("Hacer un pedido", "Cerrar sesión"; el admin además
  ve "Catálogo" y "Usuarios"). Estados de carga, vacío ("No hay pedidos por revisar") y error.
- Flujo 2: fecha y hora reales en Mérida ("Hoy · 9:12 a. m.", "Ayer", "lun 30 nov"); pedidos del más
  antiguo al más nuevo; la lista se refresca sola cada 20 s.
- Tarjetas con `flex:none`: en el prototipo, al abrir un pedido largo las demás se encogían.
