/* Calex · asistente de escritorio (Windows, Linux, Mac). Se activa con ?assist=1&style=pc.
   Diseño propio: orbe de luz dibujado en canvas, conversación centrada, accesos rápidos y barra de órdenes. */
(function () {
  var B = document.body;
  if (!B || !B.classList.contains('assist') || !/[?&]style=pc\b/.test(location.search)) return;
  B.classList.add('pc');
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html !== undefined) e.innerHTML = html; return e; };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    mic: ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    send: ic('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    open: ic('<path d="M14 4h6v6M20 4l-8 8M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>'),
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    news: ic('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4"/>'),
    sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>'),
    coin: ic('<circle cx="12" cy="12" r="9"/><path d="M15 9c-.5-1-1.6-1.6-3-1.6-1.8 0-3 .9-3 2.3 0 3 6 1.6 6 4.6 0 1.4-1.2 2.3-3 2.3-1.5 0-2.6-.7-3.1-1.8M12 5.6v12.8"/>'),
    pen: ic('<path d="M14.5 5.5l4 4L9 19H5v-4zM12.5 7.5l4 4"/>')
  };
  var CSS = [
    'html:has(body.assist.pc),html body.assist.pc{background:#07080f!important;margin:0;height:100%;overflow:hidden}',
    'html body.assist.pc #lv{position:fixed!important;inset:0!important;transform:none!important;width:auto!important;height:auto!important;border-radius:0!important;padding:0!important;display:none;flex-direction:column;align-items:center;gap:0;color:#eef1ff;font-family:"Segoe UI Variable Display","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;background:radial-gradient(120% 70% at 50% -10%,#1d2350 0%,#0c0e1d 46%,#07080f 100%)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    'html body.assist.pc #lv.on{display:flex!important}',
    'html body.assist.pc #lv::before{content:""!important;display:block!important;position:absolute;inset:-30%;z-index:0;pointer-events:none;background:radial-gradient(28% 22% at 28% 36%,rgba(86,119,255,.30),transparent 70%),radial-gradient(26% 20% at 74% 30%,rgba(189,92,255,.22),transparent 70%),radial-gradient(34% 22% at 52% 74%,rgba(0,205,190,.14),transparent 70%)!important;animation:pcaur 18s ease-in-out infinite alternate!important;filter:blur(10px)}',
    'html body.assist.pc #lv::after{content:""!important;display:block!important;position:absolute;inset:0;z-index:0;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.10);background:none!important;border-radius:0!important}',
    '@keyframes pcaur{to{transform:translate3d(5%,-4%,0) rotate(12deg) scale(1.08)}}',
    'html body.assist.pc #lv>*{position:relative;z-index:2}',
    'html body.assist.pc .lve,html body.assist.pc #lvh,html body.assist.pc #lvch,html body.assist.pc #lvc,html body.assist.pc #lvm,html body.assist.pc #lvmu,html body.assist.pc #lvkb,html body.assist.pc #lvv,html body.assist.pc #lvt{display:none!important}',
    'html body.assist.pc #lvbars{position:absolute!important;left:0;top:0;width:60px!important;height:2px!important;opacity:0!important;pointer-events:none}',
    /* barra superior */
    '#pctop{order:0;width:100%;display:flex;align-items:center;gap:10px;padding:16px 18px 6px;box-sizing:border-box}',
    '#pctop img{width:28px;height:28px;border-radius:9px;box-shadow:0 4px 16px rgba(80,130,255,.45)}#pctop b{font-size:13px;font-weight:600;letter-spacing:.34em;opacity:.92}#pctop span{flex:1}',
    'html body.assist.pc #pctop button{display:grid;place-items:center;width:34px;height:34px;padding:0;border-radius:11px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.05);color:#cdd3f0;cursor:pointer;transition:background .25s,transform .25s cubic-bezier(.34,1.56,.64,1)}',
    'html body.assist.pc #pctop button:hover{background:rgba(255,255,255,.12);color:#fff}html body.assist.pc #pctop button:active{transform:scale(.92)}#pctop svg{width:16px;height:16px}',
    /* orbe */
    '#pcstage{order:1;display:flex;flex-direction:column;align-items:center;gap:4px;flex:none;transition:margin .6s cubic-bezier(.32,.72,0,1)}',
    '#pcorb{width:min(62vw,270px);height:min(62vw,270px);max-height:34vh;max-width:34vh;cursor:pointer;transition:width .6s cubic-bezier(.32,.72,0,1),height .6s cubic-bezier(.32,.72,0,1)}',
    'body.pc.conv #pcorb{width:128px;height:128px}',
    '#pcstate{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#9aa3cf;min-height:20px}#pcstate i{width:7px;height:7px;border-radius:50%;background:#6c7cff;box-shadow:0 0 12px currentColor}',
    'body.pc[data-pc="listen"] #pcstate i{background:#2ee6c5}body.pc[data-pc="think"] #pcstate i{background:#c58bff;animation:pcbl .8s ease-in-out infinite}body.pc[data-pc="speak"] #pcstate i{background:#6fa8ff}body.pc[data-pc="off"] #pcstate i{background:#ff6b7a}@keyframes pcbl{50%{opacity:.25}}',
    /* conversación */
    '#pcq{order:2;display:none;max-width:min(88%,560px);margin:16px 24px 0;padding:8px 15px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:13.5px;line-height:1.4;color:#c4cbee;text-align:center;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#pcq:empty{display:none}',
    '#pchola{order:2;text-align:center;padding:14px 28px 0}#pchola h1{margin:0;font-size:clamp(22px,6vw,30px);font-weight:600;letter-spacing:-.02em;background:linear-gradient(100deg,#fff 20%,#a9b8ff 60%,#d9a8ff);-webkit-background-clip:text;background-clip:text;color:transparent}#pchola p{margin:6px 0 0;font-size:14px;color:#8f98c4}body.pc.conv #pchola{display:none}',
    'html body.assist.pc #lvs{order:3!important;flex:1 1 0!important;display:block!important;width:100%!important;max-width:600px!important;min-height:0!important;max-height:none!important;overflow-y:auto;box-sizing:border-box;margin:0!important;padding:14px 28px!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;text-align:center;font:400 17px/1.62 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;color:#eef1ff!important;text-shadow:none!important;white-space:pre-wrap;-webkit-mask:linear-gradient(transparent,#000 18px,#000 calc(100% - 22px),transparent);mask:linear-gradient(transparent,#000 18px,#000 calc(100% - 22px),transparent);scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.16) transparent}',
    'body.pc:not(.conv) #lvs{opacity:.0;flex:1 1 0!important}',
    /* accesos rápidos */
    '#pccards{order:4;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:520px;box-sizing:border-box;padding:0 20px 14px}body.pc.conv #pccards{display:none}',
    'html body.assist.pc #pccards button{display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:13px 14px;text-align:left;border-radius:18px;border:1px solid rgba(255,255,255,.08);background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.025));color:#eef1ff;font:600 13.5px/1.3 inherit;font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;cursor:pointer;animation:pcin .6s cubic-bezier(.32,.72,0,1) both;transition:transform .35s cubic-bezier(.34,1.56,.64,1),border-color .25s,background .25s}',
    'html body.assist.pc #pccards button:hover{transform:translateY(-3px);border-color:rgba(130,150,255,.5);background:linear-gradient(160deg,rgba(110,130,255,.2),rgba(180,100,255,.08))}html body.assist.pc #pccards button:active{transform:scale(.97)}',
    '#pccards i{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:var(--c);color:#fff}#pccards svg{width:17px;height:17px}',
    '@keyframes pcin{from{opacity:0;transform:translateY(14px)}}',
    /* barra de órdenes */
    '#pcbar{order:6;display:flex;align-items:center;gap:8px;width:calc(100% - 32px);max-width:560px;margin:0 0 6px;padding:7px;box-sizing:border-box;border-radius:22px;background:rgba(255,255,255,.065);border:1px solid rgba(255,255,255,.11);box-shadow:0 18px 50px rgba(0,0,0,.45);transition:border-color .3s,box-shadow .3s}',
    '#pcbar:focus-within{border-color:rgba(126,146,255,.75);box-shadow:0 0 0 4px rgba(110,130,255,.18),0 18px 50px rgba(0,0,0,.45)}',
    'html body.assist.pc #pcbar #lvin{display:block!important;flex:1;width:auto!important;margin:0!important;padding:0!important}',
    'html body.assist.pc #pcbar #lvq{width:100%;height:42px!important;box-sizing:border-box;padding:0 10px!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:#fff!important;font-size:15px!important;outline:0}html body.assist.pc #lvq::placeholder{color:#7f88b5!important}',
    'html body.assist.pc #pcbar #lvsend{display:none!important}',
    'html body.assist.pc #pcbar button.rd{flex:none;display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;border-radius:15px;cursor:pointer;color:#fff;transition:transform .35s cubic-bezier(.34,1.56,.64,1),background .25s}html body.assist.pc #pcbar button.rd:active{transform:scale(.9)}#pcbar svg{width:19px;height:19px}',
    'html body.assist.pc #pcsend{display:none;background:rgba(255,255,255,.14)}',
    'html body.assist.pc #pcmic{background:linear-gradient(140deg,#5b7cff,#9b5cff);box-shadow:0 8px 22px rgba(110,110,255,.45)}body.pc[data-pc="listen"] #pcmic{animation:pcmic 1.6s ease-out infinite}html body.assist.pc #pcmic.off{background:#3a2330;color:#ff8591;box-shadow:none}',
    'html body.assist.pc #pcbar button.rd#pcsend{display:none}html body.assist.pc #pcbar #lvin.has+button.rd#pcsend{display:grid}',
    '@keyframes pcmic{0%{box-shadow:0 0 0 0 rgba(110,140,255,.6)}100%{box-shadow:0 0 0 13px rgba(110,140,255,0)}}',
    '#pcpie{order:7;font-size:11px;color:#6b739c;padding:2px 0 12px;letter-spacing:.03em}#pcpie kbd{font:600 10.5px system-ui;border:1px solid rgba(255,255,255,.14);border-radius:5px;padding:1px 5px;color:#a8b0da}',
    'html body.assist.pc #lvb{order:8;display:none!important}',
    '#pclogin{order:5;display:none;margin:0 0 12px}body.pc.nologin #pclogin{display:block}html body.assist.pc #pclogin{padding:11px 22px;border:0;border-radius:14px;background:#fff;color:#12142a;font-weight:600;cursor:pointer}',
    '@media(max-height:640px){#pccards{display:none}#pcorb{width:150px;height:150px}}',
    '@media(prefers-reduced-motion:reduce){html body.assist.pc #lv::before{animation:none!important}#pccards button{animation:none!important}}'
  ].join('\n');
  var st = el('style', { id: 'calex-pc' }); st.textContent = CSS; document.head.appendChild(st);
  document.title = 'Calex · Asistente';
  var lv = $('lv');
  var top = el('div', { id: 'pctop' }, '<img src="/icon-192.png" alt=""><b>CALEX</b><span></span><button type="button" id="pcopen" title="Abrir Calex" aria-label="Abrir Calex">' + I.open + '</button><button type="button" id="pcx" title="Cerrar (Esc)" aria-label="Cerrar">' + I.close + '</button>');
  var stage = el('div', { id: 'pcstage' }, '<canvas id="pcorb" role="button" aria-label="Interrumpir o activar el micrófono"></canvas><div id="pcstate" role="status"><i></i><span>Preparando</span></div>');
  var hora = new Date().getHours(), saludo = hora < 6 || hora >= 20 ? 'Buenas noches' : hora < 13 ? 'Buenos días' : 'Buenas tardes';
  var hola = el('div', { id: 'pchola' }, '<h1></h1><p>Hable, escriba o elija un acceso</p>');
  var qq = el('div', { id: 'pcq' });
  var cards = el('div', { id: 'pccards' });
  [['Noticias de hoy', I.news, '#4c6fff', 'Cuéntame las noticias más importantes de hoy en Argentina'], ['Clima ahora', I.sun, '#e8912d', '¿Cómo está el clima ahora en Buenos Aires?'], ['Dólar en vivo', I.coin, '#0fa58a', '¿A cuánto está el dólar hoy?'], ['Redactar un correo', I.pen, '#9b5cff', null]].forEach(function (c, i) {
    var b = el('button', { type: 'button', style: 'animation-delay:' + (i * 70) + 'ms' }, '<i style="--c:' + c[2] + '">' + c[1] + '</i>' + c[0]);
    b.onclick = function () { var q = $('lvq'); if (c[3]) { q.value = c[3]; enviar(); } else { q.value = 'Redacta un correo formal sobre '; q.focus(); q.dispatchEvent(new Event('input')); } };
    cards.appendChild(b);
  });
  var bar = el('div', { id: 'pcbar' }), send = el('button', { type: 'button', id: 'pcsend', 'class': 'rd', 'aria-label': 'Enviar' }, I.send), mic = el('button', { type: 'button', id: 'pcmic', 'class': 'rd', 'aria-label': 'Micrófono' }, I.mic);
  bar.appendChild($('lvin')); bar.appendChild(send); bar.appendChild(mic);
  var login = el('button', { type: 'button', id: 'pclogin' }, 'Iniciar sesión en Calex');
  var pie = el('div', { id: 'pcpie' }, '<kbd>Espacio</kbd> micrófono &nbsp; <kbd>Esc</kbd> cerrar &nbsp; <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>C</kbd> abrir');
  [top, stage, hola, qq, cards, login, bar, pie].forEach(function (n) { lv.appendChild(n); });
  function enviar() { var q = $('lvq'); if (!q.value.trim()) return; if (typeof LV === 'undefined' || !LV) { startLive().then(function () { $('lvsend').click(); }); } else $('lvsend').click(); }
  send.onclick = enviar;
  mic.onclick = function () { if (typeof LV !== 'undefined' && LV) $('lvm').click(); else startLive(); };
  $('pcorb').onclick = function () { if (typeof LV !== 'undefined' && LV && (LV.speaking || LV.think)) liveStop(); else mic.click(); };
  function cerrar() { try { endLive(); } catch (e) { } window.close(); setTimeout(function () { location.href = '/'; }, 300); }
  $('pcx').onclick = cerrar;
  $('pcopen').onclick = function () { window.open('/', '_blank'); };
  login.onclick = function () { location.href = '/'; };
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); }
    else if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); mic.click(); }
  }, true);
  // la pregunta queda arriba de la respuesta
  if (typeof window.liveAsk === 'function') { var ask = window.liveAsk; window.liveAsk = function (t) { B.classList.add('conv'); qq.textContent = t; return ask.apply(this, arguments); }; }
  // saludo con el nombre y aviso si falta iniciar sesión
  var n = 0, iv = setInterval(function () {
    n++; var nombre = typeof P !== 'undefined' && P && P.name ? ', ' + P.name : ''; hola.firstChild.textContent = saludo + nombre;
    if (typeof AUTH !== 'undefined' && AUTH && AUTH.user && typeof P !== 'undefined' && P) { B.classList.remove('nologin'); if (nombre) clearInterval(iv); }
    else if (n > 12) { B.classList.add('nologin'); lv.classList.add('on'); $('pcstate').lastChild.textContent = 'Falta iniciar sesión'; }
  }, 300);
  // orbe: cintas de luz que se deforman con la voz (calculadas por tiempo, iguales a cualquier tasa de refresco)
  var cv = $('pcorb'), g = cv.getContext('2d'), nivel = .15, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var TXT = { idle: 'En espera', listen: 'Escuchando', think: 'Pensando', speak: 'Hablando', off: 'Micrófono apagado' };
  var COL = { idle: [[92, 118, 255], [160, 92, 255], [60, 190, 230]], listen: [[46, 230, 197], [76, 128, 255], [120, 245, 230]], think: [[197, 139, 255], [110, 92, 255], [255, 130, 205]], speak: [[111, 168, 255], [190, 120, 255], [90, 235, 255]], off: [[120, 80, 110], [90, 70, 120], [150, 90, 100]] };
  var actual = '', acc = '', accRgb = null, ultimoCuadro = 0;
  function tonos() { if (!document.documentElement.getAttribute('data-ui')) return null; var v = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim(); if (v !== acc) { acc = v; var m = /^#([0-9a-f]{6})$/i.exec(v); accRgb = m ? [0, 2, 4].map(function (n) { return parseInt(m[1].substr(n, 2), 16); }) : null; } if (!accRgb) return null; var claro = accRgb.map(function (x) { return Math.round(x + (255 - x) * .35); }), hondo = accRgb.map(function (x) { return Math.round(x * .72); }); return [accRgb, claro, hondo]; }
  function dibujar(ts) {
    requestAnimationFrame(dibujar);
    if (document.hidden || !lv.classList.contains('on')) return;
    if (window.CALEX_REPOSO) { if (ts - ultimoCuadro < 1000) return; } ultimoCuadro = ts; // en reposo: 1 cuadro por segundo
    var L = typeof LV !== 'undefined' ? LV : null, e = !L ? 'idle' : L.speaking ? 'speak' : L.think ? 'think' : L.mic ? 'listen' : 'off';
    if (e !== actual && !B.classList.contains('nologin')) { actual = e; B.setAttribute('data-pc', e); $('pcstate').lastChild.textContent = TXT[e]; mic.classList.toggle('off', e === 'off'); }
    $('lvin').classList.toggle('has', !!$('lvq').value.trim());
    var obj = parseFloat(document.documentElement.style.getPropertyValue('--lvl')) || .15; nivel += (obj - nivel) * .12;
    var d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d); if (!w) return; if (cv.width !== w) { cv.width = cv.height = w; }
    var t = quieto ? 0 : ts / 1000, c = w / 2, R = w * .27, cols = tonos() || COL[e];
    g.clearRect(0, 0, w, w); g.globalCompositeOperation = 'source-over';
    var halo = g.createRadialGradient(c, c, R * .4, c, c, w * .5); halo.addColorStop(0, 'rgba(' + cols[0] + ',' + (.30 + nivel * .3) + ')'); halo.addColorStop(1, 'rgba(' + cols[0] + ',0)'); g.fillStyle = halo; g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 3; k++) {
      var vel = (e === 'think' ? 2.2 : .8) * (k % 2 ? -1 : 1), amp = R * (.05 + nivel * .2 + k * .012);
      g.beginPath();
      for (var i = 0; i <= 120; i++) { var a = i / 120 * Math.PI * 2, r = R * (1 + k * .02) + amp * (Math.sin(a * (2 + k) + t * vel * 1.7) * .6 + Math.sin(a * (4 + k) - t * vel * 1.1 + k) * .4); var x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.closePath();
      var ang = t * vel * .5 + k * 2.1, gr = g.createLinearGradient(c + Math.cos(ang) * R, c + Math.sin(ang) * R, c - Math.cos(ang) * R, c - Math.sin(ang) * R);
      gr.addColorStop(0, 'rgba(' + cols[k] + ',.78)'); gr.addColorStop(.6, 'rgba(' + cols[(k + 1) % 3] + ',.26)'); gr.addColorStop(1, 'rgba(' + cols[(k + 2) % 3] + ',.04)');
      g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, w * .004); g.strokeStyle = 'rgba(' + cols[k] + ',.55)'; g.stroke();
    }
    var luz = g.createRadialGradient(c - R * .35, c - R * .4, 0, c, c, R * 1.05); luz.addColorStop(0, 'rgba(255,255,255,.75)'); luz.addColorStop(.25, 'rgba(255,255,255,.12)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = luz; g.beginPath(); g.arc(c, c, R * 1.05, 0, Math.PI * 2); g.fill();
  }
  requestAnimationFrame(dibujar);
})();
