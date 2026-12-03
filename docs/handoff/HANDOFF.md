# Justo's — Sistema de compras · Handoff para Claude Code

Este paquete trae el design system y dos prototipos interactivos de una app móvil de pedidos de compra para un restaurante. Construye la app real a partir de ellos.

## Qué hay aquí

| Carpeta | Qué es |
|---|---|
| `design-system/README.md` | Guía de marca: voz, color, tipografía, composición. **Léela primero.** |
| `design-system/tokens.json` | Fuente de verdad de los tokens (colores con tema `light`/`dark`, tipografía, espaciado, radios, trazos, sombra). |
| `design-system/tokens.css` | Los mismos tokens como CSS custom properties (`--justo-red`, `--space-4`, `--font-display`…) y clases de estilo de texto (`.display-xl`, `.label`, `.body`…). |
| `design-system/components/` | Componentes de referencia (`Button`, `Badge`, `Stamp`, `MenuItem`, `InfoBlock`): `bundle.js` (React 18 sin JSX, `window.Justos`), `bundle.css`, `index.d.ts` con los props, y un `README.md` por componente con las reglas de uso. |
| `prototypes/empleado-pedido.dc.html` | Flujo 1 (empleado): login → buscar → cantidad y nota → carrito → enviado. |
| `prototypes/comprador.dc.html` | Flujo 2 (comprador): pedidos del día → revisar/editar/aprobar → lista de compra por proveedor. |

Los `.dc.html` son prototipos en un formato de diseño: el **markup** está dentro de `<x-dc>` (`{{valor}}` = dato, `<sc-if>` = condicional, `<sc-for>` = lista, `<x-import component-from-global-scope="Justos.Button">` = componente del design system) y la **lógica** está en la clase `Component` al final del archivo (`seed()` = datos de ejemplo, `renderVals()` = todo el comportamiento). Úsalos como especificación de layout, copy, estados y comportamiento; no como código para copiar tal cual.

## Stack

- React + Vite + TypeScript, desplegado en **Netlify**.
- **Supabase** (Postgres) para datos.
- Mobile-first: diseñado a 390 px de ancho. Botones y áreas táctiles ≥ 44 px.
- Porta los componentes de `bundle.js` a componentes `.tsx` propios conservando exactamente las clases de `bundle.css` y los props de `index.d.ts`. Importa `tokens.css` globalmente. Fuentes de Google Fonts: Fraunces (con eje `SOFT` = 100), DM Mono, Archivo (la URL está al inicio de `bundle.css`).

## Roles

- **Empleado**: hace pedidos (flujo 1).
- **Comprador**: revisa, edita, aprueba y compra (flujo 2).
- **Admin**: da de alta usuarios, productos y proveedores (pantallas aún no diseñadas: hazlas con el mismo sistema, simples).

Login con **nombre + PIN de 6 dígitos**. Guarda el PIN hasheado (nunca en texto plano), valida en el servidor (Edge Function o RPC de Supabase) y limita los intentos fallidos.

## Flujo 1 · Empleado (`empleado-pedido.dc.html`)

1. **Login**: nombre + PIN en 6 casillas (input numérico oculto encima). Error en rojo si falta algo.
2. **Buscar**: búsqueda que ignora acentos y mayúsculas, por nombre o categoría. Grid de 2 columnas; tarjeta = categoría, nombre, unidad. Si ya está en el carrito: borde rojo + píldora con la cantidad. Ícono de carrito con contador arriba; barra fija "Ver carrito · N" abajo cuando hay productos.
3. **Hoja de cantidad** (bottom sheet que sube desde abajo): nombre, categoría, **"Se compra usualmente en: <proveedor>"**, cantidad **obligatoria** con − / + (paso según la unidad: 0.5 kg o 1 pieza) y campo editable, nota opcional. Guardar sin cantidad → mensaje de error en rojo. Si el producto ya estaba, el botón dice "Actualizar".
4. **Animación al agregar**: el ícono del carrito hace un "bump" (escala + rotación, 550 ms) y aparece un toast "<Producto> agregado al carrito" que se va a los 2 s. Las keyframes están en el `<helmet>` del prototipo.
5. **Carrito**: agrupado por proveedor; cada producto con cantidad, nota, editar (reabre la hoja) y quitar. "Enviar orden" + "Agregar más productos".
6. **Enviado**: sello `Stamp` "Orden · Enviada", resumen ("5 productos a 4 proveedores"), "Nuevo pedido".

## Flujo 2 · Comprador (`comprador.dc.html`)

1. **Pedidos del día**: tarjetas a todo lo ancho con departamento, nombre, fecha y hora, total de productos y estado (`Por revisar` rosa, `Editado` azul, `Aprobado` olivo). Contador "N/M aprobados" con barra de avance.
2. **Al tocar** se despliega el pedido (acordeón). Por producto: cambiar cantidad (− / +), cambiar proveedor (select), quitar (queda tachado con "Deshacer"). Botón "Aprobar pedido" / "Aprobar con cambios". Aprobado = bloqueado, con "Reabrir para editar".
3. **"Generar lista de compra"** se habilita solo cuando todos los pedidos están aprobados.
4. **Lista de compra**: agrupada por proveedor; el mismo producto con el mismo proveedor se **suma** en una línea con "Para Cocina, Barra…". Cada línea tiene un check (tacha la línea al marcarlo). Progreso por proveedor ("2 / 5") y general. Al completar todo: banner "Compra completa". **Los checks no se guardan en base de datos**: son estado local (puedes persistirlos en `localStorage` para no perderlos si se recarga).

## Modelo de datos sugerido (Supabase)

```
suppliers   (id, name)
products    (id, name, category, unit, step, default_supplier_id → suppliers)
users       (id, name, pin_hash, role: 'empleado'|'comprador'|'admin', department: 'Cocina'|'Barra'|'Panadería'|'Meseros', active)
orders      (id, user_id → users, created_at, status: 'enviado'|'aprobado'|'comprado', edited bool)
order_items (id, order_id → orders, product_id → products, qty numeric, supplier_id → suppliers, note text, removed bool)
```

- Al agregar un producto, `order_items.supplier_id` toma el `default_supplier_id` del producto; el comprador puede cambiarlo.
- La lista de compra se calcula agrupando por `supplier_id` + `product_id` los items no quitados de los pedidos aprobados.
- No hace falta histórico largo: se compra unas dos veces por semana y cada compra se exporta.

## Pendiente / siguientes pasos

- Exportar la lista de compra: mensaje de WhatsApp por proveedor y archivo Excel.
- Pantallas de admin (usuarios, productos, proveedores).
- Los productos, proveedores y empleados de los prototipos son **datos de ejemplo**: úsalos como seed inicial y reemplázalos por los reales.
- El logo de Justo's está compuesto en Fraunces 900 como sustituto; cambiar por el SVG original cuando exista.

## Reglas de diseño que no hay que romper

- Fondo `--paper` (nunca blanco puro), texto `--ink`, acentos `--justo-red` y `--awning-blue`. Máximo un color de merch (`--tomato`, `--cap-pink`, `--cap-olive`) por pantalla.
- Texto sobre rellenos de color: `--on-red`, `--on-studio`, `--on-olive`.
- Etiquetas, precios, cantidades, direcciones: DM Mono en MAYÚSCULAS con tracking abierto. Títulos: Fraunces 800–900.
- Sin emoji. Una sola sombra (`--shadow-sticker`). Foco de teclado: 2 px de `--paper` + 2 px de `--focus-ring`.
