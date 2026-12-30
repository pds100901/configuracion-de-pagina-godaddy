/* Personajes 3D animados + asistente Pau (De Shopping con Pau) */
(function(){
"use strict";
var IMG="img/";
var H={
  products:function(){return ITEMS.map(function(p){return{id:p.id,name:p.n,brand:p.b,cat:p.c,price:p.p,desc:p.d||"",img:p.i,note:p.pr?"promo por cantidad":p.sp?"promo jabones":p.q===1?"última unidad":""}})},
  open:function(id){openDetail(id)},
  pre:function(){try{return PRE.map(function(p){return{id:p.id,name:p.n,brand:p.b,cat:p.c,price:p.pr?PROMO.single:p.p,desc:p.d||"",img:p.i,eta:p.eta||"",q:p.q,pre:1}})}catch(e){return[]}},
  goPre:function(id){try{window.__preShow&&window.__preShow("pre",true);setTimeout(function(){var c=document.querySelector('.pvc[data-id="'+id+'"]');if(c)c.scrollIntoView({behavior:"smooth",block:"center"})},450)}catch(e){}},
  money:function(n){return money(n)},
  wa:"https://wa.me/"+WA,
  extra:function(){
    var o=[],t=CFG.trip||{};
    if(CFG.updated)o.push("Catálogo actualizado el "+CFG.updated+".");
    if(t.on&&t.date&&new Date(t.date+"T"+(t.time||"09:00")+":00-06:00")>new Date())o.push("Próximo viaje de compras: sale el "+t.date+" (año-mes-día)"+(t.deadline?", encargos hasta "+t.deadline:"")+". "+(t.text||""));
    (CFG.trips||[]).forEach(function(v){if(v&&v.date)o.push("Viaje programado: "+v.date+(v.note?" · "+v.note:"")+(v.deadline?" · encargos hasta "+v.deadline:""))});
    var b=CFG.banner||{};if(b.on&&(b.title||b.text))o.push("Aviso vigente: "+[b.title,b.text].filter(Boolean).join(" — "));
    var pr=CFG.promo,sp=CFG.soap;
    if(pr)o.push("Precio por cantidad en Bath & Body Works y Victoria’s Secret (productos marcados «promo por cantidad»): 1 por "+money(pr.single)+", 2 o más a "+money(pr.each)+" c/u (se pueden combinar).");
    if(sp)o.push("Jabones en promo: 1 por "+money(sp.q1)+" · 2 por "+money(sp.q2)+" · 3 por "+money(sp.q3)+".");
    (CFG.faq||[]).forEach(function(f){var q=f&&(f.q||f.p||f.t),a=f&&(f.a||f.r);if(q&&a)o.push("P: "+q+" R: "+a)});
    return o.join("\n");
  },
  chars:function(a){
    a.swap("#collage .hphoto","duo.webp","hero3","Paula y Oswald, de De Shopping con Pau, con su bolsa de compras");
    a.swap("img.couple","pose-laptop.webp","about3","Paula y Oswald buscando tus productos");
    a.swap("img.trip-art","pose-viaje.webp","pose3","Paula y Oswald listos para viajar");
    a.face(".duo img[data-art=paula]","pau-0.webp");
    a.face(".duo img[data-art=oz]","osw-0.webp");
    a.face(".heads img[data-art=paula2]","pau-1.webp");
    a.face(".heads img[data-art=oz2]","osw-1.webp");
    a.face("#empty img.empty-art","osw-4.webp");
    a.face(".cart-empty img.empty-art","pau-3.webp");
    var h=document.querySelector("#encargos h2.st");
    if(h&&!h.dataset.p3){h.dataset.p3="1";var s=a.scene("pose-cajas.webp","pose3 enc3","Paula y Oswald con tus encargos");h.after(s);scenes.push(s)}
  }
};
var KB={
  hello:"¡Hola! Soy Pau 💕, la asistente virtual de la tienda. Contame qué andás buscando o para quién es el regalo y te doy ideas. También te explico envíos, pagos y cómo pedir.",
  tip:"¿Te ayudo a elegir? 💕 Preguntame lo que querás",
  chips:["Recomendame algo","Regalo de hasta ₡10.000","¿Cómo hago un pedido?","¿Cómo son los envíos?","¿Qué formas de pago hay?","Quiero algo que no está aquí"],
  fallback:"Uy, de eso no tengo el dato seguro 🙈. Podés preguntarme por productos, precios, envíos, pagos, garantías o encargos; o escribirle directo a Pau por WhatsApp y ella te confirma.",
  info:[
   "- Qué es: De Shopping con Pau es un servicio de personal shopper en Costa Rica. Paula y Oswald (Oz), una pareja de emprendedores costarricenses de Alajuela, compran personalmente en Estados Unidos (Orlando y Miami) y traen los pedidos. Viajan cada ~2 meses. También gestionan pedidos de SHEIN y Temu (se manda el link y cotizan). Eslogan: «¡Vos lo elegís, nosotros te lo traemos!».",
   "- El catálogo de esta página es de productos que YA están en Costa Rica (entrega inmediata). Las existencias cambian rápido.",
   "- Cómo comprar del catálogo: tocar «Agregar a mi lista» en cada producto, abrir «Mi lista», aplicar código de descuento si se tiene, y tocar «Enviar mi lista por WhatsApp»; Pau confirma y aparta.",
   "- Encargos (lo que no está en el catálogo), 5 pasos: 1) Elegís de lo disponible o mandás el link o la foto de lo que buscás en tiendas de Estados Unidos (sección «Encarga lo que no ves»). 2) Te cotizan el precio en colones por WhatsApp; el envío se paga al final. 3) Apartás con el 50%; sin adelanto no se hace el encargo. 4) Compran en Orlando y Miami durante el viaje y lo envían a Costa Rica por barco (de 15 a 22 días aproximadamente); los artículos muy caros, como un iPhone, vienen por avión. 5) Te avisan cuando llega; tenés 15 días para pagar el otro 50% más el envío y recibirlo.",
   "- Entrega: Uber Flash (no lo enviamos ni lo cotizamos: la clienta lo solicita desde la app de Uber y coordinamos por WhatsApp la recogida en El Coyol de Alajuela; la tarifa la da la app, por eso el costo no está publicado); Correos de Costa Rica: ₡2.500 en el GAM y ₡3.000 fuera del GAM, después del primer kilo según el peso; Ruta propia: ₡1.000 El Coyol (hasta 2 km a la redonda) · ₡2.000 Alajuela · ₡2.500 GAM · ₡3.500 zonas alejadas, sin límite de peso; Retiro en El Coyol de Alajuela con cita previa.",
   "- Pago: SINPE Móvil y tarjeta.",
   "- Garantías: si te arrepentís y todavía no se ha comprado el producto, se devuelve todo lo abonado; si ya se compró pero aún se puede devolver a la tienda, también se reintegra completo. Si hay un error o el producto llega dañado, el cliente no asume ningún costo: reposición, cambio o reembolso según corresponda (reportarlo pronto, de preferencia con fotos). Avisan por WhatsApp cuando llega el pedido. El pedido se entrega completo, en un solo envío.",
   "- Políticas: anticipo del 50% para confirmar; el 50% restante en máximo 15 días naturales desde que se notifica la llegada; plazo máximo para retirar: un mes calendario desde la llegada a Costa Rica; pedidos sujetos a disponibilidad hasta confirmar la compra; el envío marítimo tarda de 15 a 22 días (estimado, puede variar por aduanas o transporte); en pedidos personalizados el cliente confirma talla, color, modelo y presentación; si ya se compró y la tienda no admite devolución, se revisa el caso.",
   "- Códigos de descuento: se escriben en «Mi lista». No aplican a productos en promoción; pueden pedir compra mínima y tener fecha de vencimiento. Vos NO conocés ni compartís códigos.",
   "- «Arma tu regalo»: herramienta de la página (banner de arriba) que arma una canasta de regalo según para quién es, sus gustos y el presupuesto (₡10.000, ₡15.000, ₡25.000 o ₡40.000).",
   "- Contacto: WhatsApp +506 6055 9019. Instagram @deshoppingconpau.",
   "- No hay información publicada sobre horarios de atención ni comisión del servicio: para eso, WhatsApp. La tarifa de Uber Flash la da la app de Uber al solicitarlo."
  ].join("\n"),
  faq:[
   {k:["hola","buenas","buenos dias","buenas tardes","que tal"],a:"¡Hola! 💕 Contame qué andás buscando: un regalo, algo para vos, o si tenés dudas de envíos y pagos."},
   {k:["como pido","como hago","hacer un pedido","como compro","como comprar","como funciona","apartar","aparto","pedido","pedir"],a:"¡Fácil! 🛍️\n1. Tocá «Agregar a mi lista» en lo que te guste.\n2. Abrí «Mi lista» (arriba a la derecha).\n3. Tocá «Enviar mi lista por WhatsApp» y Pau te confirma y te lo aparta.\nLo del catálogo ya está en Costa Rica, así que es entrega inmediata."},
   {k:["envio","envios","entrega","entregan","correos","uber","flash","ruta","retiro","retirar","coyol","domicilio","llega","mandan"],a:"Así podés recibirlo 📦\n• **Uber Flash**: vos lo solicitás desde la app de Uber y coordinamos por WhatsApp la recogida en El Coyol; la tarifa la da la app\n• **Correos de Costa Rica**: ₡2.500 en el GAM y ₡3.000 fuera del GAM (después del primer kilo, según el peso)\n• **Nuestra ruta**: ₡1.000 El Coyol (a 2 km a la redonda) · ₡2.000 Alajuela · ₡2.500 GAM · ₡3.500 zonas alejadas, sin límite de peso\n• **Retiro** en El Coyol de Alajuela, con cita previa"},
   {k:["pago","pagos","pagar","sinpe","tarjeta","efectivo","transferencia","forma de pago","formas de pago"],a:"Aceptamos **SINPE Móvil** y **tarjeta** 💳. Para los encargos se aparta con el 50% y el resto se paga cuando llega."},
   {k:["encargo","encargar","no esta","no veo","no lo veo","traer","traen","estados unidos","usa","link","cotiz","shein","temu","iphone","otra tienda"],a:"¡Claro que sí! ✈️ Si querés algo que no está aquí, bajá a «Encarga lo que no ves» y mandá el link o la foto: te cotizamos en colones por WhatsApp. Se aparta con el 50% y lo traemos en el próximo viaje (por barco tarda de 15 a 22 días aprox.). También hacemos pedidos de SHEIN y Temu."},
   {k:["cuanto tarda","cuanto dura","tiempo","dias","demora","cuando llega","barco","avion"],a:"Lo del catálogo ya está en Costa Rica: entrega inmediata 🎉. Los encargos vienen por barco y tardan de 15 a 22 días aproximadamente después de la compra; los artículos muy caros (como un iPhone) vienen por avión."},
   {k:["garantia","garantias","devolucion","devolver","reembolso","danado","dañado","roto","error","cambio","cancelar","cancelo","arrepient"],a:"Tranqui, estás cubierta 💕\n• Si te arrepentís y aún no hemos comprado tu producto, te devolvemos todo lo abonado (y también si todavía se puede devolver a la tienda).\n• Si hay un error o llega dañado, no pagás nada: gestionamos reposición, cambio o reembolso. Avisanos pronto, ojalá con fotos."},
   {k:["codigo","cupon","descuento","promo","promocion","oferta","2x","por cantidad"],a:"Los precios por cantidad se aplican solos en «Mi lista» 🔥 (por ejemplo en Bath & Body Works y Victoria’s Secret, llevando 2 o más sale más barato cada uno). Si tenés un código de descuento, lo escribís ahí mismo; los códigos no aplican a productos en promoción."},
   {k:["viaje","viajan","cuando viajan","proximo viaje","orlando","miami"],a:"Viajamos a Orlando y Miami cada ~2 meses ✈️. Si hay un viaje próximo, arriba en la página aparece la cuenta regresiva. Escribinos antes de que salgamos y encargá lo que querás."},
   {k:["donde estan","ubicacion","ubicados","direccion","tienda fisica","local","alajuela"],a:"Estamos en Alajuela 📍. No hay tienda física abierta al público: podés retirar en El Coyol de Alajuela con cita previa, o te lo enviamos."},
   {k:["whatsapp","telefono","numero","contacto","hablar con","persona","humano","instagram","redes"],a:"Podés escribirle a Pau por WhatsApp al +506 6055 9019 o en Instagram @deshoppingconpau 💬"},
   {k:["regalo armado","canasta","arma tu regalo","armar regalo","armar un regalo"],a:"¡Tenemos «Arma tu regalo»! 🎁 Tocá el banner de arriba, decinos para quién es, qué le gusta y tu presupuesto, y te armamos una canasta con lo disponible."},
   {k:["quien eres","quien sos","sos real","eres real","robot","bot","inteligencia artificial"," ia"],a:"Soy la versión virtual de Pau 🤖💕: una asistente automática que te ayuda a elegir y resuelve dudas. La Pau de verdad te atiende por WhatsApp."},
   {k:["gracias","muchas gracias","genial","perfecto","listo"],a:"¡Con mucho gusto! 💕 Aquí estoy si necesitás algo más."}
  ]
};

/* ---------- personajes 3D ---------- */
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function scene(file,cls,alt){
  var w=el("span","p3 p3-in "+cls);
  w.appendChild(el("span","p3-blob"));
  var t=el("span","p3-tilt"),f=el("span","p3-float"),i=el("img","p3-img");
  i.src=IMG+file;i.alt=alt||"";i.draggable=false;i.decoding="async";
  f.appendChild(i);t.appendChild(f);w.appendChild(t);
  w.appendChild(el("span","p3-ground"));
  ["s1","s2","s3"].forEach(function(s){w.appendChild(el("span","p3-sp "+s,"✦"))});
  w.addEventListener("click",function(){w.classList.remove("tap");void w.offsetWidth;w.classList.add("tap")});
  return w;
}
var scenes=[];
function swap(sel,file,cls,alt,all){
  var list=all?document.querySelectorAll(sel):[document.querySelector(sel)];
  Array.prototype.forEach.call(list,function(old){
    if(!old||old.dataset.p3)return;
    var s=scene(file,cls,alt);s.dataset.p3="1";
    old.replaceWith(s);scenes.push(s);
  });
}
function face(sel,file,alt){
  Array.prototype.forEach.call(document.querySelectorAll(sel),function(im,n){
    if(im.dataset.p3)return;im.dataset.p3="1";
    im.src=IMG+(typeof file==="function"?file(n,im):file);if(alt)im.alt=alt;
    im.classList.add("face3");if(n%2)im.classList.add("b");
  });
}
function applyChars(){ try{ H.chars({swap:swap,face:face,scene:scene,IMG:IMG}); }catch(e){} }

/* inclinación 3D siguiendo el puntero (y el giroscopio en celular) */
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
var raf=0,px=0,py=0;
function tilt(){
  raf=0;
  scenes.forEach(function(s){
    if(!s.isConnected)return;
    var r=s.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight)return;
    var dx=(px-(r.left+r.width/2))/innerWidth,dy=(py-(r.top+r.height/2))/innerHeight;
    dx=Math.max(-1,Math.min(1,dx*1.6));dy=Math.max(-1,Math.min(1,dy*1.6));
    s.style.setProperty("--ry",(dx*16).toFixed(2)+"deg");
    s.style.setProperty("--rx",(-dy*10).toFixed(2)+"deg");
    s.style.setProperty("--sx",(-dx*14).toFixed(1)+"px");
  });
}
function move(x,y){px=x;py=y;if(!raf)raf=requestAnimationFrame(tilt)}
if(!reduce){
  addEventListener("pointermove",function(e){move(e.clientX,e.clientY)},{passive:true});
  addEventListener("scroll",function(){
    // en celular (sin puntero) el personaje gira suave al hacer scroll
    if(matchMedia("(hover:none)").matches)move(innerWidth*(.5+.35*Math.sin(scrollY/160)),innerHeight*.45);
  },{passive:true});
}

/* ---------- asistente ---------- */
var FACES={hola:"pau-0.webp",feliz:"pau-1.webp",pensando:"pau-2.webp",sorpresa:"pau-3.webp",amor:"pau-4.webp",tierna:"pau-5.webp"};
Object.keys(FACES).forEach(function(k){var p=new Image();p.src=IMG+FACES[k]});
var fab,tip,box,log,chips,input,sendBtn,headImg,busy=false,history=[],sample=null,sampleTried=false,aiOff=!(function(){try{return localStorage.getItem("pau-owner")==="1"}catch(e){return false}})(),moodT=0;

function mood(m,back){
  if(!headImg)return;
  clearTimeout(moodT);
  [headImg,fab.firstChild].forEach(function(i){i.src=IMG+FACES[m];i.classList.remove("sw");void i.offsetWidth;i.classList.add("sw")});
  if(back)moodT=setTimeout(function(){mood("hola")},back);
}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
function cash(n){try{return H.money(n)}catch(e){return "₡"+Number(n||0).toLocaleString("es-CR")}}
function products(){try{return (H.products()||[]).filter(function(p){return p&&p.name})}catch(e){return[]}}

function bubble(who,text){var m=el("div","pm-m "+who);if(text!=null)rich(m,text);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
function rich(node,text){
  node.textContent="";
  String(text).split(/(\*\*[^*]+\*\*)/).forEach(function(part){
    if(/^\*\*[^*]+\*\*$/.test(part))node.appendChild(el("b",null,part.slice(2,-2)));
    else if(part)node.appendChild(document.createTextNode(part));
  });
}
function cards(ids){
  var all=products().concat(H.pre()),seen={},list=[];
  ids.forEach(function(id){var p=all.filter(function(x){return String(x.id)===String(id)})[0];if(p&&!seen[p.id]){seen[p.id]=1;list.push(p)}});
  if(!list.length)return;
  var row=el("div","pm-cards");
  list.slice(0,12).forEach(function(p){
    var c=el("button","pm-card");c.type="button";
    var ph=el("span","ph2");
    if(p.img){var i=el("img");i.src=p.img;i.alt="";i.loading="lazy";ph.appendChild(i)}else ph.textContent="🛍️";
    c.appendChild(ph);c.appendChild(el("em",null,p.name));c.appendChild(el("b",null,cash(p.price)));
    c.addEventListener("click",function(){try{if(p.pre)H.goPre(p.id);else H.open(p.id);if(innerWidth<=520)toggle(false)}catch(e){}});
    row.appendChild(c);
  });
  log.appendChild(row);log.scrollTop=log.scrollHeight;
}
function waBtn(){
  var a=el("a","pm-wa","Escribirle a Pau por WhatsApp");a.href=H.wa;a.target="_blank";a.rel="noopener";
  log.appendChild(a);log.scrollTop=log.scrollHeight;
}

/* búsqueda de productos (la usa la IA como herramienta y también el modo sin IA) */
var STOP="de la el los las un una unos unas y o para con que en por me te se mi tu es al del algo tienen tiene hay busco quiero necesito ando buscando recomiendas recomienda recomendame recomiendame sugerencia sugerencias sugieres regalo regalar como cual cuales mas menos hasta bajo precio colones mil favor porfa hola pau gracias seria puede puedes dame muestrame ver productos producto cosas cosa disponible disponibles".split(" ");
function search(q,max,cat){
  var words=norm(q).split(/[^a-z0-9ñ]+/).filter(function(w){return w.length>2&&STOP.indexOf(w)<0});
  var c=norm(cat);
  var out=products().map(function(p){
    var hay=norm([p.name,p.brand,p.cat,p.desc].join(" ")),s=0;
    words.forEach(function(w){var st=w.replace(/(es|s)$/,"");if(hay.indexOf(w)>=0)s+=3;else if(st.length>2&&hay.indexOf(st)>=0)s+=2});
    if(c&&norm(p.cat).indexOf(c)>=0)s+=4;
    if(norm(p.name).indexOf(norm(q).trim())>=0&&norm(q).trim().length>2)s+=4;
    return{p:p,s:s};
  }).filter(function(x){return (max?x.p.price<=max:true)&&(words.length||c?x.s>0:true)});
  out.sort(function(a,b){return b.s-a.s||a.p.price-b.p.price});
  return out.slice(0,8).map(function(x){return x.p});
}
function budget(t){
  var n=norm(t),m=n.match(/(\d{1,3}(?:[.,\s]\d{3})+|\d+)\s*(mil|k)?/);
  if(!m||!/(menos|hasta|bajo|maximo|presupuesto|no mas|₡|colones|mil|\dk)/.test(n))return 0;
  var v=parseInt(m[1].replace(/[.,\s]/g,""),10);if(m[2]||v<1000)v*=1000;return v;
}
function brief(p){return{id:p.id,nombre:p.name,marca:p.brand||"",categoria:p.cat||"",precio:cash(p.price),nota:p.note||""}}

/* respuesta sin IA: motor local ampliado (no gasta nada). La IA solo entra si el motor no entiende. */
var SYN={perfume:["fragancia","colonia","perfumes","aroma"],crema:["locion","hidratante","cremas","body lotion"],jabon:["body wash","gel de bano","jabones","ducha"],splash:["body mist","mist","brillo corporal"],labial:["gloss","lip","labios","balsamo"],maquillaje:["makeup","base","rubor","sombras","mascara de pestanas","delineador"],cabello:["pelo","shampoo","champu","acondicionador"],vela:["velas","candle","aromatica"],mascarilla:["mask","facial","skincare","piel"]};
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;var p=[],i,j;for(j=0;j<=n;j++)p[j]=j;for(i=1;i<=m;i++){var prev=p[0];p[0]=i;for(j=1;j<=n;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a.charAt(i-1)===b.charAt(j-1)?0:1));prev=t}}return p[n]}
function toks(n){return n.split(/[^a-z0-9ñ]+/).filter(Boolean)}
function hit(n,ws,k){
  if(k.indexOf(" ")>=0||k.length<5)return n.indexOf(k)>=0?1:0;
  if(n.indexOf(k)>=0)return 1;
  var tol=k.length>=9?2:1;
  for(var i=0;i<ws.length;i++){var w=ws[i];if(w.length<4)continue;if(w.indexOf(k)===0||k.indexOf(w)===0&&w.length>=5)return .9;if(lev(w,k)<=tol)return .8}
  return 0;
}
function infoLine(pre){var l=KB.info.split("\n").filter(function(x){return x.indexOf("- "+pre)===0})[0]||"";return l.replace(/^- [^:]+:\s*/,"")}
var EXTRA=[
 {k:["horario","horarios","abierto","abren","atienden","a que hora","hasta que hora"],a:"No tengo publicado un horario de atención 🕒. Escribile a Pau por WhatsApp y ella te responde apenas pueda 💕",wa:1},
 {k:["disponible","disponibles","stock","quedan","queda","existencia","agotado","se acabo","se agoto","todavia hay"],a:"El catálogo muestra solo lo que ya está en Costa Rica y cambia rápido 📦. Si algo no aparece, se agotó, pero casi siempre se puede traer por encargo ✈️ ¿Qué estás buscando?"},
 {k:["original","originales","autentico","autenticos","falso","replica","replicas","imitacion","copia"],a:"En belleza y perfumería trabajamos solo con productos originales, comprados directamente en tiendas de Estados Unidos ✨"},
 {k:["comision","cuanto cobran por","cuanto cobra por","cobran por traer","costo del servicio"],a:"La comisión del servicio no está publicada: escribile a Pau por WhatsApp con lo que querés y te cotiza el total antes de que apartés 💕",wa:1},
 {k:["tallas","talla","medidas","medida","tamano","color disponible","colores"],a:"De tallas, colores y medidas no tengo el dato seguro 🙈. Escribile a Pau por WhatsApp y ella te lo confirma.",wa:1},
 {k:["mi pedido","ya llego mi","estado de mi pedido","rastreo","rastrear","tracking","donde esta mi","cuando llega mi"],a:"Yo no puedo ver el estado de pedidos 🙈. Escribile a Pau por WhatsApp y ella te dice en qué va el tuyo 📦",wa:1},
 {k:["mayoreo","por mayor","revender","reventa","comprar muchos","descuento por volumen"],a:"Para compras grandes o reventa lo mejor es hablarlo directo con Pau por WhatsApp 💬",wa:1},
 {k:["adelanto","anticipo","50%","la mitad","saldo","plazo","cuanto tengo para pagar","dias para pagar","retirar el pedido","cuanto tiempo tengo"],a:"Así funciona el pago 💳\n"+(infoLine("Políticas")||"Se aparta con el 50% y el resto se paga al llegar el pedido, en máximo 15 días naturales desde el aviso.")},
 {k:["donde compran","en que tiendas","que tiendas","de donde traen","de donde son","orlando","miami","florida"],a:"Paula y Oz compran personalmente en tiendas de Orlando y Miami (Florida) ✈️ Si buscás algo de una tienda o marca en particular, mandale el link o la foto a Pau y te lo cotiza."},
 {k:["quienes son","quien es pau","quien es oz","paula","oswald","nosotros","sobre ustedes"],a:"Somos Paula y Oswald (Oz), una pareja de emprendedores de Alajuela 💕 Compramos personalmente en Estados Unidos y te lo traemos a Costa Rica."},
 {k:["cambios","cambiar","me quedo mal","no me gusto","llego danado","llego malo"],a:"Tranqui 💕 Si hay un error o un daño en el producto, no tiene costo para vos. Escribile a Pau por WhatsApp con una foto y lo resuelve.",wa:1}
];
KB.faq=KB.faq.concat(EXTRA);
var W="Escribile a Pau por WhatsApp y ella te lo confirma 💬";
var EXTRA2=[
 // Comprar del catálogo
 {k:["agregar a mi lista","agregar a la lista","como agrego","anadir","añadir"],a:"En cada producto tocá **«Agregar a mi lista»**. Cuando termines, abrí «Mi lista» (arriba a la derecha) y envialá por WhatsApp 💕"},
 {k:["donde esta mi lista","donde veo mi lista","ver mi lista","carrito","mi carrito","mi lista"],a:"«Mi lista» está arriba a la derecha de la página 🛍️ Ahí ves lo que agregaste, aplicás tu código y la enviás por WhatsApp."},
 {k:["enviar mi lista","mandar mi lista","enviar la lista","como envio mi pedido","enviar pedido"],a:"En «Mi lista» tocá **«Enviar mi lista por WhatsApp»**. Pau recibe tu pedido, lo confirma y te lo aparta 💕"},
 {k:["quitar de mi lista","sacar de la lista","borrar de la lista","eliminar de la lista","quitar producto","me equivoque"],a:"En «Mi lista» podés ajustar lo que llevás. Si no encontrás cómo quitar algo o ya la enviaste, "+W,wa:1},
 {k:["cambiar cantidad","mas unidades","menos unidades","cambiar la cantidad"],a:"En «Mi lista» podés cambiar cuántas unidades llevás de cada producto. Si ya enviaste tu lista, "+W,wa:1},
 {k:["cuanto tiempo apartan","cuanto dura el apartado","hasta cuando apartan","me lo guardan","me lo apartan","apartado"],a:"Cuando enviás tu lista, Pau la confirma y te aparta lo que hay disponible 💕 El tiempo que lo guardan no está publicado: "+W,wa:1},
 {k:["pagar al recibir","contra entrega","pago al recibir","pago contra entrega"],a:"De pago contra entrega no tengo el dato publicado 🙈. Las formas de pago son SINPE Móvil y tarjeta. "+W,wa:1},
 {k:["datos de pago","numero de sinpe","a que numero pago","cuenta para pagar","cuenta bancaria","iban"],a:"Pau te pasa los datos de pago por WhatsApp cuando confirma tu pedido 💳 (aceptamos SINPE Móvil y tarjeta)."},
 {k:["recargo tarjeta","comision tarjeta","cuotas","tasa cero","pagar en cuotas","a plazos"],a:"De recargos o cuotas con tarjeta no tengo el dato publicado 🙈. "+W,wa:1},
 {k:["dolares","pagar en dolares","aceptan dolares"],a:"Los precios están en colones. Si querés pagar de otra forma, "+W,wa:1},
 {k:["factura","comprobante","recibo","factura electronica"],a:"De facturas o comprobantes no tengo el dato publicado 🙈. "+W,wa:1},
 {k:["compra minima","minimo de compra","monto minimo","minimo para comprar"],a:"No tengo publicado un mínimo de compra para el catálogo 🛍️. (Algunos códigos de descuento sí piden compra mínima.)"},
 {k:["dos productos","2 productos","llevar 2","llevar dos","combinar","mezclar marcas"],a:"Los precios por cantidad se aplican solos en «Mi lista» 🔥. Si querés saber si podés combinar productos o marcas en una misma promo, "+W,wa:1},
 {k:["primera compra","descuento nuevo","descuento para nuevas","cliente nueva"],a:"De descuentos por primera compra no tengo el dato publicado 🙈. Si tenés un código, lo escribís en «Mi lista». "+W,wa:1},
 {k:["como consigo un codigo","donde consigo un codigo","dame un codigo","tienen codigos","cual es el codigo","un cupon"],a:"Los códigos los comparte Pau (por ejemplo en sus redes o por WhatsApp); yo no los conozco 🤫. Si tenés uno, lo escribís en «Mi lista»."},
 {k:["mi codigo no funciona","codigo invalido","no me deja el codigo","no aplica el codigo","codigo vencido"],a:"Puede ser por una de estas razones: el código no aplica a productos en promoción, pide una compra mínima o ya venció. Si seguís con problemas, "+W,wa:1},
 {k:["dos codigos","varios codigos","usar 2 codigos"],a:"De usar más de un código a la vez no tengo el dato publicado 🙈. "+W,wa:1},
 // Envíos
 {k:["envio a alajuela","cuanto cuesta alajuela","envio alajuela"],a:"En Alajuela, con nuestra **ruta propia**, el envío cuesta ₡2.000 📦 (en El Coyol y hasta 2 km a la redonda, ₡1.000; o retirás en El Coyol con cita previa)."},
 {k:["envio al gam","gran area metropolitana","san jose","heredia","cartago","envio gam"],a:"En el GAM podés recibirlo por **nuestra ruta** (₡2.500, sin límite de peso) o por **Correos de Costa Rica** (₡2.500 el primer kilo) 📦"},
 {k:["zonas alejadas","guanacaste","limon","puntarenas","zona rural","lejos","fuera del gam","envio a guanacaste","envio a limon","envio a puntarenas","enviar a guanacaste","enviar a zona rural","envio fuera del gam"],a:"Fuera del GAM: **ruta propia ₡3.500** (sin límite de peso) o **Correos ₡3.000** el primer kilo 📦 Escribile a Pau para ver cuál te conviene según tu zona.",wa:1},
 {k:["peso","kilo","kilos","pesado","pasa del kilo","mas de un kilo"],a:"Con Correos, el precio base cubre el primer kilo y después se cobra según el peso. Con nuestra ruta propia no hay límite de peso 📦"},
 {k:["envio gratis","gratis el envio","envio incluido","sin costo de envio"],a:"De envío gratis no tengo el dato publicado 🙈. "+W,wa:1},
 {k:["cuanto cuesta uber","costo uber flash","uber flash cuanto"],a:"Uber Flash lo solicitás vos desde la app de Uber 💕 La tarifa te la da la app; acá no está publicada porque depende del trayecto. La recogida es en El Coyol de Alajuela; para coordinarla: "+W,wa:1},
 {k:["cuanto tarda correos","tiempo de correos","cuanto tarda la ruta","cuando llega mi envio","hora de entrega"],a:"Los tiempos de entrega de Correos y de la ruta propia no están publicados: "+W,wa:1},
 {k:["envio al coyol","entrega en el coyol","envio coyol","entrega coyol","cuanto cuesta el coyol","coyol 2 km","a la redonda","cerca del coyol","envio en el coyol"],a:"En El Coyol y hasta **2 km a la redonda** te lo llevamos con nuestra ruta por solo **₡1.000** 🚗 Escribile a Pau para coordinar el día. (Si preferís, también podés retirar en El Coyol con cita previa.)"},
 {k:["direccion del retiro","donde retiro","cita para retirar","como retiro","retirar pedido"],a:"El retiro es en El Coyol de Alajuela, con cita previa 📍 Pau coordina el día y la hora contigo por WhatsApp."},
 {k:["fuera de costa rica","envian a panama","envian a nicaragua","internacional","otros paises"],a:"Trabajamos para Costa Rica 🇨🇷. Si estás fuera del país, "+W,wa:1},
 {k:["cambiar direccion","otra direccion","otra provincia","enviar a otra persona","enviar a un amigo"],a:"Para cambiar la dirección o enviar a otra persona, "+W,wa:1},
 {k:["me avisan","avisan cuando llega","como se cuando llega","notifican"],a:"Sí 💕 Te avisamos por WhatsApp cuando llega tu pedido."},
 // Encargos
 {k:["como cotizan","cotizacion","cuanto me sale","cuanto cobran en total","precio total"],a:"Mandás el link o la foto de lo que querés (en «Encarga lo que no ves») y Pau te cotiza el precio en colones por WhatsApp. El envío se paga al final ✈️"},
 {k:["amazon","ebay","nike","adidas","sephora","ulta","walmart","target","tienda de estados unidos"],a:"¡Sí! ✈️ Podés encargar de tiendas de Estados Unidos: mandá el link o la foto y Pau te cotiza y te confirma si se puede traer."},
 {k:["ropa","zapatos","tenis","bolso","cartera","joyeria","electronica","celular","computadora","consola"],a:"Casi todo se puede encargar ✈️ Mandá el link o la foto y Pau te cotiza. Los artículos muy caros (como un iPhone) vienen por avión. En pedidos de ropa o calzado, vos confirmás talla, color y modelo."},
 {k:["maquillaje","skincare","cuidado de la piel","belleza"],a:"En belleza y perfumería trabajamos con productos originales 💄 Mirá lo disponible en el catálogo o encargá lo que no veas mandando el link."},
 {k:["hasta cuando puedo encargar","fecha limite","antes del viaje","a tiempo para el viaje","cuando salen"],a:"Para entrar en el próximo viaje hay que encargar antes de que salgamos ✈️ Arriba en la página aparece la cuenta regresiva si hay viaje próximo; ahí también se ve la fecha límite."},
 {k:["cuanto es el adelanto","cuanto abono","el adelanto","50%","50 por ciento"],a:"El adelanto para apartar un encargo es del **50%**; sin adelanto no se hace el encargo 💕"},
 {k:["cuando pago el resto","pagar la otra mitad","segundo pago","cuanto tiempo para pagar"],a:"Cuando te avisamos que llegó tu pedido, tenés **15 días naturales** para pagar el otro 50% más el envío 💳"},
 {k:["si no pago","no pago a tiempo","se pasa el plazo","pasar los 15 dias","vence el plazo"],a:"De lo que pasa si se pasa el plazo no tengo el dato publicado. "+W+" Lo mejor es avisarle antes de que venza 💕",wa:1},
 {k:["plazo para retirar","cuanto tiempo para retirar","un mes","cuando debo retirar"],a:"El plazo máximo para retirar tu pedido es de **un mes calendario** desde que llega a Costa Rica 📍"},
 {k:["por partes","entrega parcial","pedido incompleto","recibir una parte","todo junto","un solo envio"],a:"El pedido se entrega **completo, en un solo envío** 📦"},
 {k:["pedido personalizado","talla","color","modelo","presentacion","tamano","version"],a:"En pedidos personalizados, vos confirmás la talla, el color, el modelo y la presentación antes de comprar 💕 Mandá el link o la foto con esos detalles."},
 {k:["se agota en la tienda","no hay en la tienda","no lo encuentran","disponibilidad en la tienda","si no lo consiguen"],a:"Los pedidos están sujetos a disponibilidad hasta que se confirma la compra. Si algo no se consigue, no se hace el encargo y no pagás de más 💕"},
 {k:["cambia el precio","precio final","puede subir","me cobran mas","precio fijo"],a:"El precio que Pau te cotiza por WhatsApp es el que se confirma al apartar con el adelanto 💕. Si querés saber algo más sobre cambios de precio, "+W,wa:1},
 {k:["impuestos","aduana","aduanas","retencion","tributos"],a:"El envío marítimo tarda de 15 a 22 días aproximadamente y puede variar por aduanas o transporte. De impuestos no tengo el dato publicado: "+W,wa:1},
 {k:["iphone","apple","airpods","ipad","macbook","apple watch","avion"],a:"Los artículos muy caros, como un iPhone, vienen **por avión** ✈️ para que lleguen más rápido y seguros. Pedile la cotización a Pau por WhatsApp con el modelo, color y capacidad.",wa:1},
 // Garantías
 {k:["me llego danado","llego roto","llego mal","producto danado","llego defectuoso"],a:"Lamento eso 🥺 Si llega dañado, no pagás ningún costo: gestionamos reposición, cambio o reembolso. Avisale pronto a Pau por WhatsApp, ojalá con fotos.",wa:1},
 {k:["producto equivocado","me mandaron otro","no es lo que pedi","llego otra cosa"],a:"Si hubo un error con tu pedido, no asumís ningún costo: se repone, se cambia o se reembolsa 💕 Mandale fotos a Pau por WhatsApp.",wa:1},
 {k:["ya lo compraron","ya compraron mi pedido","tienda no acepta devolucion","no se puede devolver"],a:"Si ya se compró y la tienda no admite devolución, se revisa el caso con vos 💕. "+W,wa:1},
 {k:["me arrepenti","ya no lo quiero","quiero cancelar mi pedido","cancelar encargo"],a:"Si te arrepentís y todavía no se compró tu producto, se te devuelve todo lo abonado 💕 Si ya se compró pero aún se puede devolver a la tienda, también se reintegra completo. Avisale a Pau lo antes posible.",wa:1},
 // Productos
 {k:["para mi mama","para mama","para mi mami","dia de la madre"],a:"Para mamá, las cremas y fragancias suelen gustar mucho 💕 Probá «Arma tu regalo» (banner de arriba) o decime tu presupuesto y te muestro opciones."},
 {k:["para mi novia","para mi novio","para mi pareja","aniversario","san valentin"],a:"Para tu pareja armá un detalle lindo con «Arma tu regalo» 🎁 (banner de arriba) o contame tu presupuesto y qué le gusta, y te recomiendo."},
 {k:["para mi amiga","para una amiga","para mi hermana","para mi prima","para mi jefa","para una compa"],a:"¡Qué lindo detalle! 🎁 Contame tu presupuesto y qué le gusta, o armá la canasta en «Arma tu regalo» (banner de arriba)."},
 {k:["para un hombre","para mi papa","para mi esposo","para el","regalo para hombre"],a:"Para él, mirá lo que haya de cuidado personal y fragancias en el catálogo 🎁 Decime tu presupuesto y te muestro opciones."},
 {k:["para ninos","para una nina","para mi hija","para un bebe","para adolescente"],a:"Para peques y adolescentes, contame la edad y tu presupuesto y te muestro lo que hay disponible 🎁"},
 {k:["que es un splash","que es body mist","diferencia perfume y splash","splash o perfume","splash vs perfume"],a:"El **splash** (body mist) es una fragancia más ligera y fresca para el cuerpo; el **perfume** es más concentrado y dura más. Mirá las opciones disponibles y te muestro tarjetas 💕"},
 {k:["marcas","que marcas","que marcas tienen","con que marcas trabajan"],a:"En el catálogo hay productos de Bath & Body Works, Victoria’s Secret y otras marcas, y se actualiza según el stock ✨ Contame cuál buscás y te muestro lo disponible."},
 {k:["muestras","tester","probar antes","oler antes"],a:"De muestras o testers no tengo el dato publicado 🙈. "+W,wa:1},
 {k:["fotos reales","mas fotos","otra foto","foto del producto","como se ve"],a:"Las fotos del catálogo son de los productos disponibles. Si querés ver más fotos de alguno, "+W,wa:1},
 {k:["fecha de vencimiento","caducidad","cuando vence el producto","lote"],a:"De fechas de vencimiento o lote no tengo el dato publicado 🙈. "+W,wa:1},
 {k:["que traen en el proximo viaje","que van a traer","lista del viaje","novedades del viaje"],a:"Lo que viene en el próximo viaje depende de los encargos y lo que encuentren en las tiendas ✈️ Escribile a Pau por WhatsApp para pedirle lo que querés que traiga.",wa:1},
 // Confianza y contacto
 {k:["es confiable","es seguro","estafa","es real el negocio","puedo confiar","fraude"],a:"Entiendo la duda 💕 Somos Paula y Oz, de Alajuela, y atendemos por WhatsApp. En la página podés ver opiniones de clientas y pedidos que ya llegaron. Si querés, hablá directo con Pau antes de apartar."},
 {k:["opiniones","resenas","testimonios","clientas contentas","que dicen de ustedes"],a:"En la página hay una sección con **opiniones de clientas** y otra de pedidos que ya llegaron 💕 Bajá un poquito y las ves."},
 {k:["reclamo","queja","mal servicio","no me han respondido","no me contestan"],a:"Lamento que haya pasado eso 🥺 Escribile directo a Pau por WhatsApp al +506 6055 9019 para que lo resuelva.",wa:1},
 {k:["trabajar con ustedes","quiero vender","ser revendedora","empleo","colaboracion","influencer","canje"],a:"¡Gracias por el interés! 💕 Para alianzas o colaboraciones, escribile directo a Pau por WhatsApp.",wa:1},
 {k:["tiktok","facebook","youtube","redes sociales","en que redes estan"],a:"Nuestro Instagram es @deshoppingconpau 📲 y abajo en la página también aparecen los íconos de nuestras redes."},
 {k:["llamar","llamada","puedo llamar","hablar por telefono"],a:"Atendemos por WhatsApp: +506 6055 9019 💬"},
 {k:["puedo ir a la tienda","puedo pasar a ver","ver los productos en persona","visitar","ir a ver"],a:"No hay tienda física abierta al público 📍 Pero podés retirar en El Coyol de Alajuela con cita previa; coordinalo con Pau por WhatsApp."},
 {k:["equivoque en mi pedido","cambiar mi pedido","cambiar el producto","agregar algo a mi pedido","sumar a mi pedido"],a:"Para cambiar o sumar algo a un pedido que ya enviaste, "+W,wa:1},
 {k:["volver a pedir","repetir pedido","lo mismo otra vez","recompra"],a:"¡Con gusto! 💕 Agregalo otra vez a «Mi lista» si sigue disponible, o escribile a Pau por WhatsApp para encargarlo."},
 {k:["tarjeta de regalo","gift card","caja de regalo","empacado para regalo","empaque de regalo","dedicatoria"],a:"En «Arma tu regalo» ves cómo queda tu canasta 🎁 Si querés tu regalo empacado de una forma especial o con dedicatoria, "+W,wa:1},
 {k:["ayuda","no entiendo","que puedes hacer","que sabes","como me ayudas","en que me ayudas"],a:"Puedo ayudarte a elegir productos por presupuesto o para quién es, y explicarte envíos, pagos, encargos, garantías y cómo hacer tu pedido 💕 Probá escribirme, por ejemplo: «regalo de ₡15.000» o «¿cómo son los envíos?»."},
 {k:["adios","chao","hasta luego","nos vemos","bye"],a:"¡Hasta pronto! 💕 Aquí estoy cuando me necesités."},
 {k:["ok","vale","entiendo","claro","de acuerdo","dale"],a:"¡Perfecto! 💕 ¿Te ayudo con algo más?"},
 {k:["chiste","cuentame algo","aburrida","aburrido"],a:"Te cuento uno 🛍️: ¿por qué la maleta de Pau nunca se queja? ¡Porque siempre viaja llena de ilusiones! 😄 ¿Te ayudo a elegir algo?"},
 {k:["buenas noches","buen dia","feliz dia","feliz navidad","feliz cumple"],a:"¡Muchas gracias, igualmente! 💕 Contame qué andás buscando."},
 {k:["te quiero","eres linda","que linda","amo","me encanta"],a:"¡Qué lindo! 💕 Me alegra mucho. ¿Te ayudo a encontrar algo?"},
 {k:["mal servicio del chat","no me sirvio","no me ayudaste","no entendiste","no es lo que pregunte"],a:"Perdón 🙈 A veces no entiendo bien. Intentá decirlo de otra forma o escribile a Pau por WhatsApp para que te ayude directo.",wa:1}
,
 {k:["fin de semana","sabado","domingo","feriado","feriados","atienden domingo"],a:"No tengo publicado el horario de atención 🕒 (ni si atienden fines de semana o feriados). "+W,wa:1},
 {k:["tengo una duda","una pregunta","puedo preguntar","consulta","quisiera saber"],a:"¡Claro, preguntame lo que querás! 💕 Puedo ayudarte con productos, envíos, pagos, encargos y garantías."},
 {k:["clientas frecuentes","cliente frecuente","fidelidad","puntos","premios","sorteo","sorteos"],a:"De programas de clientas frecuentes, puntos o sorteos no tengo datos publicados 🙈. Seguí el Instagram @deshoppingconpau para enterarte de novedades y promos."},
 {k:["vale la pena","es bueno","lo recomiendan","cual me recomiendan","mas vendido","el mas vendido","mas popular"],a:"¡Te ayudo a elegir! 💕 Decime tu presupuesto y para quién es (o qué te gusta) y te muestro opciones del catálogo."},
 {k:["en stock","hay existencias","hay en costa rica","ya esta en costa rica","entrega inmediata"],a:"Todo lo del catálogo **ya está en Costa Rica**: entrega inmediata 🎉 (las existencias cambian rápido, por eso conviene apartar pronto)."},
 {k:["puedo apartar sin pagar","reservar sin pagar","apartar sin adelanto","reservar"],a:"Los productos del catálogo los apartás enviando tu lista por WhatsApp; Pau te confirma cómo pagar. Para **encargos**, se aparta con el 50% de adelanto 💕"},
 {k:["tiempo de respuesta","cuanto tardan en responder","cuando me responden","responden rapido"],a:"Pau responde por WhatsApp apenas puede 💬 No tengo un horario publicado: "+W,wa:1},
 {k:["se puede pagar por partes","pagar en partes","abonar","abonos"],a:"Para encargos se aparta con el 50% y el otro 50% se paga cuando llega tu pedido (más el envío). De otros abonos, "+W,wa:1},
 {k:["que significa agotado","por que no aparece","ya no esta","desaparecio","no lo encuentro en el catalogo"],a:"Si un producto ya no aparece, se agotó 😔 Pero muchas veces se puede traer por encargo: escribile a Pau por WhatsApp con el nombre o una foto.",wa:1},
 {k:["ver todos los productos","todo el catalogo","que tienen","que venden","que ofrecen"],a:"Bajá por la página y mirá el catálogo completo 🛍️ Se actualiza según el stock en Costa Rica. Si me decís tu presupuesto o para quién es, te recomiendo opciones."}
];
KB.faq=KB.faq.concat(EXTRA2);
KB.faq=KB.faq.concat([
 {k:["como funciona la preventa","como reservo","como reservar","reservar un producto","reservar antes","reserva de preventa"],a:"La preventa es para productos que ya compramos y todavía vienen en camino ⏳ Entrás a la pestaña **«Preventa»** (arriba del catálogo), elegís lo que querés y tocás «Reservar por WhatsApp». Se reserva con el **50% de adelanto**; cuando llega te avisamos y pagás el resto en máximo **15 días**: si no pagás en ese plazo, la reserva se libera y el adelanto no se devuelve. Pau confirma tu reserva por WhatsApp."},
 {k:["cuanto pago para reservar","adelanto de la preventa","adelanto preventa","cuanto es para reservar"],a:"Para reservar en preventa se pide el **50% de adelanto** 💕 El otro 50% lo pagás cuando te avisemos que llegó (tenés 15 días; si no, se libera y el adelanto no se devuelve)."},
 {k:["cuando llega la preventa","cuando llegan los de preventa","fecha de llegada","llegada de la preventa"],a:"Cada producto de preventa muestra su **fecha estimada de llegada** en la tarjeta 📦 Es aproximada: apenas llegue a Costa Rica te avisamos por WhatsApp.",wa:0}
]);

