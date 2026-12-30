/* ===== UX-FACIL: capa que hace la tienda mas facil de usar (De Shopping con Pau) =====
   La carga index.html al final de su script. Si este archivo no carga, la tienda sigue funcionando igual que antes.
   1) Atajos bajo el buscador: un toque lleva a productos, promos, nuevos, regalos, sets o una categoria.
   2) Mi lista: total y boton de WhatsApp siempre a la vista, boton X para cerrar y guia cuando esta vacia.
   3) El boton flotante muestra el total y un aviso explica que sigue la primera vez que se agrega algo.
   4) La lista se guarda en el telefono de la clienta hasta que la envia (7 dias como maximo).
   5) En las tarjetas, el nombre no repite la marca que ya sale arriba.
   6) La asistente y su globito ya no tapan los botones de Mi lista. */
(function(){
  if (window.__uxFacil) return; window.__uxFacil = 1;
  const UX_CSS = `
/* ===== UX-FACIL: atajos, lista mas clara y avisos ===== */
.uxq{background:var(--p1);display:flex;gap:4px;overflow-x:auto;padding:0 10px 14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.uxq::-webkit-scrollbar{display:none}
.uxq button{flex:0 0 auto;width:66px;border:0;background:none;padding:2px 0 0;font-family:var(--sans);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;-webkit-tap-highlight-color:transparent}
.uxq i{font-style:normal;width:54px;height:54px;border-radius:50%;background:var(--paper);display:flex;align-items:center;justify-content:center;font-size:24px;line-height:1;box-shadow:0 3px 10px rgba(236,74,147,.2);transition:transform .15s}
.uxq button:nth-child(even) i{background:var(--g1)}
.uxq button:active i{transform:scale(.93)}
.uxq button:focus-visible i{outline:3px solid var(--hot);outline-offset:2px}
.uxq span{font-size:11px;font-weight:600;line-height:1.15;text-align:center;max-width:66px}
@media (min-width:760px){.uxq{justify-content:center;gap:12px;padding-bottom:18px}}
body.sheetopen #fab,body.sheetopen #pau-fab,body.sheetopen #pau-tip{display:none!important}
@media (max-width:520px){.fab{left:calc(50% - 40px);max-width:calc(100vw - 104px);padding:13px 16px;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.uxx{position:sticky;top:0;z-index:3;display:block;margin:-6px -4px -38px auto;width:38px;height:38px;border-radius:50%;border:0;background:var(--paper);color:var(--hot);font-size:16px;font-weight:700;line-height:1;cursor:pointer;font-family:var(--sans);box-shadow:0 2px 10px rgba(59,34,48,.16)}
.uxbar{position:sticky;bottom:calc(-18px - var(--safe-b,env(safe-area-inset-bottom,0px)));z-index:2;margin:12px -16px 0;padding:10px 16px calc(var(--safe-b,env(safe-area-inset-bottom,0px)) + 14px);background:var(--bg);border-top:1px solid var(--line);box-shadow:0 -8px 18px rgba(236,74,147,.12)}
.uxbar .btns{margin-top:8px}
.uxbar-t{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:13px;color:var(--mute);font-weight:600}
.uxbar-t b{font-family:var(--serif);font-size:20px;color:var(--hot)}
.panel.ux-empty>h2+p,.panel.ux-empty .codebox,.panel.ux-empty #codemsg,.panel.ux-empty #txt,.panel.ux-empty .uxbar,.panel.ux-empty .btns{display:none}
.cart-empty .ux-how{font-size:13.5px;line-height:1.45;color:var(--mute);margin:4px 14px 14px}
.cart-empty .btn{display:inline-block;flex:none;padding:13px 30px}
.uxtoast{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + var(--nav-h) + 10px);z-index:18;max-width:420px;margin:0 auto;background:var(--paper);border:2px solid var(--p2);border-radius:20px;padding:12px 40px 12px 14px;box-shadow:0 12px 30px rgba(59,34,48,.2);font-size:13.5px;line-height:1.4;color:var(--ink);animation:uxin .25s ease-out}
.uxtoast[hidden]{display:none}
.uxtoast b{color:var(--gd)}
.uxtoast .uxt-go{display:inline-block;margin-top:8px;border:0;border-radius:99px;padding:8px 16px;background:var(--hot);color:#fff;font:700 13px var(--sans);cursor:pointer}
.uxtoast .uxt-x{position:absolute;top:6px;right:6px;width:30px;height:30px;border:0;border-radius:50%;background:none;color:var(--mute);font-size:14px;cursor:pointer}
@keyframes uxin{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.uxtoast{animation:none}.uxq i{transition:none}}
@media (max-width:520px){#catalogo .srow .xfbtn span{display:inline}#catalogo .srow .xfbtn{padding:0 12px}#catalogo .srow select{max-width:31%;padding:0 6px 0 10px}#catalogo .srow .search{min-width:112px;padding-left:40px;padding-right:8px;background-position:13px 50%}}
@media (max-width:340px){#catalogo .srow .xfbtn span{display:none}}
.gb-stage .gxpk-act{width:auto}
`;
  try { const st = document.createElement('style'); st.id = 'uxcss'; st.textContent = UX_CSS; document.head.appendChild(st); } catch (_) {}
  window.__uxName = function(it){
    const n = String(it.n || ''), m = n.match(/^(.*\S)\s+[\u2013\u2014-]\s+([^\u2013\u2014]+)$/);
    if (!m) return n;
    const k = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const suf = k(m[2]), b = k(it.b || '');
    if (suf.length < 3 || !b || b === 'otros') return n;
    return (' ' + b + ' ').indexOf(' ' + suf + ' ') >= 0 ? m[1] : n;
  };
  const q = s => document.querySelector(s);
  const VS = '\uFE0F', UX_LS = 'pau_lista';
  const UX_CAT = {'Cremas y lociones': ['🧴', 'Cremas'], 'Splash y body mist': ['🌸', 'Splash'], 'Alcohol en gel': ['🫧', 'Alcohol en gel'], 'Velas y ambiente': ['\u{1F56F}' + VS, 'Velas'], 'Desodorantes': ['🌿', 'Desodorantes'], 'Cuidado personal': ['🛁', 'Cuidado personal'], 'Body wash y jabones': ['🧼', 'Jabones'], 'Labios': ['💄', 'Labios'], 'Rostro': ['🪞', 'Rostro'], 'Protector solar': ['\u2600' + VS, 'Protector solar'], 'Maquillaje': ['💄', 'Maquillaje'], 'Perfumes': ['🌷', 'Perfumes'], 'Ropa': ['👚', 'Ropa'], 'Accesorios': ['👜', 'Accesorios']};
  let uxSig = '';
  function uxShortcuts(){
    const host = q('.tsearch'); if (!host) return;
    const per = {}; ITEMS.forEach(it => { const c = it.c || 'Otros'; per[c] = (per[c] || 0) + 1; });
    const cats = Object.keys(per).filter(c => c !== 'Otros' && per[c] >= 3).sort((a, b) => per[b] - per[a]).slice(0, 5);
    const vis = id => { const s = q(id); return !!s && !s.hidden; };
    const out = [['all', '\u{1F6CD}' + VS, 'Ver todo', '']];
    if (ITEMS.some(isPromo)) out.push(['promo', '🔥', 'Promos', '']);
    if (ITEMS.some(isNew)) out.push(['new', '✨', 'Nuevos', '']);
    if (vis('#regalos5')) out.push(['g5', '🎁', 'Hasta ' + money(G5_MAX), ' data-g5go="1"']);
    if (vis('#sets')) out.push(['sets', '💕', 'Sets', '']);
    cats.forEach(c => { const m = UX_CAT[c] || ['\u{1F6CD}' + VS, c]; out.push(['cat:' + c, m[0], m[1], '']); });
    if (q('#gx')) out.push(['gx', '🎀', 'Arma tu regalo', ' data-gx-open']);
    const html = out.map(o => '<button type="button" data-uxq="' + esc(o[0]) + '"' + o[3] + '><i aria-hidden="true">' + o[1] + '</i><span>' + esc(o[2]) + '</span></button>').join('');
    if (html === uxSig) return; uxSig = html;
    let nav = q('#uxq');
    if (!nav){ nav = document.createElement('nav'); nav.id = 'uxq'; nav.className = 'uxq'; nav.setAttribute('aria-label', 'Atajos de la tienda'); host.insertAdjacentElement('afterend', nav); }
    nav.innerHTML = html;
  }
  function uxClose(){ const s = q('#sheet'); if (s) s.classList.remove('show'); const pv = q('#pv'); if (pv) pv.innerHTML = ''; }
  function uxGoCat(){ const c = q('#catalogo'); if (c) c.scrollIntoView({behavior: 'smooth', block: 'start'}); }
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const b = t.closest('[data-uxq]');
    if (b){
      const k = b.dataset.uxq; if (k === 'g5' || k === 'gx') return;   /* esos dos ya tienen su propio manejador */
      try { if (preTab !== 'now' && preTab !== '') preShow('now', false); } catch (_) {}
      if (k === 'sets'){ const s = q('#sets'); if (s) s.scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
      ADV_XB = null; XF.e = XF.t = XF.c = XF.p = XF.g = XF.s = ''; XF.open = false;
      term = ''; const f = q('#q'); if (f) f.value = '';
      brand = k === 'promo' ? 'En promo' : k === 'new' ? 'Nuevos' : 'Todos';
      cat = k.indexOf('cat:') === 0 ? k.slice(4) : 'Todas';
      chips(); draw(); uxGoCat();
      return;
    }
    if (t.closest('[data-uxclose]')){ uxClose(); return; }
    if (t.closest('[data-uxgo]')){ uxClose(); uxGoCat(); return; }
    if (t.closest('[data-uxlist]')){ uxToastHide(); sheet(); q('#sheet').classList.add('show'); return; }
    if (t.closest('[data-uxtx]')){ uxToastHide(); return; }
    /* al enviar la lista, se marca como enviada: asi no vuelve a aparecer sola en la proxima visita */
    if (t.closest('[data-gxpk="wa"]') && picked.size){ uxSave(true); return; }
    if (t.id === 'send' && picked.size) setTimeout(() => { if (t.disabled) uxSave(true); }, 0);
  });

  /* la lista se guarda en este telefono hasta que se envia */
  function uxSave(sent){
    try {
      if (!picked.size){ localStorage.removeItem(UX_LS); return; }
      const l = []; picked.forEach((n, i) => { const it = GXI[i]; if (it && it.id) l.push([it.id, n]); });
      localStorage.setItem(UX_LS, JSON.stringify({t: Date.now(), l: l, sent: sent ? 1 : 0}));
    } catch (_) {}
  }
  function uxRestore(){
    let n = 0;
    try {
      if (picked.size) return 0;
      const o = JSON.parse(localStorage.getItem(UX_LS) || 'null');
      if (!o || !Array.isArray(o.l) || o.sent || Date.now() - o.t > 7 * 864e5){ localStorage.removeItem(UX_LS); return 0; }
      o.l.forEach(p => { const i = GXI.findIndex(x => x && x.id === p[0]); if (i >= 0 && GXI[i].q > 0){ picked.set(i, Math.max(1, Math.min(GXI[i].q, Math.round(+p[1]) || 1))); n++; } });
    } catch (_) {}
    return n;
  }

  /* Mi lista: total + enviar siempre visibles, X arriba y guia si esta vacia */
  function uxSheetMount(){
    const st = q('#sendtxt'), panel = q('#sheet .panel'); if (!st || !panel || q('#uxbar')) return;
    const bar = document.createElement('div'); bar.id = 'uxbar'; bar.className = 'uxbar';
    bar.innerHTML = '<div class="uxbar-t"><span id="uxbar-n"></span><b id="uxbar-tot"></b></div>';
    const row = st.parentNode; row.parentNode.insertBefore(bar, row); bar.appendChild(row);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'uxx'; x.dataset.uxclose = '1'; x.setAttribute('aria-label', 'Cerrar mi lista'); x.textContent = '\u2715';
    panel.insertBefore(x, panel.firstChild);
  }
  function uxSheet(){
    uxSheetMount();
    const panel = q('#sheet .panel'); if (!panel) return;
    const n = units(), empty = !picked.size;
    panel.classList.toggle('ux-empty', empty);
    const a = q('#uxbar-n'), b = q('#uxbar-tot');
    if (a) a.textContent = n + (n === 1 ? ' producto' : ' productos');
    if (b) b.textContent = empty ? '' : 'Total ' + money(cartTotal(totals()));
    if (empty){ const ce = q('#rows .cart-empty'); if (ce && !ce.querySelector('[data-uxgo]')) ce.insertAdjacentHTML('beforeend', '<p class="ux-how">Toca <b>\u2661 Agregar a mi lista</b> en lo que te guste. Aqu\u00ed vas a ver tu lista con el total, lista para envi\u00e1rmela por WhatsApp.</p><button type="button" class="btn" data-uxgo="1">Ver productos</button>'); }
  }
  const sheet0 = sheet;
  sheet = function(){ const r = sheet0.apply(this, arguments); try { uxSheet(); } catch (_) {} return r; };

  /* boton flotante con total + avisos */
  let uxPrev = null, uxTimer = 0;
  function uxToastHide(){ const t = q('#uxtoast'); if (t) t.hidden = true; clearTimeout(uxTimer); }
  function uxToast(html){
    let t = q('#uxtoast');
    if (!t){ t = document.createElement('div'); t.id = 'uxtoast'; t.className = 'uxtoast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = html + '<br><button type="button" class="uxt-go" data-uxlist="1">Ver mi lista</button><button type="button" class="uxt-x" data-uxtx="1" aria-label="Cerrar aviso">\u2715</button>';
    try { const nv = q('.nav'); if (nv) t.style.top = Math.max(8, Math.round(nv.getBoundingClientRect().bottom) + 10) + 'px'; } catch (_) {}
    t.hidden = false; clearTimeout(uxTimer); uxTimer = setTimeout(uxToastHide, 8000);
  }
  function uxFirstAdd(){
    let seen = 0; try { seen = +localStorage.getItem('ux-tip') || 0; } catch (_) {}
    if (seen >= 2) return;
    try { localStorage.setItem('ux-tip', String(seen + 1)); } catch (_) {}
    uxToast('<b>\u00a1Listo! Ya est\u00e1 en tu lista 💕</b><br>Sigue eligiendo y, cuando termines, toca <b>Ver mi lista</b> para envi\u00e1rmela por WhatsApp.');
  }
  function uxTipHide(){ const tp = q('#pau-tip'); if (tp) tp.hidden = true; }
  function uxFabText(n){ const f = q('#fab'); if (f && n > 0) f.textContent = '\u2665 Ver mi lista (' + n + ') \u00b7 ' + money(cartTotal(totals())); }
  function uxFab(){
    const n = units(); uxFabText(n);
    const sh = q('#sheet'), gx = q('#gx');
    if (uxPrev !== null && n === uxPrev + 1 && !(sh && sh.classList.contains('show')) && !(gx && !gx.hidden)) uxFirstAdd();
    if (n === 0) uxToastHide();
    if (n > 0) uxTipHide();   /* el globito de la asistente no debe tapar el boton de la lista */
    if (uxPrev !== null) uxSave(false);
    uxPrev = n;
  }
  const fab0 = fab;
  fab = function(){ const r = fab0.apply(this, arguments); try { uxFab(); } catch (_) {} return r; };
  fab.last = fab0.last;

  function uxInit(){
    try { uxShortcuts(); } catch (_) {}
    try { uxSheetMount(); } catch (_) {}
    let back = 0;
    try { back = uxRestore(); draw(); if (back) fab(); } catch (_) {}   /* draw(): aplica los nombres cortos y la lista guardada */
    try { uxPrev = units(); uxFabText(uxPrev); } catch (_) { uxPrev = 0; }
    if (back) try { uxToast('<b>Guardamos tu lista 💕</b><br>Aqu\u00ed sigue lo que elegiste la \u00faltima vez.'); } catch (_) {}
    /* la ventana de Mi lista avisa al resto de la pagina: asi la asistente y el boton flotante no tapan el boton de enviar */
    try { const sh = q('#sheet'); if (sh && 'MutationObserver' in window){ const sync = () => document.body.classList.toggle('sheetopen', sh.classList.contains('show')); new MutationObserver(sync).observe(sh, {attributes: true, attributeFilter: ['class']}); sync(); } } catch (_) {}
    try { const f = q('#q'); if (f && window.matchMedia && matchMedia('(max-width:520px)').matches) f.placeholder = 'Buscar'; } catch (_) {}
  }
  uxInit();
  setTimeout(() => { try { uxShortcuts(); } catch (_) {} }, 1500);
  setTimeout(() => { try { uxShortcuts(); } catch (_) {} }, 5000);
  setTimeout(() => { try { uxTipHide(); } catch (_) {} }, 15000);   /* el globito de la asistente se guarda solo; ella sigue en su boton */
})();
/* UX-FACIL-END */
