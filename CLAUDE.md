# Portafolio CodeFix

Sitio estático en español de Chile. Bootstrap 5.3.3 y GSAP 3.12.5 en `vendor/`. Sin compilación, base de datos ni CDN.

- Para sumar una app, copia un `article.app` dentro de `.riel` en `index.html`; su color va en `--c`.
- Los celulares de la portada son los `figure` de `.aro`; se pueden agregar o quitar.
- El número de WhatsApp está en `js/main.js` y en el botón `#enviar` de `index.html`.
- Imágenes en WebP dentro de `img/`, con `width`, `height` y `alt`.
- Usa datos de ejemplo en las capturas. No publiques datos de clientes, cuentas bancarias ni claves.
- No inventes testimonios, cifras ni resultados.
- Anima solo `transform` y `opacity`. Todo se apaga con `prefers-reduced-motion`, y el contenido debe leerse sin JavaScript.
- Colores: variables al inicio de `styles.css`.
- Revisa cada cambio a 390 px y 1280 px de ancho.
