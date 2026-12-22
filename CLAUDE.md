# Portafolio CodeFix

Sitio estático en español de Chile. Bootstrap 5.3.3 y GSAP 3.12.5 en `vendor/`. Sin compilación, base de datos ni CDN.

- Para sumar una app, copia un `article.app` dentro de `.riel` y su enlace en `.ruta` (mismo orden) en `index.html`. Su planeta se define en el `canvas.planeta`: `data-tipo` (0 gas, 1 rocoso, 2 océano, 3 ciudad de noche, 4 estación), `data-colores` (tres) y `data-aro` (1 con anillo).
- "Crear mi cuenta" abre el registro real de cada app. Compruébalo en vivo antes de cambiarlo; no inventes rutas.
- Oferta PRIMERACOMPRA: `OFERTA_ACTIVA` al inicio de `js/main.js`. Va en `false` hasta que el cupón funcione en vivo en las cinco apps.
- `js/cosmos.js` pinta nebulosa, estrellas y planetas con WebGL. La nebulosa se dibuja una sola vez; los planetas, solo mientras se ven.
- Los celulares de la portada son los `figure` de `.aro`; se pueden agregar o quitar.
- Servicios: cada `.volteo` tiene `.frente` y `.dorso`. `data-pide` debe ser igual al `value` de una casilla `necesita` del formulario.
- Galería: cada `a.pieza` lleva `--r` (ancho dividido por alto), `data-tipo` (`reel` o `diseno`) y `href` al archivo completo. Los reels van en `video/`, a 540 px de ancho.
- Precios de Premium y módulos aparecen en `#modulos` y `#preguntas`; cámbialos en los dos lugares.
- El número de WhatsApp está en `js/main.js`, en el botón `#enviar`, en los botones "Tengo una duda" y en el pie de `index.html`.
- Imágenes en WebP dentro de `img/`, con `width`, `height` y `alt`.
- Usa datos de ejemplo en las capturas. No publiques datos de clientes, cuentas bancarias ni claves.
- No inventes testimonios, cifras ni resultados.
- Anima solo `transform` y `opacity`. Todo se apaga con `prefers-reduced-motion`, y el contenido debe leerse sin JavaScript.
- Colores: variables al inicio de `styles.css`.
- Revisa cada cambio a 390 px y 1280 px de ancho.
- Si cambia el dominio, actualiza `og:url`, `og:image` y `canonical` en `index.html`. La imagen para compartir es `img/compartir.jpg` (1200×630).
