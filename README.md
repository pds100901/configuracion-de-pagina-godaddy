# De Shopping con Pau: página web

Tienda de https://www.deshoppingconpau.com

## Carpetas

- `original/`: la página con su diseño original. No se toca a mano: es la base.
- `mejoras/`: lo que se le agrega a la original. Hoy, la animación 3D de «Arma tu regalo» (`regalo3d.js`, `regalo-carga.js`, `regalo.css`).
- `herramientas/`: el programa que arma la versión rápida.
- `sitio/`: **lo que está publicado.** Lo genera el programa; no editar a mano.
- `cloudflare/`: configuración de la publicación, como referencia.
- `diseno-nuevo/` y `diseno-nuevo-vistas/`: el rediseño colorido que no se usó, guardado por si acaso.

## Armar la versión rápida

    cd herramientas && npm install && node optimizar.mjs

Toma `original/`, aligera fotos y código, no baja imágenes que no se ven y agrega `mejoras/`. El aspecto no cambia. Si falta alguna foto o letra, se detiene y avisa.

## Ver la página en la computadora

    cd sitio && python3 -m http.server 8765

y abrir http://localhost:8765

## Al publicar cambios

- Publicar todo el contenido de `sitio/`, incluidos `404.html` y `reloj.txt`.
- Mantener en Cloudflare: `html_handling: auto-trailing-slash`, `not_found_handling: 404-page`, `run_worker_first: ["/"]`, binding `ASSETS`.
- En `cloudflare/_headers`, cambiar `<nombre>` por la dirección workers.dev real.
- `python3 herramientas/lista.py salida.json` (desde la carpeta principal) hace la lista de archivos para publicar por la API.

## Versiones en Cloudflare (Workers, `pau`, Deployments)

- `a91b183b`: publicada. Diseño original, optimizada, con el regalo en 3D.
- `f27246ea`: la original sin cambios. Volver a esta deshace todo.
- `63cf1298`: el rediseño colorido.
