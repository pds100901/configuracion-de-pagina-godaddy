# De Shopping con Pau: página web

Tienda de https://www.deshoppingconpau.com

## Carpetas

- `sitio/`: la tienda con el diseño nuevo, según el brand kit. **Todavía no está publicada.**
- `original/`: copia de la página publicada antes del cambio, para poder volver atrás.
- `vistas/`: imágenes del diseño nuevo en teléfono y computadora.
- `cloudflare/`: configuración de la publicación, anotada como referencia (`worker.js`, `_headers`) y la lista de archivos publicados.

## Qué cambia en el diseño nuevo

Todo el diseño está en `sitio/bonita.css` y `sitio/bonita.js`, más los dibujos nuevos de `sitio/img/` y dos letras en `sitio/letras/`. En `index.html` solo se enlazan esos archivos y cambian la precarga de letra y el color del navegador. Productos, precios y pedido por WhatsApp no cambian.

## Ver la página en la computadora

    cd sitio && python3 -m http.server 8765

y abrir http://localhost:8765

## Antes de publicar

- La página publicada tiene una página de error (`/404`) que no está en esta copia. Hay que conservarla, y revisar si existen `reloj.txt` o `assets/`.
- Mantener en Cloudflare: `html_handling: auto-trailing-slash`, `not_found_handling: 404-page`, `run_worker_first: ["/"]`, binding `ASSETS`.
- En `cloudflare/_headers`, cambiar `<nombre>` por la dirección workers.dev real.
