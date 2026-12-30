# De Shopping con Pau: página web

Tienda de https://www.deshoppingconpau.com

## Carpetas

- `sitio/`: la tienda con el diseño nuevo, según el brand kit. **Es la que está publicada desde el 30 de diciembre de 2026 (UTC).**
- `original/`: copia de la página publicada antes del cambio, para poder volver atrás.
- `vistas/`: imágenes del diseño nuevo en teléfono y computadora.
- `cloudflare/`: configuración de la publicación, anotada como referencia (`worker.js`, `_headers`) y la lista de archivos publicados.

## Qué cambia en el diseño nuevo

Todo el diseño está en `sitio/bonita.css` y `sitio/bonita.js`, más los dibujos nuevos de `sitio/img/` y dos letras en `sitio/letras/`. En `index.html` solo se enlazan esos archivos y cambian la precarga de letra y el color del navegador. Productos, precios y pedido por WhatsApp no cambian.

## Ver la página en la computadora

    cd sitio && python3 -m http.server 8765

y abrir http://localhost:8765

## Al publicar cambios

- Publicar todo el contenido de `sitio/`, incluidos `404.html` y `reloj.txt`.
- Mantener en Cloudflare: `html_handling: auto-trailing-slash`, `not_found_handling: 404-page`, `run_worker_first: ["/"]`, binding `ASSETS`.
- En `cloudflare/_headers`, cambiar `<nombre>` por la dirección workers.dev real.
- Para volver al diseño anterior: en Cloudflare, Workers, `pau`, Deployments, volver a la versión que empieza con `f27246ea`. La versión nueva empieza con `63cf1298`.
