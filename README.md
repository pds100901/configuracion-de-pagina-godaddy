# De Shopping con Pau: página web

Tienda de https://www.deshoppingconpau.com

## Carpetas

- `artefacto/`: la página con el diseño rosado y verde del artefacto de Claude (28-12-2026), ya sin depender de Claude y sin el panel ni la lista de códigos de descuento. No se toca a mano: es la base.
- `original/`: la base anterior (diseño blanco), guardada por si acaso.
- `mejoras/`: lo que se le agrega a la original. Hoy, la animación 3D de «Arma tu regalo» (`regalo3d.js`, `regalo-carga.js`, `regalo.css`) y las fotos de producto mejoradas (`fotos/`, cada una con el nombre de la foto que reemplaza).
- `herramientas/`: el programa que arma la versión rápida y `retoque.py`, que limpia fotos tomadas a mano.
- `sitio/`: **lo que está publicado.** Lo genera el programa; no editar a mano.
- `cloudflare/`: configuración de la publicación, como referencia.
- `diseno-nuevo/` y `diseno-nuevo-vistas/`: el rediseño colorido que no se usó, guardado por si acaso.

## Armar la versión rápida

    cd herramientas && npm install && node optimizar.mjs

Toma `artefacto/`, aligera fotos y código, no baja imágenes que no se ven y agrega `mejoras/`. El aspecto no cambia. Si falta alguna foto o letra, se detiene y avisa.

## Ver la página en la computadora

    cd sitio && python3 -m http.server 8765

y abrir http://localhost:8765

## Al publicar cambios

- Publicar todo el contenido de `sitio/`, incluidos `404.html` y `reloj.txt`.
- Mantener en Cloudflare: `html_handling: auto-trailing-slash`, `not_found_handling: 404-page`, `run_worker_first: ["/"]`, binding `ASSETS`.
- En `cloudflare/_headers`, cambiar `<nombre>` por la dirección workers.dev real.
- `python3 herramientas/lista.py salida.json` (desde la carpeta principal) hace la lista de archivos para publicar por la API.

## Versiones en Cloudflare (Workers, `pau`, Deployments)

- `f7a00bb5`: publicada. Diseño del artefacto, optimizada, regalo en 3D y fotos oficiales de los desodorantes.
- `aa16f316`: Diseño del artefacto, optimizada, con el regalo en 3D y 10 desodorantes con foto retocada.
- `a91b183b`: diseño blanco anterior, optimizada, con el regalo en 3D.
- `f27246ea`: la original sin cambios. Volver a esta deshace todo.
- `63cf1298`: el rediseño colorido.
