// Genera sitio/ (lo que se publica) a partir de original/, sin cambiar el diseño.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import * as esbuild from 'esbuild'; import sharp from 'sharp';
const R = path.resolve(import.meta.dirname, '..'), O = R + '/original', D = R + '/sitio';
const h = b => crypto.createHash('sha256').update(b).digest('hex');
fs.rmSync(D, {recursive: true, force: true}); fs.cpSync(O, D, {recursive: true});
const rd = f => fs.readFileSync(D + '/' + f, 'utf8'), wr = (f, s) => fs.writeFileSync(D + '/' + f, s);
const sub = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('No encontré una sola vez: ' + a); return s.replace(a, () => b); };
let html = rd('index.html'), app = rd('app.js'), pau = rd('pau.js'), ux = rd('ux.js'), css = rd('estilo.css'), pcss = rd('pau.css');

// 1) Fotos JPG/PNG a WebP, solo cuando pesan al menos 12% menos
let antes = 0, despues = 0;
for (const f of fs.readdirSync(D + '/fotos').sort()){
  if (!/\.(jpe?g|png)$/.test(f)) continue;
  const b = fs.readFileSync(D + '/fotos/' + f), w = await sharp(b).rotate().webp({quality: 84, alphaQuality: 100, effort: 6, smartSubsample: true}).toBuffer();
  if (w.length > b.length * .88) continue;
  const n = h(w).slice(0, 16) + '.webp'; fs.writeFileSync(D + '/fotos/' + n, w); fs.rmSync(D + '/fotos/' + f);
  [html, app, pau, ux, css, pcss] = [html, app, pau, ux, css, pcss].map(t => t.replaceAll('fotos/' + f, 'fotos/' + n)); antes += b.length; despues += w.length;
}
console.log('fotos convertidas: ' + Math.round(antes / 1024) + ' KB a ' + Math.round(despues / 1024) + ' KB');
// los logos quedan idénticos (WebP sin pérdida); los PNG se conservan porque otros sitios los enlazan
for (const n of ['logo-ancho', 'logo-completo', 'logo-icono']){
  await sharp(O + '/marca/' + n + '.png').webp({lossless: true, effort: 6}).toFile(D + '/marca/' + n + '.webp');
  app = app.replaceAll('marca/' + n + '.png', 'marca/' + n + '.webp');
  html = html.replace(/(<script[^>]*id="d-assets"[^>]*>)(.*?)(<\/script>)/s, (_, a, b, c) => a + b.replaceAll('marca/' + n + '.png', 'marca/' + n + '.webp') + c);
}

// 2) Las letras no traen el signo ₡ (lo pone el teléfono): se evita bajar dos letras completas buscándolo
css = css.replaceAll('U+20A0-20C0', 'U+20A0,U+20A2-20C0');

// 3) No bajar imágenes que no se ven
app = sub(app, "forEach(i => { i.src = ART[i.dataset.art]; });", "forEach(i => { if (/^(couple|trip)$/.test(i.dataset.art)) i.dataset.src = ART[i.dataset.art]; else { i.loading = 'lazy'; i.src = ART[i.dataset.art]; } });");
app = sub(app, "forEach(i => { i.src = LOGO[i.dataset.logo]; });", "forEach(i => { if (i.dataset.logo === 'stack') i.loading = 'lazy'; if (i.getAttribute('src') !== LOGO[i.dataset.logo]) i.src = LOGO[i.dataset.logo]; });");
app = sub(app, `class=\\"lg-stack\\" data-logo=\\"stack\\" src=`, `class=\\"lg-stack\\" loading=\\"lazy\\" data-logo=\\"stack\\" src=`);
app = sub(app, `con sus bolsas de compras" src="' + ART.hero + '"`, `con sus bolsas de compras" data-src="' + ART.hero + '"`);
app = sub(app, `'"><img alt="' + esc(withImg[k].n) + '" src=`, `'"><img loading="lazy" alt="' + esc(withImg[k].n) + '" src=`);
// si pau.js no cargara, se muestran las fotos de respaldo como antes
app = sub(app, "s.src = 'pau.js?v=03707d214d';", "s.src = 'pau.js?v=03707d214d'; s.onerror = function(){ document.querySelectorAll('img[data-src]').forEach(function(i){ i.src = i.dataset.src; }); };");
pau = sub(pau, 'i.src=IMG+file;i.alt=alt||"";i.draggable=false;i.decoding="async";', 'if(/hero3/.test(cls))i.fetchPriority="high";else i.loading="lazy";i.decoding="async";i.src=IMG+file;i.alt=alt||"";i.draggable=false;');
pau = sub(pau, 'Object.keys(FACES).forEach(function(k){var p=new Image();p.src=IMG+FACES[k]});', 'var caras=function(){setTimeout(function(){Object.keys(FACES).forEach(function(k){var p=new Image();p.src=IMG+FACES[k]})},1200)};if(document.readyState==="complete")caras();else addEventListener("load",caras);');