function faqBest(n){
  var ws=toks(n),best=null,bs=0;
  KB.faq.forEach(function(f){var s=0;f.k.forEach(function(k){var h=hit(n,ws,k);if(h)s+=(k.length>5?2:1)*h});if(s>0&&s>=bs){bs=s;best=f}});
  return {best:best,bs:bs};
}
function expand(q){
  var n=norm(q),extra=[];
  Object.keys(SYN).forEach(function(k){var all=[k].concat(SYN[k]);if(all.some(function(w){return n.indexOf(norm(w))>=0}))extra=extra.concat(all)});
  return extra.length?q+" "+extra.join(" "):q;
}
function brandHit(n){
  var seen={},ws=toks(n),found=null;
  products().forEach(function(p){var b=norm(p.brand||"");if(!b||seen[b])return;seen[b]=1;var bt=b.replace(/[^a-z0-9ñ ]/g," ").trim();if(bt.length>=4&&(n.indexOf(bt)>=0||hit(n,ws,bt.split(" ")[0])>=.8&&bt.split(" ")[0].length>=5))found=p.brand});
  return found;
}
function cheapest(t){return /(mas barato|mas economico|economic|barato|baratos|ofertas|oferta)/.test(norm(t))}

/* combos de regalo con sentido: para quién es, gustos y productos que combinan (sin IA) */
var lastGift=0,lastWho="",lastGiftText="",giftSeen={};
function isGift(n){return /(regalo|regalar|detalle|obsequio|sorpresa|canasta|combo|kit|armame|armar|set de)/.test(n)}
function giftBudget(t){var b=budget(t);if(b)return b;var m=norm(t).match(/(\d{1,3}(?:[.,]\d{3})+|\d{4,6})/);return m?parseInt(m[1].replace(/[.,]/g,""),10):0}
var WHO=[
 {k:"hombre",l:"él",re:/(papa|padre|novio|esposo|marido|hermano|abuelo|suegro|tio|hijo|amigo|jefe|hombre|varon|para el\b|masculin)/,cats:["Desodorantes","Afeitado y after shave","Cuidado personal","Body wash y jabones","Protector solar","Alcohol en gel"],main:["Desodorantes","Afeitado y after shave","Cuidado personal","Body wash y jabones","Protector solar"]},
 {k:"nina",l:"ella (peque o adolescente)",re:/(nina|hija|sobrina|adolescente|teen|chiquita|prima chiquita|ninas)/,cats:["Labios","Splash y body mist","Cremas y lociones","Alcohol en gel","Body wash y jabones"],main:["Labios","Splash y body mist","Cremas y lociones","Body wash y jabones"]},
 {k:"mama",l:"tu mamá",re:/(mama|mami|madre|abuela|suegra|senora|tia|jefa)/,cats:["Cremas y lociones","Velas y ambiente","Body wash y jabones","Splash y body mist","Cuidado personal","Rostro","Alcohol en gel"],main:["Cremas y lociones","Velas y ambiente","Body wash y jabones","Splash y body mist","Rostro","Cuidado personal"]},
 {k:"ella",l:"ella",re:/(novia|esposa|pareja|amiga|hermana|prima|companera|colega|ella|mujer|chica|nuera|cunada)/,cats:["Splash y body mist","Cremas y lociones","Labios","Velas y ambiente","Body wash y jabones","Rostro","Alcohol en gel"],main:["Splash y body mist","Cremas y lociones","Labios","Velas y ambiente","Body wash y jabones","Rostro"]}
];
var G_DEF={k:"def",l:"",cats:["Cremas y lociones","Splash y body mist","Velas y ambiente","Body wash y jabones","Labios","Rostro","Cuidado personal","Alcohol en gel"],main:["Cremas y lociones","Splash y body mist","Velas y ambiente","Body wash y jabones","Labios","Rostro","Cuidado personal"]};
var TASTES=[["vainilla",["vanilla","vainilla"]],["frutal",["strawberry","fresa","cherry","cereza","peach","melocoton","berry","mango","fruit","fruta","lemon","limon","pineapple","coconut","coco","apple","manzana","watermelon","sandia","pear"]],["floral",["rose","rosa","floral","jasmine","jazmin","peony","petal","lavender","lavanda","cherry blossom","lily"]],["dulce",["sugar","cake","cookie","donut","candy","caramel","vanilla","bakery","dulce","pound","glazed","marshmallow","cupcake"]],["fresco",["ocean","fresh","cool","mint","menta","eucalyptus","citrus","blue","aqua","sport","cucumber","breeze"]],["relajante",["lavender","lavanda","eucalyptus","stress","sleep","calm","relax","spa","chamomile","aromatherapy","vanilla"]],["navidad",["gingerbread","christmas","winter","snow","pine","peppermint","cozy","mahogany","teakwood","holiday","champagne","noel"]]];
var TYPES2=[["splash",/(splash|mist|perfume|fragancia|colonia|aroma)/,["Splash y body mist"]],["crema",/(crema|locion|hidratante)/,["Cremas y lociones"]],["vela",/(vela|candle|ambiente)/,["Velas y ambiente"]],["jabon",/(jabon|body wash|ducha)/,["Body wash y jabones"]],["labios",/(labial|labios|lip|balsamo|gloss)/,["Labios"]],["rostro",/(rostro|cara|facial|skincare|piel)/,["Rostro"]]];
var G_STOP=" bbw bath body works victoria victorias secret truly pink cream crema mist splash wash candle vela soap jabon lotion locion travel size original edp hand foaming gel alcohol pocketbac wick with para size piece pack classic collection luxury butter shea ".split(" ");
var G_SCENT_ES={vanilla:"vainilla",strawberry:"fresa",cherry:"cereza",coconut:"coco",peach:"durazno",lavender:"lavanda",ocean:"mar",mahogany:"caoba",gingerbread:"jengibre",champagne:"champán"};
function scentSet(p){var o={};norm(p.name).split(/[^a-z0-9ñ]+/).forEach(function(w){if(w.length>=4&&G_STOP.indexOf(w)<0&&!/^\d/.test(w))o[w]=1});return o}
var COMPAT={"Cremas y lociones":["Splash y body mist","Body wash y jabones","Velas y ambiente"],"Splash y body mist":["Cremas y lociones","Body wash y jabones","Labios"],"Body wash y jabones":["Cremas y lociones","Splash y body mist","Velas y ambiente","Cuidado personal"],"Velas y ambiente":["Body wash y jabones","Cremas y lociones","Alcohol en gel"],"Labios":["Rostro","Splash y body mist","Cremas y lociones","Protector solar"],"Rostro":["Labios","Cremas y lociones","Cuidado personal"],"Cuidado personal":["Desodorantes","Afeitado y after shave","Body wash y jabones","Rostro"],"Desodorantes":["Afeitado y after shave","Cuidado personal","Body wash y jabones"],"Afeitado y after shave":["Desodorantes","Cuidado personal","Protector solar"],"Protector solar":["Cuidado personal","Desodorantes","Labios","Afeitado y after shave"],"Alcohol en gel":["Cremas y lociones","Splash y body mist","Velas y ambiente"]};
function shared(a,b){var sa=scentSet(a),sb=scentSet(b),out=[];Object.keys(sa).forEach(function(w){if(sb[w])out.push(w)});return out}
function affinity(a,b){
  var s=0,sh=shared(a,b);
  if(sh.length)s+=3+Math.min(2,sh.length-1);
  if(a.brand&&a.brand===b.brand)s+=1;
  if((COMPAT[a.cat]||[]).indexOf(b.cat)>=0)s+=2;
  if(a.cat===b.cat&&a.cat!=="Labios")s-=3;
  return s;
}
function parseGift(n){
  var who=G_DEF;WHO.forEach(function(w){if(who===G_DEF&&w.re.test(n))who=w});
  if(who===G_DEF&&/\b(el|el)\b.*(regalo)/.test(n)&&false)who=G_DEF;
  var tastes=[];TASTES.forEach(function(t){if(n.indexOf(t[0])>=0||t[1].some(function(w){return n.indexOf(norm(w))>=0}))tastes.push(t)});
  var types=[];TYPES2.forEach(function(t){if(t[1].test(n))types.push(t)});
  return{who:who,tastes:tastes,types:types};
}
function tasteScore(p,tastes){var nm=norm(p.name),h=norm(p.desc),s=0;tastes.forEach(function(t){if(t[1].some(function(w){return nm.indexOf(norm(w))>=0}))s+=2;else if(t[1].some(function(w){return h.indexOf(norm(w))>=0}))s+=1});return s}
function lcsLabel(a,b){
  var A=String(a.name).replace(/[()·,–-]/g," ").split(/\s+/).filter(Boolean),B=String(b.name).replace(/[()·,–-]/g," ").split(/\s+/).filter(Boolean),best=[];
  for(var i=0;i<A.length;i++)for(var j=0;j<B.length;j++){var k=0;while(i+k<A.length&&j+k<B.length&&norm(A[i+k])===norm(B[j+k]))k++;if(k>best.length)best=A.slice(i,i+k)}
  var junk=G_STOP.concat(["bc","bw","de","the","la","el"]);
  while(best.length&&junk.indexOf(norm(best[0]))>=0)best.shift();
  while(best.length&&junk.indexOf(norm(best[best.length-1]))>=0)best.pop();
  return best.join(" ");
}
function comboLabel(items,tastes){
  var sh=items.length>1?shared(items[0],items[1]):[];
  if(sh.length){var l=lcsLabel(items[0],items[1]);if(l.length>=4)return "Línea "+l;var w=sh[0];return "Combo "+(G_SCENT_ES[w]||w.charAt(0).toUpperCase()+w.slice(1))}
  var cs=items.map(function(p){return p.cat});
  function has(c){return cs.indexOf(c)>=0}
  if(has("Desodorantes")||has("Afeitado y after shave"))return "Cuidado y frescura";
  if(has("Velas y ambiente"))return "Ambiente y cuidado";
  if(has("Cremas y lociones")&&has("Splash y body mist"))return "Cuerpo suave y perfumado";
  if(has("Body wash y jabones"))return "Ritual de ducha y piel";
  if(has("Labios"))return "Labios cuidados";
  if(items.length===1)return "Un detalle especial";
  return "Detalle para consentir";
}
function giftPlan(t,max,again){
  var n=norm(t),g=parseGift(n);
  var key=max+"|"+g.who.k+"|"+g.tastes.map(function(x){return x[0]}).join(",")+"|"+g.types.map(function(x){return x[0]}).join(",");
  if(!again||key!==lastWho){giftSeen={}}
  lastWho=key;lastGift=max;
  var catsOk=g.who.cats,mainOk=g.who.main;
  if(g.types.length){var tc=[];g.types.forEach(function(x){tc=tc.concat(x[2])});mainOk=mainOk.filter(function(c){return tc.indexOf(c)>=0});if(!mainOk.length)mainOk=tc}
  var men=g.who.k==="hombre",kid=g.who.k==="nina";
  function okp(p,lim){
    var h=p.name+" "+p.brand;
    if(p.price<=0||p.price>lim||giftSeen[p.id])return false;
    if(/(valu health|up&up)/i.test(h)||p.cat==="Salud y bienestar"||p.cat==="Otros")return false;
    if(!men&&/equate/i.test(h))return false;
    if(men&&/truly/i.test(h)&&!/\b(men|hombre|man)\b/i.test(h))return false;
    if(men&&(/(primer|mascara|mascar|brow|lip|labial|makeup|one\/size|b\.pure|misslyn|vanilla|rose|cherry|blossom|strawberry|sugar|candy|donut|unicorn|glazed)/i.test(h)||(p.cat==="Body wash y jabones"&&!/(men|hombre|sport|ocean|cool|fresh|aqua|cedar|wood|teakwood|mahogany)/i.test(h))))return false;
    if(kid&&/(champagne|wine|vino|merlot|whisk|beer|cocktail|margarita|tequila|bourbon|limoncello|rum\b|sangria)/i.test(h))return false;
    return catsOk.indexOf(p.cat)>=0||mainOk.indexOf(p.cat)>=0;
  }
  var ps=products().filter(function(p){return okp(p,max)});
  var ms=ps.filter(function(p){return mainOk.indexOf(p.cat)>=0});
  if(!ms.length)return null;
  var cands=[],strict=true;
  function push(items){
    var tot=items.reduce(function(s,p){return s+p.price},0);if(tot>max||tot<max*.6)return;
    var aff=0;for(var i=0;i<items.length;i++)for(var j=i+1;j<items.length;j++)aff+=affinity(items[i],items[j]);
    var ts=items.reduce(function(s,p){return s+tasteScore(p,g.tastes)},0);
    var fill=items.filter(function(p){return mainOk.indexOf(p.cat)<0}).length;
    if(items.length>1&&aff<2)return;
    if(strict&&g.tastes.length&&ts<1)return;
    cands.push({items:items,total:tot,score:aff*60+ts*80+(tot/max)*40-fill*20+(items.length===1?-35:0)});
  }
  function gen(){
  var m=ps.length,cap=Math.min(m,90),pool=ps.slice().sort(function(a,b){return tasteScore(b,g.tastes)-tasteScore(a,g.tastes)||b.price-a.price}).slice(0,cap);
  pool.forEach(function(a){if(mainOk.indexOf(a.cat)>=0&&a.price>=max*.6)push([a])});
  for(var i=0;i<pool.length;i++)for(var j=i+1;j<pool.length;j++){
    var a=pool[i],b=pool[j];if(a.price+b.price>max)continue;
    if(mainOk.indexOf(a.cat)<0&&mainOk.indexOf(b.cat)<0)continue;
    push([a,b]);
    for(var k=j+1;k<pool.length;k++){var c=pool[k];if(a.price+b.price+c.price>max)continue;if(mainOk.indexOf(a.cat)<0&&mainOk.indexOf(b.cat)<0&&mainOk.indexOf(c.cat)<0)continue;if(affinity(a,c)<2&&affinity(b,c)<2)continue;push([a,b,c])}
  }
  }
  gen();
  if(!cands.length&&g.tastes.length){strict=false;gen();}
  cands.sort(function(x,y){return y.score-x.score});
  var out=[],used={},labels={};
  cands.forEach(function(c){
    if(out.length>=3)return;
    var left=8-out.reduce(function(s,x){return s+x.items.length},0);if(c.items.length>left)return;
    if(c.items.some(function(p){return used[p.id]}))return;
    var lb=comboLabel(c.items,g.tastes);if(labels[lb])return;
    labels[lb]=1;c.label=lb;c.items.forEach(function(p){used[p.id]=1;giftSeen[p.id]=1});out.push(c);
  });
  if(!out.length)return null;
  var more=products().filter(function(p){return okp(p,Math.round(max*.5))&&!used[p.id]}),taken={};
  out.forEach(function(c){
    var best=null;
    more.forEach(function(p){
      if(taken[p.id])return;
      var tot=c.total+p.price;if(tot>max*1.4||tot<=c.total)return;
      var aff=c.items.reduce(function(s,x){return s+Math.max(0,affinity(x,p))},0),ts=tasteScore(p,g.tastes);
      if(aff<2&&ts<2)return;
      var up=Math.max(0,tot-max),sc=aff*60+ts*80-(up/max)*30-(tot>max?10:0);
      if(!best||sc>best.sc)best={p:p,sc:sc,tot:tot};
    });
    if(best){c.extra=best.p;c.extraTotal=best.tot;taken[best.p.id]=1}
  });
  return{combos:out,who:g.who,tastes:g.tastes,types:g.types};
}
function giftAnswer(t,max,again){
  if(again&&lastGiftText)t=lastGiftText;else lastGiftText=t;
  var r=giftPlan(t,max,again);
  if(!r)return null;
  var note="";
  if(r.types.length){
    var tc=[];r.types.forEach(function(x){tc=tc.concat(x[2])});
    var has=r.combos.some(function(c){return c.items.some(function(p){return tc.indexOf(p.cat)>=0})});
    if(!has){var mp=products().filter(function(p){return tc.indexOf(p.cat)>=0&&p.price>0}).sort(function(a,b){return a.price-b.price})[0];
      note=mp?"Con ese presupuesto no alcanza para eso (lo más económico de esa categoría empieza en "+cash(mp.price)+"), así que te dejo ideas parecidas 💕\n\n":""}
  }
  var who=r.who.l?" para "+r.who.l:"",tz=r.tastes.length?" · gusto: "+r.tastes.map(function(x){return x[0]}).join(", "):"";
  var txt=note+"¡Te armé "+r.combos.length+" ideas de regalo"+who+" de hasta "+cash(max)+"! 🎁"+tz+"\n\n";
  r.combos.forEach(function(c,i){
    var sh=c.items.length>1&&shared(c.items[0],c.items[1]).length;
    var scentOnly=c.items.every(function(p){return ["Cremas y lociones","Splash y body mist","Velas y ambiente","Body wash y jabones","Alcohol en gel"].indexOf(p.cat)>=0});
    var why=c.items.length===1?"Un solo regalo especial que aprovecha tu presupuesto.":sh?(scentOnly?"Combinan porque comparten la misma fragancia.":"Combinan porque son de la misma línea."):"Se complementan entre sí.";
    txt+="**"+(i+1)+". "+c.label+" · "+cash(c.total)+"**\n"+c.items.map(function(p){return "• "+p.name+" ("+cash(p.price)+")"}).join("\n")+"\n"+why+"\n";
    if(c.extra){
      var x=c.extra,sx=c.items.some(function(it){return shared(it,x).length}),tsx=tasteScore(x,r.tastes)>=2;
      var rs=sx?"es de la misma fragancia":tsx?"va con el gusto que pediste":"complementa el set";
      var up=c.extraTotal-max;
      txt+="➕ "+(up>0?"Si subís el presupuesto "+cash(up)+" (total "+cash(c.extraTotal)+")":"Te queda margen")+", sumale **"+x.name+"** ("+cash(x.price)+"): "+rs+".\n";
    }
    txt+="\n";
  });
  txt+="Son precios de 1 unidad: si llevás 2 o más de lo que está en promo, sale más barato 🔥 "+(r.who.l&&r.tastes.length?"":"Si me contás para quién es y qué le gusta (vainilla, floral, fresco…) lo afino. ")+"¿Querés **otras opciones**? 💕";
  var ids=[];r.combos.forEach(function(c){c.items.forEach(function(p){ids.push(p.id)});if(c.extra)ids.push(c.extra.id)});
  return{text:txt,ids:ids,conf:.9};
}
function searchPre(t){
  var ws=norm(t).split(/[^a-z0-9ñ]+/).filter(function(w){return w.length>2&&STOP.indexOf(w)<0&&["precio","cuanto","cuesta","tienen","tiene","hay","quiero","busco","algo","preventa","splash","mist","crema","cremas","perfume","fragancia","locion","body","bruma"].indexOf(w)<0});
  if(!ws.length)return[];
  return H.pre().filter(function(p){var h=norm(p.name+" "+p.brand);return ws.every(function(w){return h.indexOf(w)>=0||h.indexOf(w.replace(/(es|s)$/,""))>=0})}).slice(0,6);
}
function localAnswer(t){
  var n=norm(t),fb=faqBest(n),best=fb.best,bs=fb.bs,words=toks(n);
  if(/(reserv|preventa|pre venta)/.test(n)&&/(no pago|no paga|no pagan|pierdo|perder|se pierde|devuelv|reembols|libera|liberan|plazo|15 dias|vence|que pasa si)/.test(n))return{text:"Así funciona el plazo de la preventa ⏳: cuando el producto llega a Costa Rica te avisamos y tenés **15 días** para pagar el saldo. Si no lo pagás en ese plazo, **la reserva se libera y el adelanto no se devuelve** 💕 Por eso reservá solo lo que estés segura de querer.",ids:[],conf:.92};
  if(/(coyol|a la redonda|2 ?km|dos kilometros)/.test(n)&&/(envio|entrega|entregan|entregar|domicilio|cuesta|cuanto|costo|cobran|llevan|ruta|a casa)/.test(n)&&!/(retiro|retirar|retiran|cita|preventa|reserv)/.test(n))return{text:"En El Coyol y hasta **2 km a la redonda** te lo llevamos con nuestra ruta por solo **₡1.000** 🚗 Escribile a Pau para coordinar el día. (Si preferís, también podés retirar en El Coyol con cita previa.)",ids:[],wa:true,conf:.92};
  if(/(preventa|pre venta|pre-venta|por llegar|que viene en camino|que viene de camino|aun no llegan|todavia no llegan|antes de que lleguen|proximamente|proximos productos)/.test(n)){
    var pl=H.pre();
    if(pl.length)return{text:"¡Tenemos **preventa**! ⏳ Son productos que ya compramos en Estados Unidos y que vienen en camino a Costa Rica. Los reservás **antes de que lleguen** con el **50% de adelanto** y pagás el resto cuando te avisemos (tenés 15 días; si no pagás en ese plazo, la reserva se libera y el adelanto no se devuelve). Cantidades limitadas. Esto es lo que viene 👇 Tocá una tarjeta para reservarla en la pestaña «Preventa».",ids:pl.map(function(x){return x.id}),conf:.9};
    return{text:"Ahora mismo no hay productos en preventa ⏳. Cuando haya, aparece una pestaña **«Preventa»** arriba del catálogo para reservarlos antes de que lleguen (con el 50% de adelanto). Seguí el Instagram @deshoppingconpau para enterarte 💕",ids:[],conf:.85};
  }
  var gb=giftBudget(t),again=/(otra|otras|mas opciones|otro regalo|diferente|diferentes|algo mas)/.test(n);
  if(isGift(n)&&gb&&gb<3000)return{text:"Con "+cash(gb)+" hay pocas opciones para armar un regalo 🙈 Probá con ₡5.000 o más, o mirá lo más económico del catálogo y escribile a Pau por WhatsApp.",ids:[],wa:true,conf:.85};
  if((isGift(n)&&gb)||(gb&&/(armame|armar|combo|canasta|kit)/.test(n))||(again&&lastGift&&isGift(n+' regalo'))){var ga=giftAnswer(t,gb||lastGift,!gb&&again);if(ga)return ga;}
  if(isGift(n)&&!gb&&/(regalo|detalle)/.test(n)&&!/(mama|papa|novi|amig|herman|prim|jefa|hij|espos|pareja|hombre|nina|bebe)/.test(n)&&!(best&&bs>=3))return{text:"¡Con gusto te armo ideas de regalo! 🎁 Decime tu presupuesto (por ejemplo ₡10.000, ₡15.000, ₡25.000 o ₡40.000) y te muestro combos listos con productos que hay disponibles ahora.",ids:[],conf:.85};
  var max=budget(t),q2=expand(t),found=search(q2,max),br=brandHit(n);
  var wantsProd=/(recom|suger|regal|busc|tienen|tiene|hay |quiero|necesito|opcion|idea|precio de|cuanto cuesta|cuanto vale|cuanto sale|disponible|nuevo|novedad|promo|oferta|barato)/.test(n)||max;
  if(/(novedad|novedades|nuevo|nuevos|lo ultimo|recien llego)/.test(n)){var nw=products().filter(function(p){return /nuevo|nueva|último|ultimo/i.test(p.note||"")}).slice(0,8);if(nw.length)return{text:"Esto es lo más nuevo que tengo 🆕 Tocá cualquiera para ver el detalle.",ids:nw.map(function(p){return p.id}),conf:.8}}
  if(br&&!(best&&bs>=3)){var bl=search(br,max,"").filter(function(p){return norm(p.brand)===norm(br)});if(!bl.length)bl=products().filter(function(p){return norm(p.brand)===norm(br)&&(!max||p.price<=max)});if(cheapest(t))bl.sort(function(a,b){return a.price-b.price});if(bl.length)return{text:"Esto tengo de **"+br+"** ahora mismo 💕 Tocá cualquiera para ver el detalle.",ids:bl.slice(0,8).map(function(p){return p.id}),conf:.85}}
  if(cheapest(t)&&!found.length)found=products().slice().sort(function(a,b){return a.price-b.price}).slice(0,6);
  if(best&&(bs>=2||(words.length<=3&&bs>=1)||!found.length)&&!(wantsProd&&found.length&&bs<2))return{text:best.a,ids:[],wa:!!best.wa,conf:bs>=2?.9:.65};
  var pm=searchPre(t);
  if(pm.length&&!found.length)return{text:"Eso lo tengo en **preventa** ⏳: ya está comprado y viene en camino a Costa Rica. Lo reservás con el 50% de adelanto desde la pestaña «Preventa» (tocá la tarjeta) 💕",ids:pm.map(function(p){return p.id}),conf:.9};
  if(found.length)return{text:(max?"Mirá estas opciones de hasta "+cash(max)+" 💕":"Mirá lo que encontré para vos 💕")+" Tocá cualquiera para ver el detalle. Si no es lo que buscás, Pau te lo puede traer por encargo ✈️"+(pm.length?" Y en **preventa** ⏳ también hay algo parecido (se reserva con el 50%).":""),ids:found.map(function(p){return p.id}).concat(pm.map(function(p){return p.id})),conf:wantsProd?.8:.5};
  if(wantsProd){var some=search("",max).slice(0,6);return{text:"No veo algo exacto con eso en el catálogo 🙈 Pero se puede **encargar**: mandale a Pau el link o la foto y te cotiza el total."+(some.length?" Mientras tanto, te dejo algunas ideas disponibles 🛍️":""),ids:some.map(function(p){return p.id}),wa:true,conf:.7}}
  return{text:KB.fallback,ids:[],wa:true,conf:.15};
}

