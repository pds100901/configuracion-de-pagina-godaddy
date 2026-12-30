/* Adornos del brand kit (bonita.css). Si no carga, la tienda funciona igual. */
(function(){
  function mk(tag,cls,txt){var e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;return e}
  function d(host,img,css,solo){var e=mk('span','bn-d'+(solo?' bn-solo':''));e.setAttribute('aria-hidden','true');e.style.cssText='background-image:url(img/'+img+'.svg);'+css;host.appendChild(e)}
  /* pasa el final de un título a letra de firma, sin cambiar el texto */
  function firma(h,re){if(!h)return;var t=h.textContent.replace(/\s+/g,' ').trim(),m=t.match(re);if(!m)return;h.textContent=t.slice(0,m.index);h.appendChild(mk('span','bn-f',m[0]))}
  function go(){
    var h=document.querySelector('.hero'),c=document.getElementById('collage');
    if(!h||!c||h.querySelector('.bn-d'))return;
    firma(h.querySelector('h1'),/ya en Costa Rica$/);firma(document.querySelector('.gxpromo h2'),/regalo$/);
    d(h,'flor-blanca','width:170px;height:170px;left:-66px;bottom:26px',1);
    d(h,'flor-chicle','width:96px;height:96px;right:-26px;bottom:64px');
    d(h,'estrella-blanca','width:26px;height:26px;left:55%;top:52%',1);
    d(h,'estrella-blanca','width:20px;height:20px;right:5%;top:20px');
    d(c,'flor-fucsia','width:27%;height:27%;left:-15%;bottom:12%');
    d(c,'margarita','width:21%;height:21%;left:-8%;bottom:-6%');
    d(c,'margarita-sol','width:17%;height:17%;right:-9%;bottom:5%');
    var s=mk('span','bn-st','Te lo traigo');s.setAttribute('aria-hidden','true');c.appendChild(s);
    var w=mk('div','bn-w'),r=mk('div','bn-c');w.setAttribute('aria-hidden','true');
    for(var i=0;i<4;i++)['De USA a Costa Rica','Entrega inmediata','Aparta por WhatsApp'].forEach(function(t){r.appendChild(mk('span','',t));r.appendChild(mk('i',''))});
    w.appendChild(r);h.parentNode.insertBefore(w,h.nextSibling);
  }
  go();document.addEventListener('DOMContentLoaded',go);
})();
