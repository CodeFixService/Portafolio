# Portafolio CodeFix

Sitio del portafolio: páginas web, apps y contenido. Es estático: no usa base de datos, claves ni compilación.
Usa Bootstrap 5.3.3, GSAP 3.12.5 y WebGL, todo incluido en el proyecto.

- `index.html`: textos, proyectos y enlaces
- `styles.css`: colores y diseño
- `js/main.js`: animaciones, mensaje de WhatsApp e interruptor de la oferta (`OFERTA_ACTIVA`)
- `js/cosmos.js`: estrellas, nebulosa y planetas
- `vendor/`: Bootstrap y GSAP (no editar)
- `img/`: imágenes en WebP
- `video/`: reels comprimidos
- `fonts/`: tipografías Unbounded y Hanken Grotesk (licencias incluidas)

## Verlo en tu computador
`python3 -m http.server 8000` y abre http://localhost:8000

## Publicarlo gratis
Cloudflare → Workers y Pages → portafolio, conectado a este repositorio:
- Comando de compilación: vacío
- Implementar comando: `npx wrangler deploy`
- Directorio raíz: `/`

La configuración está en `wrangler.jsonc`. Lo que no se publica está en `.assetsignore`.
