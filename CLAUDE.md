# MockaBox (GitHub Pages): instrucciones para Claude Code

Sitio principal: https://mockabox.github.io/ . Sitio estático sin build. Cada push a `main` se publica solo en 1-2 minutos. Los datos viven en Supabase
(`https://tcvffnaqfavhhoijghbz.supabase.co`, proyecto compartido Mocka + MockaBox). Ningún archivo de este repo guarda saldos.

## Páginas (editables)
- `index.html`: landing Angelito o diablito (juego, carta)
- `pedidos.html`: arma tu pedido (paga con tarjeta Mocka)
- `merch.html`: gorras y merch
- `pantalla.html`: pantalla de la tienda (Pide aquí)
- `caja.html`: POS (dueño/cajero/revisor): cobros, tarjetas, stock, compras, producción, tarjeta verde de producción lista (grito + GIF `produccion-fly.gif` por WhatsApp)
- `cocina.html`: pantalla de producción (PWA, `sw-produccion.js`)
- `tarjeta.html`: Mi tarjeta del cliente (PWA, `sw-tarjeta.js`, enlace `tarjeta.html?t=<token>`)
  Estas tres viven SOLO aquí; en el repo Mocka son desvíos hacia este sitio. Se cambian una sola vez, aquí.
- `presentacion-tarjeta.html`: empaquetado antiguo, no editable (no tiene fuente)

Cada página es HTML + una plantilla dentro de `<x-dc>` (huecos `{{ nombre }}`, `<sc-if>`, `<sc-for>`) + una clase
`class Component extends DCLogic` en `<script type="text/x-dc">` (como un componente React de clase; `renderVals()` devuelve los
valores de la plantilla). En los huecos solo van nombres, nunca expresiones: calcula en `renderVals()`.
Estilos inline. Runtime: `support.js` + `vendor/` (React local, funciona sin internet). `_ds/` = estilos base. NO borrar ni renombrar estos.

## Reglas
- Antes de publicar: probar con `python3 -m http.server 8000` y abrir `http://localhost:8000/caja.html?demo=1` (demo no toca datos reales; también `?demo=1&rol=cajero`, `cocina.html?demo=1`).
- Lógica de dinero = funciones RPC `mb_*` en Supabase. Nunca cambiar montos/saldos desde el front. Cambios de base = SQL nuevo, revisado por el dueño y corrido a mano en Supabase ANTES del push.
- Nunca correr `reinicio-lanzamiento.sql`. Los movimientos de tarjeta no se editan ni se borran (solo anulaciones).
- Zona horaria America/Guayaquil. Textos en español de Ecuador, tuteo.
- Cambios pequeños y un commit por cambio, con mensaje claro, para poder revertir con `git revert`.