// 4) Código más liviano (sin comentarios ni espacios)
const js = s => esbuild.transformSync(s, {loader: 'js', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'none'}).code;
const cs = s => esbuild.transformSync(s, {loader: 'css', minify: true, target: 'esnext', charset: 'utf8', legalComments: 'none'}).code;
const v = s => h(s).slice(0, 10);
// "Arma tu regalo" en 3D: se baja aparte, solo cuando alguien lo usa
const m3 = esbuild.buildSync({entryPoints: [R + '/mejoras/regalo3d.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, legalComments: 'none', nodePaths: [R + '/herramientas/node_modules']}).outputFiles[0].text;
wr('regalo3d.js', m3); ux += sub(fs.readFileSync(R + '/mejoras/regalo-carga.js', 'utf8'), 'VERSION3D', v(m3)); css += fs.readFileSync(R + '/mejoras/regalo.css', 'utf8');
css = cs(css); pcss = cs(pcss); ux = js(ux); pau = js(pau);
// primera pantalla ya escrita en la página: se ve antes de que cargue el programa
const root = (0, eval)(app.split('\n')[0].replace(/^const ROOT_HTML = /, '').replace(/;\s*$/, ''));
let top = root.slice(0, root.indexOf('</section>') + 10);
top = sub(top, '<section class="hero">', '<nav id="uxq" class="uxq" aria-label="Atajos de la tienda" style="min-height:49px;background:#fff"></nav>\n<section class="hero">');
app = sub(app, 'pau.css?v=22a6b0c19d', 'pau.css?v=' + v(pcss)); app = sub(app, 'pau.js?v=03707d214d', 'pau.js?v=' + v(pau)); app = sub(app, 'ux.js?v=24baed89e7', 'ux.js?v=' + v(ux));
app = js(app);
wr('app.js', app); wr('pau.js', pau); wr('ux.js', ux); wr('estilo.css', css); wr('pau.css', pcss);
html = sub(html, '<div id="root"></div>', '<div id="root">' + top + '</div>');
html = sub(html, 'estilo.css?v=709fefa1db', 'estilo.css?v=' + v(css)); html = sub(html, 'app.js?v=44753d1cbc', 'app.js?v=' + v(app));
html = sub(html, '<script type="application/ld+json">', `<link rel="preload" href="app.js?v=${v(app)}" as="script"><link rel="preload" href="img/duo.webp" as="image" fetchpriority="high"><link rel="preload" href="pau.css?v=${v(pcss)}" as="style"><link rel="preload" href="pau.js?v=${v(pau)}" as="script" fetchpriority="low">\n<script type="application/ld+json">`);
wr('index.html', html);

// revisión: que exista cada archivo que la página menciona
const todo = ['index.html', 'app.js', 'pau.js', 'ux.js', 'estilo.css', 'pau.css'].map(rd).join('\n');
const faltan = [...new Set(todo.match(/(?:fotos|marca|letras)\/[\w-]+\.(?:webp|png|jpe?g|woff2)/g))].filter(f => !fs.existsSync(D + '/' + f));
if (faltan.length) throw new Error('Faltan archivos: ' + faltan.join(', '));
console.log('todas las fotos y letras mencionadas existen');
