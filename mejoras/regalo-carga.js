;(function(){
  if (typeof GiftAnim === 'undefined') return;
  var mod = null, plano = GiftAnim.play;
  function traer(){ return mod || (mod = import('./regalo3d.js?v=VERSION3D').catch(function(){ mod = null; return null; })); }
  // se baja cuando alguien abre "Arma tu regalo" o tiene algo en la lista, no antes
  document.addEventListener('click', function(e){ if (mod || gxReduced()) return; if ((e.target.closest && e.target.closest('#gx,[data-gx-open],[data-gx-pre]')) || (typeof picked !== 'undefined' && picked.size)) setTimeout(traer, 900); }, true);
  GiftAnim.play = function(o){
    if (gxReduced() || !o.items || !o.items.length) return plano.call(this, o);
    this.stop();
    var S = {dead: false, skip: false, acts: [], skipNow: function(){ S.skip = true; }}; this._t = S;
    var api = {slots: gxSlots, logo: LOGO.wide || LOGO.stack, sound: function(){ return GXA.on; }, place: gxSndPlace, ribbon: gxSndRibbon, done: gxSndDone};
    var respaldo = function(){ if (!S.dead) plano.call(GiftAnim, o); };
    o.container.innerHTML = '<p class="gb-t">' + esc(o.title || 'Preparando tu regalo…') + '</p>'; o.container.hidden = false; document.body.style.overflow = 'hidden';
    Promise.race([traer(), new Promise(function(r){ setTimeout(r, 4500); })]).then(function(m){ if (S.dead) return; if (!m) return respaldo(); return m.play(o, S, api).catch(respaldo); });
    return S;
  };
})();
