# Portafolio CodeFix

Sitio del portafolio: páginas web, apps y contenido. Es estático: no usa base de datos, claves ni compilación.

- `index.html`: textos, proyectos y enlaces
- `styles.css`: diseño
- `img/`: imágenes en WebP
- `fonts/`: tipografía Hanken Grotesk (licencia incluida)

## Verlo en tu computador
`python3 -m http.server 8000` y abre http://localhost:8000

## Publicarlo gratis
Cloudflare → Workers y Pages → Crear → Pages → Conectar a Git → elige este repositorio.
Deja vacío el comando de compilación y usa `/` como carpeta de salida.
