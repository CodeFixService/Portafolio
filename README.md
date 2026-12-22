# Portafolio CodeFix

Sitio del portafolio: páginas web, apps y contenido. Es estático: no usa base de datos, claves ni compilación.
Usa Bootstrap 5.3.3, GSAP 3.12.5 y WebGL, todo incluido en el proyecto.

- `index.html`: textos, proyectos y enlaces
- `styles.css`: colores y diseño
- `js/main.js`: animaciones y mensaje de WhatsApp
- `vendor/`: Bootstrap y GSAP (no editar)
- `img/`: imágenes en WebP
- `fonts/`: tipografías Unbounded y Hanken Grotesk (licencias incluidas)

## Verlo en tu computador
`python3 -m http.server 8000` y abre http://localhost:8000

## Publicarlo gratis
Cloudflare → Workers y Pages → Crear → Pages → Conectar a Git → elige este repositorio.
Deja vacío el comando de compilación y usa `/` como carpeta de salida.
