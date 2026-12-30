// Empaque del regalo en 3D: caja, papel de seda, productos reales, tapa, listón y lazo.
import {WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, BufferGeometry, BufferAttribute, BoxGeometry, PlaneGeometry, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector3, Color, CanvasTexture, Texture, RepeatWrapping, SRGBColorSpace, NeutralToneMapping, PCFShadowMap, DoubleSide, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, PMREMGenerator, ShapeGeometry, Shape, ExtrudeGeometry} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 3.4, D = 2.7, H = 1.3, TH = .07, LIP = .4, LW = W + .14, LD = D + .14, TOP = H + .05;
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), P = (t, a, d) => cl((t - a) / d, 0, 1), mix = (a, b, t) => a + (b - a) * t;
const out3 = x => 1 - Math.pow(1 - x, 3), io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const spring = (x, w = 13, k = 5) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(w * x) * (1 - x);
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function noiseTex(size, fn, rep){
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), d = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++){ const v = fn(i % size, (i / size) | 0); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t;
}
/* cinta: malla que sigue un recorrido. at(s, v) devuelve el punto; v va de -1 a 1 a lo ancho */
function strip(n, m, at){
  const pos = new Float32Array((n + 1) * (m + 1) * 3), uv = new Float32Array((n + 1) * (m + 1) * 2), ix = [], p = new Vector3(), g = new BufferGeometry();
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++){ const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(ix); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.userData.set = f => {
    let k = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++, k++){ f(i / n, j / m * 2 - 1, p); pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; uv[k * 2] = i / n; uv[k * 2 + 1] = j / m; }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  };
  g.userData.set(at); return g;
}
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; setTimeout(() => r(i.complete && i.naturalWidth ? i : null), 2500); });
const tex = (img, an) => { const t = new Texture(img); t.colorSpace = SRGBColorSpace; t.anisotropy = an; t.needsUpdate = true; return t; };