function prompt0(){
  var ps=products(),cats={};
  ps.forEach(function(p){if(p.cat)cats[p.cat]=(cats[p.cat]||0)+1});
  var small=false;
  return "Sos «Pau», la asistente virtual (IA) de la tienda «De Shopping con Pau», inspirada en Paula, la dueña. Atendés a clientes dentro de la página web de la tienda.\n"+
  "ESTILO: español de Costa Rica, cálida y cercana (voseo: «mirá», «contame»), breve (máx. 4 oraciones o una lista corta), 1-2 emojis. Sin Markdown salvo **negrita**.\n"+
  "REGLAS:\n- Respondé SOLO con la información de abajo y del catálogo. Si no sabés algo (stock exacto, tiempos puntuales, tallas, estado de un pedido), decilo y sugerí escribirle a Pau por WhatsApp; para eso agregá la marca [[WA]] al final.\n- Nunca inventes precios, productos, descuentos, fechas ni políticas.\n- No tomás pedidos ni pagos: el pedido se arma en el carrito de la página y se envía por WhatsApp.\n- Para recomendar productos usá "+(small?"el catálogo de abajo":"la herramienta buscar_productos (probá varias búsquedas si hace falta)")+" y mencioná cada producto con su marca [[P:id]] (la página quita esa marca del texto y muestra debajo una tarjeta con foto, nombre y precio). Poné TODAS las marcas [[P:id]] juntas al final del mensaje, nunca en medio de una oración ni después de dos puntos; el texto tiene que leerse bien sin ellas, así que no escribas «estos:» ni listas de nombres ni precios. Recomendá de 2 a 5.\n- Si piden algo que no está en el catálogo, ofrecé el servicio de encargos.\n- Si preguntan si sos una persona: sos una asistente virtual con IA; la Pau real responde por WhatsApp.\n- Temas ajenos a la tienda: redirigí con amabilidad.\n\n"+
  "INFORMACIÓN DE LA TIENDA:\n"+KB.info+"\n\n"+
  "CATEGORÍAS DEL CATÁLOGO DISPONIBLE HOY: "+(Object.keys(cats).map(function(c){return c+" ("+cats[c]+")"}).join(", ")||"(sin productos cargados)")+"\n"+
  (small?"CATÁLOGO (id | nombre | marca | categoría | precio):\n"+ps.map(function(p){return [p.id,p.name,p.brand||"-",p.cat||"-",cash(p.price)+(p.note?" | "+p.note:"")].join(" | ")}).join("\n")+"\n":"")+
  (function(){try{var x=H.extra&&H.extra();return x?"\nDATOS DEL MOMENTO:\n"+x+"\n":""}catch(e){return""}})();
}

