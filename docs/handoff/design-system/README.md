# Justo's

**Best sandwiches in town.** Sandwichería en Paseo de Montejo #437, Mérida, Yucatán. Desde 2020.

Este design system está construido a partir de fotos de la marca: retratos del equipo con merch sobre fondo azul de estudio, un sticker troquelado con la ilustración del local y cajitas de cerillos. Los valores son aproximaciones tomadas de esas fotos, no de archivos fuente; cuando tengas el logo y las tipografías originales, reemplázalos aquí.

## La idea en una línea

Una tiendita de barrio de los 50s impresa a dos tintas: **rojo wordmark + azul de línea sobre papel crema**. Todo debe verse como algo que podrías imprimir en un cerillo, un sticker o una gorra.

## Voz

- Nombre siempre como **Justo's**, con apóstrofo curvo ( ’ ).
- El tagline va en inglés y en mayúsculas: **BEST SANDWICHES IN TOWN**. El resto del contenido, en español, cálido y directo.
- Frases cortas, segura de sí misma, con humor ligero. Sí: “Pan del día. Siempre.” No: “¡¡¡Los MEJORES sándwiches!!! 🥪🔥”.
- Sin emoji en materiales impresos ni en la interfaz.
- Datos tipo directorio (dirección, teléfono, año) se escriben como en un letrero: `PASEO DE MONTEJO #437 · MÉRIDA, YUC 97000 · (999) 235 9053`.

## Color

Dos tintas mandan; el resto es merch.

| Rol | Token | Cuándo |
|---|---|---|
| Papel | `paper`, `paper-raised` | Fondo de todo. Nunca blanco puro. |
| Tinta roja | `justo-red` | Wordmark, titulares de marca, dirección, precios. |
| Tinta azul | `awning-blue` | Ilustración de línea, etiquetas en mono, links. |
| Azul estudio | `studio-blue` | Bloques grandes: fondos de fotos, pósters, posts. |
| Merch | `tomato`, `cap-pink`, `cap-olive` | Acentos y fondos de promoción, nunca más de uno por pieza. |
| Texto | `ink`, `ink-muted` | Lectura. |

Reglas:
- Una pieza = papel + rojo + azul. Agrega **un** color de merch como máximo.
- Texto sobre rellenos: `on-red`, `on-studio`, `on-olive`; sobre `cap-pink`, siempre ink oscuro.
- `tomato` es para bloques grandes, no para texto pequeño.
- El tema **Noche** está inspirado en las fotos del bar con tornamesas: fondo cálido casi negro, tintas aclaradas para que sigan pasando contraste.

## Tipografía

- **Display — Fraunces** (Google Fonts) en 800–900 con el eje SOFT al máximo: la versión libre más cercana a la serif gorda y redondeada del wordmark. Para titulares, nombres de platillos y el logotipo tipográfico.
- **Etiqueta — DM Mono**, siempre en MAYÚSCULAS con tracking abierto: tagline, dirección, teléfono, precios, categorías. Es la voz de “letrero/directorio”.
- **Texto — Archivo** para párrafos y descripciones.

Los estilos están en `tokens.json` (`display-xl`, `heading`, `title`, `label`, `address`, `body`…). Nunca uses la display en peso regular ni la mono en minúsculas para etiquetas.

## Composición

- **El bloque de directorio** es la firma: wordmark arriba, ilustración al centro, dirección + teléfono abajo en mono rojo, y un sello en píldora horizontal `EST. · 2020` a un lado. Úsalo en stickers, cerillos, gorras, tickets y pie de página (`InfoBlock` + `Stamp`).
- Formas troqueladas: esquinas `radius-md`; sellos y botones son píldoras `radius-pill`.
- Líneas, no sombras. La única sombra es `shadow-sticker`, para algo que debe sentirse físico.
- Espaciado en pasos de 4px (`space-1` … `space-16`).

## Ilustración e iconografía

- Dibujo de línea de un solo grosor (`stroke-line`) en `awning-blue`, estilo grabado: el local con toldo, foquitos colgando, plantas, mesitas de bistró. Achurados con líneas paralelas, nada de degradados.
- Íconos: mismo trazo, mismo azul, esquinas redondeadas.
- **Aún no hay archivos de logo ni de la ilustración en este sistema.** El wordmark se compone en Fraunces 900 en `justo-red` como sustituto; reemplázalo por el SVG original cuando lo tengas (grupo de assets `Logos`).

## Fotografía

- **Retratos:** fondo azul saturado (`studio-blue`), luz plana y frontal, gente riéndose o comiendo, merch visible. Cuadrícula 3×3 con márgenes blancos finos.
- **Ambiente:** noche, luz cálida de tungsteno, vinilos y tornamesas, producto en primer plano con fondo desenfocado.
- **Producto:** merch y papelería sobre superficies de terrazo/papel, luz de día cálida.

## Componentes

Viven en `components/bundle.js` como `window.Justos` (React 18):
- `Button` — `primary` (rojo), `secondary` (contorno azul), `studio` (azul estudio).
- `Badge` — etiquetas de menú en mono: `red`, `blue`, `pink`, `olive`.
- `Stamp` — sello en píldora horizontal tipo `EST. · 2020`.
- `MenuItem` — fila de menú: nombre display, descripción, precio en mono rojo.
- `InfoBlock` — el bloque de directorio con dirección y teléfono.

Foco de teclado: 2px de papel y luego 2px de `focus-ring`.