export async function play(o, S, api){
  const host = o.container;
  host.innerHTML = '<button class="gxpk-skip" data-gxpk="skip">Saltar ›</button><button class="gxpk-snd" data-gxpk="snd" aria-label="Sonido">' + (api.sound() ? '🔊' : '🔇') + '</button><canvas class="g3" aria-hidden="true"></canvas><div class="g3-t"><p class="gb-t" id="gxpk-t"></p><p class="gb-sub">Con cariño, De Shopping con Pau 💕</p><div class="gxpk-act" id="gxpk-act" hidden></div></div>';
  host.hidden = false; document.body.style.overflow = 'hidden';
  const $ = s => host.querySelector(s), say = s => { const e = $('#gxpk-t'); if (e && e.textContent !== s) e.textContent = s; };
  say(o.title || 'Preparando tu regalo…');
  const cv = $('canvas'), R = new WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'});
  const trash = [R]; let raf = 0;
  const kill = () => { cancelAnimationFrame(raf); removeEventListener('resize', size); scene.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material){ for (const k of ['map', 'bumpMap']) if (m.material[k]) m.material[k].dispose(); m.material.dispose(); } }); trash.forEach(x => x.dispose()); R.forceContextLoss(); };
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 60), all = new Group(); scene.add(all);
  R.toneMapping = NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap;
  const an = Math.min(8, R.capabilities.getMaxAnisotropy()), pm = new PMREMGenerator(R), env = pm.fromScene(new RoomEnvironment(), .04); trash.push(pm, env); scene.environment = env.texture; scene.environmentIntensity = .46;
  let dist = 12, look = .5;
  function size(){
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h;
    const t = Math.tan(cam.fov * Math.PI / 360); dist = Math.max(4.9 / (2 * t * cam.aspect), 6.6 / (2 * t)); cam.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);

  const sun = new DirectionalLight('#fff2e6', 2.5); sun.position.set(-2.7, 8, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025;
  Object.assign(sun.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18}); scene.add(sun, new HemisphereLight('#fff6f4', '#e9b3c6', .5));
  const floor = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({color: '#7c2f4c', opacity: .15})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // sombra de contacto, suave
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.filter = 'blur(9px)'; x.fillStyle = 'rgba(110,40,66,.62)'; x.fillRect(24, 24, 80, 80); const t = new CanvasTexture(c), m = new Mesh(new PlaneGeometry(W * 1.6, D * 1.6), new MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})); m.rotation.x = -Math.PI / 2; m.position.y = .004; all.add(m); }

  const r = rnd(77), grain = noiseTex(128, () => 150 + r() * 105, [3, 3]), sat = noiseTex(64, (x, y) => 190 + (y % 4 < 2 ? 40 : 0) + r() * 14, [1, 6]);
  const paper = c => new MeshStandardMaterial({color: c, roughness: .72, bumpMap: grain, bumpScale: .35});
  const mk = (g, m, pa, c = true, v = true) => { const x = new Mesh(g, m); x.castShadow = c; x.receiveShadow = v; pa.add(x); return x; };
  const pink = paper('#f5b5cb'), inner = paper('#fbe3ea');

  /* ---- caja ---- */
  const box = new Group(); all.add(box);
  mk(new RoundedBoxGeometry(W, TH, D, 2, .02), inner, box).position.y = TH / 2;
  for (const s of [-1, 1]){
    mk(new RoundedBoxGeometry(W, H, TH, 3, .025), pink, box).position.set(0, H / 2, s * (D - TH) / 2);
    mk(new RoundedBoxGeometry(TH, H, D, 3, .025), pink, box).position.set(s * (W - TH) / 2, H / 2, 0);
    mk(new PlaneGeometry(W - TH * 2, H - .05), inner, box, false).position.set(0, H / 2, s * (D / 2 - TH - .004)); box.children.at(-1).rotation.y = s > 0 ? Math.PI : 0;
    mk(new PlaneGeometry(D - TH * 2, H - .05), inner, box, false).position.set(s * (W / 2 - TH - .004), H / 2, 0); box.children.at(-1).rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
  /* ---- papel de seda arrugado ---- */
  const seda = new MeshStandardMaterial({color: '#fff6f8', roughness: .82, side: DoubleSide, flatShading: true, emissive: '#ffdfe8', emissiveIntensity: .1});
  const crump = (w, d, nx, nz, amp, edge) => {
    const g = new PlaneGeometry(w, d, nx, nz), p = g.attributes.position;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), f = Math.abs(Math.sin(x * 3.1 + y * 1.7)) * .5 + Math.abs(Math.sin(y * 4.3 - x * 2.3)) * .35 + r() * .42; p.setZ(i, (f - .6) * amp * (edge ? cl((y + d / 2) / .3, .12, 1) : 1)); if (edge && y > d / 2 - .001) p.setY(i, y - r() * edge); else if (Math.abs(x) < w / 2 - .01) p.setX(i, x + (r() - .5) * .05); }
    g.computeVertexNormals(); return g;
  };
  const bed = mk(crump(W - TH * 2 - .02, D - TH * 2 - .02, 34, 28, .2), seda, box, false); bed.rotation.x = -Math.PI / 2; bed.position.y = .4;
  const flaps = [[0, -1, W - .3, 1.5, 0], [-1, 0, D - .3, 1.55, .1], [1, 0, D - .3, 1.55, .2], [0, 1, W - .3, 1.35, .3]].map(([x, z, w, d, dl], k) => {
    const pv = new Group(); pv.position.set(x * (W / 2 - TH - .17), H - .2 + k * .018, z * (D / 2 - TH - .17)); pv.rotation.y = Math.atan2(-x, -z); box.add(pv);
    const hg = new Group(); pv.add(hg); const g = crump(w, d, 26, 12, .13, .22); g.translate(0, d / 2 - .02, 0); mk(g, seda, hg); return {hg, dl, front: z > 0};
  });

  /* ---- productos: sus fotos reales recortadas ---- */
  const items = o.items.slice(0, 12), n = Math.max(1, items.length), sl = api.slots(n).map(p => p).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const ord = items.map((it, k) => ({it, k})).sort((a, b) => b.it.cm - a.it.cm), IW = W - .34, ID = D - .34;
  const imgs = await Promise.all([...items.map(i => load(i.img)), load(api.logo)]); if (S.dead){ kill(); return; }
  // tamaños proporcionales entre sí, ajustados para llenar bien la caja
  const raw = it => { const ar = it.ar || 1, w = Math.max(.42, (it.cm || 12) * Math.min(1, ar) * .092); return [w, w / ar]; };
  const fill = cl(Math.sqrt(IW * ID * .5 / Math.max(.01, items.reduce((a, it) => { const [w, h] = raw(it); return a + w * h; }, 0))), .7, 1.9);
  const prods = ord.map(({it, k}, q) => {
    const im = imgs[k]; if (!im) return null; const p = sl[q], ar = im.naturalWidth / im.naturalHeight;
    let [w] = raw(it), h = w / ar; const f = Math.min(fill, IW * .7 / w, ID * .92 / h); w *= f; h *= f;
    const m = new Mesh(new PlaneGeometry(w, h, 8, 1), new MeshStandardMaterial({map: tex(im, an), alphaTest: it.framed ? 0 : .45, alphaToCoverage: !it.framed, roughness: .62, side: DoubleSide, envMapIntensity: .8}));
    { const g = m.geometry, a = g.attributes.position; for (let i = 0; i < a.count; i++){ const u = a.getX(i) / (w / 2); a.setZ(i, Math.sqrt(Math.max(0, 1 - u * u * .86)) * Math.min(.17, w * .2)); } g.computeVertexNormals(); }  // redondea el frasco para que le pegue la luz
    m.castShadow = m.receiveShadow = true; const g = new Group(); g.add(m); m.rotation.x = -Math.PI / 2 + .13; box.add(g);
    const x = cl((p[0] - 50) / 60 * IW, -IW / 2 + w / 2, IW / 2 - w / 2), z = cl((p[1] - 51) / 50 * ID, -ID / 2 + h / 2, ID / 2 - h / 2);
    return {g, x, z, y: .66 + q * .045, rot: [-7, 5, 8, -5, 6, -8, 4, 7, -4, 5, -6, 3][k % 12] * -Math.PI / 180, sp: k % 2 ? 1 : -1, hit: false};
  }).filter(Boolean).sort((a, b) => a.z - b.z); prods.forEach((p, i) => { p.y = .66 + i * .022; });

  /* ---- tapa ---- */
  const lid = new Group(); all.add(lid);
  mk(new RoundedBoxGeometry(LW, .06, LD, 3, .025), pink, lid).position.y = TOP - .03;
  for (const s of [-1, 1]){ mk(new RoundedBoxGeometry(LW, LIP, .05, 3, .02), pink, lid).position.set(0, TOP - LIP / 2, s * (LD / 2 - .025)); mk(new RoundedBoxGeometry(.05, LIP, LD, 3, .02), pink, lid).position.set(s * (LW / 2 - .025), TOP - LIP / 2, 0); }

  /* ---- listón satinado ---- */
  const satin = new MeshPhysicalMaterial({color: '#d63a78', roughness: .36, sheen: 1, sheenRoughness: .35, sheenColor: new Color('#ffb3d0'), bumpMap: sat, bumpScale: .07, side: DoubleSide, envMapIntensity: 1.5});
  const RW = .2, wrap = (half, ax) => {   // recorrido: sube por un lado, cruza la tapa y baja por el otro
    const e = half + .016, y = TOP + .014, c = .06, L = [y - c, Math.PI * c / 2, 2 * (e - c), Math.PI * c / 2, y - c], T = L.reduce((a, b) => a + b);
    const at = (s, q) => { let a; if (s < L[0]) return q.set(e, s, 0, 1, 0); s -= L[0]; if (s < L[1]){ a = s / c; return q.set(e - c + Math.cos(a) * c, y - c + Math.sin(a) * c, 0, Math.cos(a), Math.sin(a)); } s -= L[1]; if (s < L[2]) return q.set(e - c - s, y, 0, 0, 1); s -= L[2]; if (s < L[3]){ a = Math.PI / 2 + s / c; return q.set(-e + c + Math.cos(a) * c, y - c + Math.sin(a) * c, 0, Math.cos(a), Math.sin(a)); } s -= L[3]; return q.set(-e, y - c - s, 0, -1, 0); };
    const q = {set(a, b, _, d, f){ this.a = a; this.b = b; this.nx = d; this.ny = f; return this; }}; let done = -1;
    const geo = strip(110, 2, (u, v, p) => p.set(0, 0, 0)), m = mk(geo, satin, all); m.frustumCulled = false; m.visible = false;
    return {grow(k){ if (k === done) return; done = k; m.visible = k > 0; if (!k) return; const Rv = T * k, lift = 1 - P(k, .86, .14);
      geo.userData.set((u, v, p) => { const s = u * Rv; at(s, q); const z = Math.max(0, (s - Rv + .95) / .95), l = z * z * .62 * lift + (ax ? .008 : 0), a = q.a + q.nx * l, b = Math.max(.01, q.b + q.ny * l), w = v * RW; ax ? p.set(-a, b, w) : p.set(w, b, a); }); }};
  };
  const r1 = wrap(LD / 2, 0), r2 = wrap(LW / 2, 1);

  /* ---- lazo ---- */
  const bow = new Group(); bow.position.set(0, TOP + .03, 0); bow.scale.setScalar(1.2); all.add(bow);
  const loop = (pts, w) => { const c = new CatmullRomCurve3(pts.map(a => new Vector3(a[0], a[1], 0)), false, 'centripetal'), q = new Vector3(); return strip(56, 8, (u, v, p) => { c.getPoint(u, q); const k = Math.pow(Math.sin(Math.PI * u), .7), ww = w * (.3 + .7 * k), f = (1 - k) * .05 * Math.cos(v * 7); p.set(q.x + Math.abs(q.x) * v * v * -.05, q.y + f - v * v * .03 * k, v * ww); }); };
  const big = [[.02, .1], [.34, .09], [.82, .1], [1.13, .27], [1.12, .55], [.82, .68], [.42, .5], [.02, .2]], loops = [];
  for (const [s, y, k, tz, dl] of [[-1, .42, .82, .16, 0], [1, -.42, .82, .16, .05], [-1, -.12, 1, 0, .16], [1, .12, 1, 0, .22]]){ const g = new Group(); g.rotation.y = y; const m = mk(loop(big.map(a => [a[0] * s * k, a[1] * k + tz * .4]), .25 * k), satin, g); bow.add(g); loops.push({g, m, s, dl}); }
  const kn = mk(strip(48, 14, (u, v, p) => { const a = u * Math.PI * 2, f = 1 - Math.pow(Math.abs(v), 3) * .3 + .035 * Math.cos(v * 13); p.set(v * .15 * (1 + .12 * Math.sin(a)), Math.sin(a) * .15 * f, -Math.cos(a) * .2 * f); }), satin, bow); kn.position.y = .19;
  const tail = (dx, dz, L) => { const nx = -dz, nz = dx, geo = strip(48, 6, (u, v, p) => p.set(0, 0, 0)), m = mk(geo, satin, bow); m.frustumCulled = false; m.visible = false; let done = -1;
    return {grow(k){ if (k === done) return; done = k; m.visible = k > .01; geo.userData.set((u, v, p) => { const s = u * (L - .17 * (1 - Math.abs(v))) * k, w = RW * v * cl(.45 + s * 1.6, 0, 1), sw = Math.sin(s * 3.2) * .07; p.set(dx * s + nx * (w + sw), .035 + Math.abs(Math.sin(s * 4.1 + .3)) * .1 * k + .13 * Math.exp(-s * 5) + v * v * .012, dz * s + nz * (w + sw)); }); }}; };
  const t1 = tail(-.72, .69, 1.5), t2 = tail(.86, .5, 1.42);

  /* ---- etiqueta con el logo ---- */
  const tag = new Group(); tag.position.set(0, .16, .1); bow.add(tag); tag.visible = false;
  { const w = 1.2, h = .707, c = document.createElement('canvas'); c.width = 672; c.height = 396; const x = c.getContext('2d'); x.fillStyle = '#fffaf5'; x.fillRect(0, 0, 672, 396); x.strokeStyle = '#e9b7c8'; x.lineWidth = 4; x.beginPath(); x.roundRect(20, 20, 632, 356, 26); x.stroke();
    const im = imgs.at(-1); if (im){ const k = Math.min(560 / im.naturalWidth, 310 / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; x.drawImage(im, 356 - a / 2, 198 - b / 2, a, b); }
    x.fillStyle = '#c98a63'; x.beginPath(); x.arc(52, 198, 13, 0, 7); x.fill();
    const card = new Group(); card.position.set(.42, -.07, .55); card.rotation.y = -.16; tag.add(card); const q = .09, sh = new Shape(); sh.moveTo(q, 0); sh.lineTo(w - q, 0); sh.quadraticCurveTo(w, 0, w, q); sh.lineTo(w, h - q); sh.quadraticCurveTo(w, h, w - q, h); sh.lineTo(q, h); sh.quadraticCurveTo(0, h, 0, h - q); sh.lineTo(0, q); sh.quadraticCurveTo(0, 0, q, 0);
    const g = new ExtrudeGeometry(sh, {depth: .018, bevelEnabled: false}), uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w, ps.getY(i) / h); g.translate(0, -h / 2, 0);
    const t = tex(c, an), m = mk(g, new MeshStandardMaterial({map: t, roughness: .8}), card); m.rotation.x = -Math.PI / 2; m.rotation.x += .06; m.position.y = .04;
    mk(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, .05, 0), new Vector3(.2, .12, .22), new Vector3(.36, .03, .44), new Vector3(.51, -.005, .56)]), 24, .011, 6), new MeshStandardMaterial({color: '#c98a63', roughness: .7}), tag); }

  /* ---- confeti de papel ---- */
  const NC = 90, conf = new InstancedMesh(new PlaneGeometry(.1, .07), new MeshStandardMaterial({roughness: .6, side: DoubleSide}), NC), dm = new Object3D(), cs = ['#ec4a93', '#f9b4d1', '#fff6f8', '#ffd77a', '#bcd6ae'].map(c => new Color(c)); conf.visible = false; conf.frustumCulled = false; scene.add(conf);
  const cf = Array.from({length: NC}, (_, i) => { conf.setColorAt(i, cs[i % 5]); return {x: (r() - .5) * 7, z: (r() - .5) * 5, y: 5 + r() * 5, v: 1.5 + r() * 1.1, a: r() * 6, w: 2 + r() * 4}; });

  /* ---- guion ---- */
  const per = Math.min(.34, 2.1 / n), FALL = .62, T0 = .75, T1 = T0 + per * (prods.length - 1) + FALL + .75, TL = T1 + .75, T2 = TL + 1.5, T3 = T2 + .95, T4 = T3 + 1, TE = T4 + 1.55;
  const cues = [[TL + 1.22, api.place], [T2, () => { api.ribbon(); say('Atando el listón…'); }], [T3, api.ribbon], [T4, api.ribbon], [TE - .35, api.done], [TE, finish]]; let ci = 0, ended = 0, yaw = 0, vy = 0, drag = null, t = 0, last = 0;
  function finish(){
    ended = t; say(o.wa ? '¡Tu pedido está listo! 💕' : '¡Tu regalo está listo! 💕'); const sk = $('.gxpk-skip'); if (sk) sk.hidden = true;
    if (o.wa){ const ac = $('#gxpk-act'), sb = $('.gb-sub'); sb.hidden = true; ac.innerHTML = '<a class="btn" data-gxpk="wa" target="_blank" rel="noopener">💬 Abrir WhatsApp con mi lista</a><button class="btn g" data-gxpk="close">Seguir viendo</button>'; ac.firstChild.href = o.wa; ac.hidden = false; }
    else setTimeout(() => { if (!S.dead && o.onDone) o.onDone(); }, S.skip ? 700 : 2300);
  }
  cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag == null) return; vy = (e.clientX - drag) * .008; yaw += vy; drag = e.clientX; }); cv.addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });

  function pose(t){
    const a = out3(P(t, 0, .7)); all.scale.setScalar(mix(.9, 1, a)); all.position.y = mix(.5, 0, a); cv.style.opacity = P(t, 0, .35);
    let kick = 0;
    prods.forEach((p, i) => {
      const s = t - T0 - i * per, f = cl(s / FALL, 0, 1), g = p.g; g.visible = s > 0; if (s <= 0) return;
      const b = s - FALL, bo = b > 0 && b < .3 ? Math.sin(b / .3 * Math.PI) * .2 : b >= .3 && b < .46 ? Math.sin((b - .3) / .16 * Math.PI) * .05 : 0;
      g.position.set(p.x + p.sp * .5 * (1 - f), mix(5.4, p.y, f * f) + bo, p.z - .3 * (1 - f)); const tw = b < 0 ? 1 - f : 0;
      g.rotation.set(tw * 1.1, p.rot + p.sp * tw * 1.3 + (b > 0 ? Math.exp(-b * 7) * Math.sin(b * 22) * .07 * p.sp : 0), p.sp * tw * .55);
      if (b > 0){ kick += Math.exp(-b * 9) * Math.sin(b * 34) * .035; if (!p.hit){ p.hit = true; if (!S.skip) api.place(); } }
    });
    bed.position.y = .4 + kick; box.scale.y = 1 + kick * .25;
    for (const f of flaps){ const k = io(P(t, T1 + f.dl, .75)), br = Math.sin(t * 1.7 + f.dl * 9) * .02 * (1 - k); f.hg.rotation.x = mix(f.front ? -.62 : -.3, 1.52, k) + br + kick; }
    const l = P(t, TL, 1.25), le = 1 - Math.pow(1 - l, 2.6), tl = Math.pow(1 - l, 1.4); lid.visible = t > TL; lid.position.set(tl * 1.1, (1 - le) * 5, -tl * .7); lid.rotation.set(tl * .5, tl * -.35, tl * -.32);
    const th = t - TL - 1.22; if (th > 0){ const q = Math.exp(-th * 9) * Math.sin(th * 30) * .02; all.scale.y *= 1 - q; }
    r1.grow(io(P(t, T2, .95))); r2.grow(io(P(t, T3, .95)));
    kn.scale.setScalar(Math.max(.001, spring(P(t, T4 - .05, .6), 9, 6))); kn.visible = t > T4 - .05;
    for (const p of loops){ const k = spring(P(t, T4 + p.dl, 1.15), 15, 5.5); p.m.visible = t > T4 + p.dl; p.m.scale.set(Math.max(.001, k), Math.max(.001, k * mix(.55, 1, P(t, T4 + p.dl, .5))), mix(.6, 1, P(t, T4 + p.dl, .35))); p.m.rotation.z = p.s * (1 - k) * .55; }
    const tk = out3(P(t, T4 + .15, .85)); t1.grow(tk); t2.grow(tk);
    const g = P(t, T4 + .65, .9); tag.visible = g > 0; tag.rotation.set(-(1 - spring(g, 12, 5)) * .9, (1 - out3(g)) * -.7, 0); tag.scale.setScalar(Math.max(.001, out3(cl(g * 2.5, 0, 1))));
    const c = t - TE + .4; conf.visible = c > 0 && c < 8; if (conf.visible){ cf.forEach((p, i) => { const y = p.y - c * p.v * 1.5, on = y > .02; dm.position.set(p.x + Math.sin(c * 1.6 + p.a) * .35, Math.max(.02, y), p.z); dm.rotation.set(on ? c * p.w : -Math.PI / 2, p.a + c, on ? c * p.w * .6 : 0); dm.scale.setScalar(1 - P(c, 6.5, 1.4)); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix); }); conf.instanceMatrix.needsUpdate = true; }
    if (drag == null){ vy *= .94; yaw += vy; }
    const k = io(P(t, TL, 2.4)), el = mix(1.06, .74, k) - .02, az = mix(-.12, .2, io(P(t, 0, TE))) + (t > TE ? Math.sin((t - TE) * .45) * .16 : 0) + yaw * -1, ds = dist * mix(.97, 1, k) * (1 + .1 * (1 - a));
    cam.position.set(Math.sin(az) * Math.cos(el) * ds, look + Math.sin(el) * ds, Math.cos(az) * Math.cos(el) * ds); cam.lookAt(0, look - .25, 0);
  }
  S.jump = x => { t = x; }; S.marks = {T0, T1, TL, T2, T3, T4, TE}; S.hold = false;
  const frame = now => {
    if (S.dead || !host.contains(cv)){ kill(); return; }
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!S.hold) t += dt;
    if (S.skip && t < TE){ t = TE; while (ci < cues.length - 1) ci++; }
    while (ci < cues.length && t >= cues[ci][0]) cues[ci++][1]();
    pose(t); R.render(scene, cam);
  };
  cv.addEventListener('webglcontextlost', () => { if (!S.dead && !ended){ cancelAnimationFrame(raf); finish(); } });
  pose(0); R.compile(scene, cam); raf = requestAnimationFrame(frame);
}