async function getSample(){
  if(sampleTried)return sample;
  sampleTried=true;
  try{ if(window.claude&&claude.use) sample=await claude.use("sample"); }catch(e){sample=null}
  return sample;
}

async function ask(text){
  text=String(text||"").trim();
  if(!text||busy)return;
  busy=true;sendBtn.disabled=true;input.value="";chips.hidden=true;
  bubble("u",text);
  var m=bubble("a");var d=el("span","pm-dots");d.appendChild(el("i"));d.appendChild(el("i"));d.appendChild(el("i"));m.appendChild(d);
  mood("pensando");
  var answer=null,ids=[],wa=false,toolIds=[];
  var loc=localAnswer(text);
  var s=(aiOff||loc.conf>=.6)?null:await getSample();
  if(s){
    try{
      var msgs=history.slice(-6).concat([{role:"user",content:text}]);
      msgs[0]={role:msgs[0].role,content:msgs[0].content};
      // el modelo no tiene memoria: van instrucciones + datos en el primer mensaje
      var first=msgs.findIndex(function(x){return x.role==="user"});
      msgs=msgs.slice(first);
      msgs[0]={role:"user",content:prompt0()+"\n\n=== CONVERSACIÓN ===\nCliente: "+msgs[0].content};
      var r=await s(msgs,{
        cache:false,modelTier:"quick",
        onText:function(o){var t=clean(o.text);if(t)rich(m,t);log.scrollTop=log.scrollHeight},
        tools:[{
          name:"buscar_productos",
          description:"Busca productos disponibles en el catálogo de la tienda. Devuelve hasta 8 con id, nombre, marca, categoría y precio.",
          inputSchema:{type:"object",properties:{texto:{type:"string",description:"palabras clave, p. ej. 'perfume mujer'"},categoria:{type:"string"},precio_max:{type:"number",description:"precio máximo en colones"}}},
          execute:function(i){i=i||{};var f=search(i.texto||"",i.precio_max||0,i.categoria||"");f.forEach(function(p){toolIds.push(p.id)});return{resultados:f.map(brief)}}
        }]
      });
      answer=r&&r.text||"";
    }catch(e){
      if(e&&e.code==="not_granted")aiOff=true;
      if(e&&e.text)answer=e.text; else answer=null;
    }
  }
  if(answer){
    answer.replace(/\[\[P:([^\]]+)\]\]/g,function(_,id){ids.push(id.trim());return""});
    wa=/\[\[WA\]\]/.test(answer);
    rich(m,clean(answer)||"Mirá estas opciones 💕");
    history.push({role:"user",content:text},{role:"assistant",content:answer});
  }else{
    var l=loc;ids=l.ids||[];wa=l.wa;rich(m,l.text);
    history.push({role:"user",content:text},{role:"assistant",content:l.text});
  }
  if(ids.length)cards(ids);
  if(wa)waBtn();
  mood(ids.length?"amor":wa?"tierna":"feliz",2600);
  log.scrollTop=log.scrollHeight;
  busy=false;sendBtn.disabled=false;
}
function clean(t){return String(t||"").replace(/\[\[[^\]]*\]\]/g,"").replace(/\[\[[^\]]*$/,"").replace(/^[ \t]*(?:[-•*·]|\d+[.)])?[ \t]*[.,;:]*[ \t]*$/gm,"").replace(/[ \t]+([.,;!?])/g,"$1").replace(/:[ \t]*[.,;]/g,".").replace(/([,;])[ \t]*(?:[,;][ \t]*)+/g,"$1 ").replace(/[ \t]{2,}/g," ").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim()}

function toggle(open){
  if(open==null)open=box.hidden;
  box.hidden=!open;fab.classList.toggle("open",open);tip.hidden=true;
  fab.setAttribute("aria-expanded",open?"true":"false");
  if(open){
    try{sessionStorage.setItem("pauTip","1")}catch(e){}
    if(!log.childNodes.length){bubble("a",KB.hello);mood("feliz",2200)}
    if(innerWidth>520)setTimeout(function(){input.focus()},60);
  }
}
function build(){
  fab=el("button");fab.id="pau-fab";fab.type="button";fab.setAttribute("aria-label","Abrir chat con Pau, asistente virtual");fab.setAttribute("aria-expanded","false");
  var fi=el("img");fi.src=IMG+FACES.hola;fi.alt="";fab.appendChild(fi);fab.appendChild(el("i"));
  tip=el("div");tip.id="pau-tip";tip.hidden=true;tip.appendChild(document.createTextNode(KB.tip));
  var tx=el("button",null,"×");tx.type="button";tx.setAttribute("aria-label","Cerrar");tip.appendChild(tx);
  box=el("section");box.id="pau-box";box.hidden=true;box.setAttribute("aria-label","Chat con Pau");
  var h=el("div","pau-h");headImg=el("img");headImg.src=IMG+FACES.hola;headImg.alt="";h.appendChild(headImg);
  var hd=el("div");hd.appendChild(el("b",null,"Pau"));hd.appendChild(el("span",null,"Asistente virtual · te ayudo a elegir"));h.appendChild(hd);
  var x=el("button",null,"✕");x.type="button";x.setAttribute("aria-label","Cerrar chat");h.appendChild(x);
  log=el("div");log.id="pau-log";log.setAttribute("aria-live","polite");
  chips=el("div");chips.id="pau-chips";
  KB.chips.forEach(function(c){var b=el("button",null,c);b.type="button";b.addEventListener("click",function(){ask(c)});chips.appendChild(b)});
  var f=el("form");f.id="pau-form";f.autocomplete="off";
  input=el("input");input.id="pau-in";input.type="text";input.placeholder="Escribile a Pau…";input.maxLength=400;input.setAttribute("aria-label","Tu mensaje");
  sendBtn=el("button",null,"➤");sendBtn.type="submit";sendBtn.setAttribute("aria-label","Enviar");
  f.appendChild(input);f.appendChild(sendBtn);
  box.appendChild(h);box.appendChild(log);box.appendChild(chips);box.appendChild(f);
  box.appendChild(el("p","pau-note","Respuestas automáticas, pueden tener errores. Para confirmar tu pedido, escribinos por WhatsApp."));
  document.body.appendChild(tip);document.body.appendChild(box);document.body.appendChild(fab);
  fab.addEventListener("click",function(){toggle()});
  x.addEventListener("click",function(){toggle(false)});
  tip.addEventListener("click",function(e){if(e.target===tx){tip.hidden=true;try{sessionStorage.setItem("pauTip","1")}catch(_){}}else toggle(true)});
  f.addEventListener("submit",function(e){e.preventDefault();ask(input.value)});
  addEventListener("keydown",function(e){if(e.key==="Escape"&&!box.hidden)toggle(false)});
  var seen=false;try{seen=sessionStorage.getItem("pauTip")==="1"}catch(e){}
  if(!seen)setTimeout(function(){if(box.hidden)tip.hidden=false},3500);
  // guiño de vez en cuando
  setInterval(function(){if(!busy&&box.hidden&&!document.hidden){fi.src=IMG+FACES.tierna;setTimeout(function(){if(!busy)fi.src=IMG+FACES.hola},420)}},6500);
}
function start(){
  var l=document.querySelector('link[href$="pau.css"]');
  if(l&&!l.sheet&&!start.w){start.w=1;var go=function(){if(!start.d){start.d=1;start()}};l.addEventListener("load",go);l.addEventListener("error",go);setTimeout(go,2500);return}
  applyChars();build();
  // el sitio vuelve a dibujar algunas partes: se reaplican los personajes
  var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(applyChars,120)}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
