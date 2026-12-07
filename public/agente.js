/* Tareas que Calex hace solo y un editor al costado para escribir junto con la IA. */
(function () {
  'use strict';
  if (window.CalexAgente || /CalexTV|CalexAuto/.test(navigator.userAgent)) return; window.CalexAgente = 1;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, texto) { var e = document.createElement(tag), k; for (k in attrs || {}) e.setAttribute(k, attrs[k]); if (texto !== undefined) e.textContent = texto; return e; }
  function api(url, metodo, cuerpo) {
    return fetch(url, { method: metodo || 'GET', headers: { 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'error ' + r.status); return j; }); });
  }
  var css = el('style');
  css.textContent = '.cxa-b{position:fixed;right:14px;z-index:59;border:1px solid #ffffff30;border-radius:999px;padding:9px 15px;background:#171926ee;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 6px 20px #0006;cursor:pointer;text-transform:none;letter-spacing:normal}'
    + '.cxa-p{position:fixed;top:0;right:0;bottom:0;z-index:62;width:min(520px,100vw);display:none;flex-direction:column;gap:10px;padding:16px;box-sizing:border-box;background:#101118!important;opacity:1!important;color:#f2f3f8;border-left:1px solid #ffffff24;box-shadow:-20px 0 60px #0009;font:15px/1.45 system-ui,sans-serif;overflow:auto}'
    + '.cxa-p.on{display:flex}.cxa-p *{box-sizing:border-box;text-transform:none;letter-spacing:normal}.cxa-p h3{margin:0;font-size:18px;color:#fff;flex:1}.cxa-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
    + '.cxa-p input,.cxa-p select,.cxa-p textarea{border-radius:12px;border:1px solid #ffffff26;background:#1b1d29;color:#fff;padding:10px;font:inherit;max-width:100%}'
    + '.cxa-p button{border:1px solid #ffffff26;background:#ffffff12;color:#fff;border-radius:12px;padding:9px 13px;font:600 13px system-ui,sans-serif;cursor:pointer}.cxa-p button.p{background:linear-gradient(135deg,#5c76ff,#a05cff);border-color:transparent}'
    + '.cxa-t{border:1px solid #ffffff1f;border-radius:16px;padding:12px;display:grid;gap:8px}.cxa-r{white-space:pre-wrap;background:#ffffff0a;border-radius:12px;padding:10px;font-size:14px;overflow-wrap:anywhere}.cxa-p small{color:#b9bccb;font-size:12px}'
    + '#cxa-doc{flex:1;min-height:260px;resize:none;line-height:1.6}';
  document.head.appendChild(css);
  function boton(texto, abajo, fn) { var b = el('button', { type: 'button', 'class': 'cxa-b', style: 'bottom:' + abajo + 'px' }, texto); b.onclick = fn; document.body.appendChild(b); return b; }
  function panel(titulo) {
    var p = el('div', { 'class': 'cxa-p', role: 'dialog', 'aria-label': titulo }), h = el('div', { 'class': 'cxa-f' }), x = el('button', { type: 'button' }, 'Cerrar');
    h.appendChild(el('h3', {}, titulo)); h.appendChild(x); p.appendChild(h); x.onclick = function () { p.classList.remove('on'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') p.classList.remove('on'); });
    document.body.appendChild(p); return p;
  }

  /* ---------- tareas ---------- */
  var pt = panel('Tareas');
  var nueva = el('div', { 'class': 'cxa-t' });
  nueva.innerHTML = '<textarea id="cxa-q" rows="2" maxlength="400" placeholder="Qué quiere que haga. Ej: resumirme las noticias de tecnología"></textarea><div class="cxa-f"><select id="cxa-c" aria-label="Cada cuánto"><option value="dia">Todos los días</option><option value="semana">Cada semana</option><option value="6h">Cada 6 horas</option><option value="una">Una sola vez</option></select><input type="time" id="cxa-h" value="08:00" aria-label="Hora"><button type="button" class="p" id="cxa-add">Programar</button></div><small id="cxa-m">Solo busca y escribe: no compra, no envía ni publica nada.</small>';
  var lista = el('div', { style: 'display:grid;gap:10px' }); pt.appendChild(nueva); pt.appendChild(lista);
  var CADA = { dia: 'Todos los días', semana: 'Cada semana', '6h': 'Cada 6 horas', una: 'Una vez' };
  function cuando(ms) { return new Date(ms).toLocaleString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function aviso(t) { $('cxa-m').textContent = t; }
  function cargar() {
    return api('/tareas').then(function (l) {
      lista.textContent = '';
      if (!l.length) lista.appendChild(el('small', {}, 'Todavía no hay tareas.'));
      l.forEach(function (t) {
        var c = el('div', { 'class': 'cxa-t' }), f = el('div', { 'class': 'cxa-f' }); c.appendChild(el('b', {}, t.que));
        c.appendChild(el('small', {}, CADA[t.cada] + (t.activa ? ' · próxima: ' + cuando(t.proxima) : ' · detenida')));
        var r = t.resultados[0];
        if (r) { var caja = el('div', { 'class': 'cxa-r' }, cuando(r.cuando) + '\n' + r.texto); (r.fuentes || []).forEach(function (u) { if (!/^https?:\/\//.test(u)) return; var a = el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', style: 'display:block;color:#9db4ff' }, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)); caja.appendChild(a); }); c.appendChild(caja); }
        [['Hacer ahora', function (b) { b.textContent = 'Haciéndola…'; b.disabled = true; return api('/tareas/' + t.id + '/ahora', 'POST', {}); }],
         [t.activa ? 'Detener' : 'Reanudar', function () { return api('/tareas/' + t.id, 'PATCH', { activa: !t.activa }); }],
         ['Borrar', function () { return confirm('¿Borrar esta tarea?') ? api('/tareas/' + t.id, 'DELETE') : Promise.resolve(); }]].forEach(function (a) {
          var b = el('button', { type: 'button' }, a[0]); b.onclick = function () { a[1](b).then(cargar, function (e) { aviso(e.message); cargar(); }); }; f.appendChild(b); });
        c.appendChild(f); lista.appendChild(c);
      });
    }).catch(function (e) { aviso(e.message); });
  }
  nueva.querySelector('#cxa-add').onclick = function () {
    var hm = ($('cxa-h').value || '08:00').split(':'), d = new Date(); d.setHours(+hm[0], +hm[1], 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1);
    api('/tareas', 'POST', { que: $('cxa-q').value, cada: $('cxa-c').value, proxima: d.getTime() }).then(function () { $('cxa-q').value = ''; aviso('Programada para ' + cuando(d.getTime()) + '.'); cargar(); }, function (e) { aviso(e.message); });
  };
  boton('Tareas', 154, function () { pt.classList.add('on'); cargar(); });

  /* ---------- editor al costado ---------- */
  var pe = panel('Editor'), antes = [];
  var barra = el('div', { 'class': 'cxa-f' }), doc = el('textarea', { id: 'cxa-doc', placeholder: 'Escriba o pegue su texto. Después pídale a la IA los cambios.', 'aria-label': 'Documento' });
  var pedir = el('div', { 'class': 'cxa-f' }), ins = el('input', { type: 'text', maxlength: '300', placeholder: 'Pida un cambio: «hacelo más formal», «agregá un final»…', style: 'flex:1;min-width:180px', 'aria-label': 'Cambio pedido' }), ok = el('button', { type: 'button', 'class': 'p' }, 'Aplicar');
  var nota = el('small', {}, 'Si selecciona una parte, solo cambia esa parte.');
  try { doc.value = localStorage.getItem('calex-editor') || ''; } catch (e) {}
  function guardar() { try { localStorage.setItem('calex-editor', doc.value); } catch (e) {} }
  doc.oninput = guardar;
  function cambiar(orden) {
    if (ok.disabled || !orden) return;
    var a = doc.selectionStart, b = doc.selectionEnd, todo = doc.value, parte = b > a ? todo.slice(a, b) : todo;
    if (parte.length > 3500) { nota.textContent = 'El texto es muy largo: seleccione una parte.'; return; }
    ok.disabled = true; doc.readOnly = true; nota.textContent = 'Escribiendo…'; var chat = null;
    var msg = parte ? 'EDITOR. Pedido: ' + orden + '\nDevuelva SOLO el texto resultante, completo, sin comentarios ni comillas.\n\nTEXTO:\n' + parte : 'EDITOR. Escriba lo pedido. Devuelva SOLO el texto, sin comentarios: ' + orden;
    fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg, soloTexto: true, effort: 'balanced', model: ($('sm') || {}).value }) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) { var m = ''; try { m = JSON.parse(t).error; } catch (e) {} throw new Error(m || 'error ' + r.status); } return t; }); })
      .then(function (t) {
        var out = '', err = '';
        t.split('\n').forEach(function (l) { if (l.indexOf('data:')) return; try { var e = JSON.parse(l.slice(5)); if (e.type === 'chat') chat = e.id; else if (e.type === 'token') out += e.text || ''; else if (e.type === 'error') err = e.text || e.error; } catch (x) {} });
        out = out.trim(); if (!out || err) throw new Error(err || 'sin respuesta');
        antes.push(todo); doc.value = b > a ? todo.slice(0, a) + out + todo.slice(b) : out; guardar(); ins.value = ''; nota.textContent = 'Listo. «Deshacer» vuelve al texto anterior.';
      })
      .catch(function (e) { nota.textContent = 'No se pudo cambiar (' + e.message + '). Su texto sigue igual.'; })
      .then(function () { ok.disabled = false; doc.readOnly = false; if (chat) fetch('/chats/' + encodeURIComponent(chat), { method: 'DELETE' }).catch(function () {}); });
  }
  [['Corregir', 'corregí ortografía y redacción sin cambiar el sentido'], ['Acortar', 'hacelo más corto'], ['Formal', 'hacelo más formal'], ['Ampliar', 'desarrollalo un poco más']].forEach(function (a) { var x = el('button', { type: 'button' }, a[0]); x.onclick = function () { if (!doc.value.trim()) { nota.textContent = 'Primero escriba o pegue un texto.'; return; } cambiar(a[1]); }; barra.appendChild(x); });
  [['Deshacer', function () { if (antes.length && !ok.disabled) { doc.value = antes.pop(); guardar(); } }],
   ['Traer respuesta', function () { var m = document.querySelectorAll('#log .m.a'), u = m[m.length - 1]; if (!u) { nota.textContent = 'No hay ninguna respuesta en la charla.'; return; } antes.push(doc.value); doc.value = (doc.value ? doc.value + '\n\n' : '') + (u.dataset.raw || u.innerText); guardar(); }],
   ['Copiar', function () { navigator.clipboard.writeText(doc.value).then(function () { nota.textContent = 'Copiado.'; }); }],
   ['Descargar', function () { var l = el('a', { download: 'documento.txt' }); l.href = URL.createObjectURL(new Blob(['﻿' + doc.value], { type: 'text/plain;charset=utf-8' })); document.body.appendChild(l); l.click(); l.remove(); }]].forEach(function (a) { var x = el('button', { type: 'button' }, a[0]); x.onclick = a[1]; barra.appendChild(x); });
  ok.onclick = function () { cambiar(ins.value.trim()); };
  ins.onkeydown = function (e) { if (e.key === 'Enter') cambiar(ins.value.trim()); };
  pedir.appendChild(ins); pedir.appendChild(ok); pe.appendChild(barra); pe.appendChild(doc); pe.appendChild(pedir); pe.appendChild(nota);
  boton('Editor', 198, function () { pe.classList.add('on'); doc.focus(); });

  /* ---------- Code: ventana de trabajo aparte ---------- */
  var cstyle = el('style');
  cstyle.textContent = '.cxc-ov{position:fixed;inset:0;z-index:70;display:none;background:rgba(4,5,10,.84)}.cxc-ov.on{display:block}'
    + 'html body:not(#_) .cxc-win{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:71;display:none;flex-direction:column;width:min(1080px,94vw);height:min(740px,90vh);background:#0e0f16!important;border:1px solid #ffffff24!important;border-radius:18px!important;box-shadow:0 40px 120px rgba(0,0,0,.65)!important;overflow:hidden;color:#eef0f7!important;font:14px/1.5 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win.on{display:flex}'
    + '.cxc-bar{flex:none;display:flex;align-items:center;gap:12px;height:48px;padding:0 14px;background:linear-gradient(180deg,#1a1c27,#14161f);border-bottom:1px solid #ffffff14;cursor:grab;user-select:none}'
    + '.cxc-bar:active{cursor:grabbing}'
    + '.cxc-dots{display:flex;gap:7px}.cxc-dots i{display:block;width:11px;height:11px;border-radius:50%}.cxc-dots i:nth-child(1){background:#ff5f57}.cxc-dots i:nth-child(2){background:#febc2e}.cxc-dots i:nth-child(3){background:#28c840}'
    + '.cxc-tt{display:flex;flex-direction:column;line-height:1.15;min-width:0}.cxc-tt b{font:600 13.5px system-ui,sans-serif;color:#fff!important}.cxc-tt span{font:500 10.5px ui-monospace,Consolas,monospace;color:#8b90a6!important;letter-spacing:.09em!important;text-transform:uppercase!important}'
    + '.cxc-sp{flex:1}'
    + 'html body:not(#_) .cxc-win button{color:#e8eaf3!important;background:#ffffff10!important;border:1px solid #ffffff26!important;border-radius:10px!important;padding:8px 14px!important;font:600 12.5px system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;transform:none!important;cursor:pointer}'
    + 'html body:not(#_) .cxc-win button:hover{background:#ffffff1c!important;border-color:#ffffff3d!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win button.cxc-pri{background:linear-gradient(135deg,#5c76ff,#a05cff)!important;border-color:transparent!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-tab{background:transparent!important;border-color:transparent!important;border-radius:8px!important;padding:6px 12px!important;color:#9aa0b5!important}'
    + 'html body:not(#_) .cxc-win .cxc-tab.on{background:#ffffff14!important;color:#fff!important;border-color:#ffffff26!important}'
    + 'html body:not(#_) .cxc-win textarea{background:#0a0b11!important;color:#eef0f7!important;border:1px solid #ffffff1c!important;border-radius:10px!important;padding:11px!important;font:14px/1.55 system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important;resize:vertical}'
    + 'html body:not(#_) .cxc-win textarea#cxx-out{font:13px/1.55 ui-monospace,Consolas,monospace!important;white-space:pre!important;resize:none}'
    + 'html body:not(#_) .cxc-win ::placeholder{font-family:system-ui,sans-serif!important;font-style:normal!important;color:#7c8196!important}'
    + 'html body:not(#_) .cxc-win small{color:#9aa0b5!important;font-size:11.5px!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win .cxc-badge{font:600 10.5px ui-monospace,Consolas,monospace!important;color:#9db4ff!important;background:#5c76ff1f!important;border:1px solid #5c76ff3d!important;border-radius:6px;padding:2px 7px;letter-spacing:.06em!important;text-transform:uppercase!important}'
    + '.cxc-body{flex:1;display:grid;grid-template-columns:350px 1fr;min-height:0}'
    + '.cxc-left{display:flex;flex-direction:column;gap:10px;padding:16px;background:#12141d;border-right:1px solid #ffffff12;min-height:0}'
    + '.cxc-right{display:flex;flex-direction:column;gap:10px;padding:14px;background:#0b0c12;min-height:0}'
    + '.cxc-row{display:flex;flex-wrap:wrap;gap:8px}'
    + '.cxc-tools{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap;min-height:32px}'
    + '.cxc-chips{display:flex;flex-wrap:wrap;gap:6px}'
    + 'html body:not(#_) .cxc-win .cxc-chips button{padding:5px 10px!important;font-size:11.5px!important;border-radius:999px!important;color:#b9bed2!important;background:#ffffff0a!important}'
    + '.cxc-frame{display:none;flex:1;min-height:0;width:100%;border:1px solid #ffffff1c;border-radius:10px;background:#fff}'
    + '.cxc-label{font:600 11px system-ui,sans-serif;color:#8b90a6;letter-spacing:.09em;text-transform:uppercase}'
    + '@media(max-width:760px){.cxc-win{left:8px!important;right:8px!important;top:8px!important;bottom:8px!important;width:auto!important;height:auto!important;transform:none!important}.cxc-body{grid-template-columns:1fr;overflow:auto}.cxc-right{min-height:340px}.cxc-left{border-right:0;border-bottom:1px solid #ffffff12}.cxc-hist{max-height:120px}}'
    + '@media(max-width:520px){.cxc-tt span{display:none}}'
    /* sesiones */
    + '.cxc-histhead{display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + 'html body:not(#_) .cxc-win button.cxc-new{padding:4px 10px!important;font-size:11px!important;border-radius:8px!important}'
    + '.cxc-hist{display:flex;flex-direction:column;gap:4px;overflow:auto;max-height:150px;min-height:0;margin:-2px 0 2px;padding-right:2px}'
    + 'html body:not(#_) .cxc-win .cxc-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px!important;border-radius:8px!important;background:transparent!important;border:1px solid transparent!important;color:#c3c7d8!important;font:500 12px system-ui,sans-serif!important;white-space:nowrap}'
    + 'html body:not(#_) .cxc-win .cxc-item:hover{background:#ffffff0d!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-item.on{background:#5c76ff21!important;border-color:#5c76ff5c!important;color:#fff!important}'
    + '.cxc-item b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:500}'
    + '.cxc-item small{flex:none;font-size:10px!important;color:#7c8196!important}'
    + '.cxc-item .cxc-x{flex:none;width:18px;height:18px;display:grid;place-items:center;border-radius:5px;font-size:13px;line-height:1;color:#7c8196;cursor:pointer}'
    + '.cxc-item .cxc-x:hover{background:#ff5f5733;color:#ffb4ac}'
    + '.cxc-files{display:flex;flex-wrap:wrap;gap:6px}'
    + 'html body:not(#_) .cxc-win .cxc-f{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 9px!important;border-radius:999px!important;background:#ffffff0d!important;border:1px solid #ffffff1f!important;font:500 11px ui-monospace,Consolas,monospace!important;color:#c3c7d8!important}'
    + '.cxc-f b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;font-weight:500}'
    + '.cxc-f i{font-style:normal;color:#7c8196;cursor:pointer;padding:0 2px}'
    + '.cxc-f i:hover{color:#ffb4ac}'
    + '.cxc-num{color:#8b90a6!important}'
    /* agujero negro: absorbe la pestaña normal y aparece Code */
    + '.cxc-bh{position:fixed;inset:0;z-index:72;display:none;pointer-events:none;opacity:0;transition:opacity .18s ease;overflow:hidden;background:radial-gradient(circle at var(--bx,50%) var(--by,50%),rgba(2,3,7,0) 6%,rgba(2,3,7,.5) 30%,rgba(2,3,7,.9) 62%,#020307 100%)}'
    + '.cxc-bh.on{display:block}.cxc-bh.go{opacity:1}'
    + '.cxc-hz{position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px;border-radius:50%;background:#000;box-shadow:0 0 0 2px rgba(255,206,140,.92),0 0 26px 6px rgba(255,150,60,.5),0 0 90px 26px rgba(110,80,255,.22);transform:translate(var(--bx,50vw),var(--by,50vh));animation:cxcGrow .8s cubic-bezier(.6,0,.8,.4) forwards}'
    + '@keyframes cxcGrow{0%{width:12px;height:12px;margin:-6px}55%{width:44vmin;height:44vmin;margin:-22vmin}100%{width:165vmax;height:165vmax;margin:-82.5vmax;box-shadow:0 0 0 2px rgba(255,206,140,0),0 0 50px 8px rgba(0,0,0,0)}}'
    + '.cxc-dk{position:absolute;left:0;top:0;width:0;height:0;border-radius:50%;transform:translate(var(--bx,50vw),var(--by,50vh));background:conic-gradient(from 0deg,transparent 0 14%,rgba(255,170,80,.85) 26%,rgba(255,238,196,.95) 35%,rgba(140,100,255,.6) 52%,transparent 72%);filter:blur(7px);animation:cxcDisk 1s ease-out forwards}'
    + '@keyframes cxcDisk{0%{width:20px;height:20px;margin:-10px;opacity:0;transform:translate(var(--bx,50vw),var(--by,50vh)) rotate(0deg) scale(.4)}35%{opacity:1}100%{width:66vmin;height:66vmin;margin:-33vmin;opacity:0;transform:translate(var(--bx,50vw),var(--by,50vh)) rotate(240deg) scale(1.15)}}'
    + '.cxc-bh i{position:absolute;left:0;top:0;width:2px;height:2px;border-radius:50%;background:#ffd9a0;box-shadow:0 0 6px rgba(255,205,130,.9);transform:translate(var(--bx,50vw),var(--by,50vh)) rotate(var(--a,0deg)) translateX(var(--r,120px));animation:cxcFall .78s cubic-bezier(.5,0,.9,.4) forwards}'
    + '@keyframes cxcFall{0%{opacity:0}12%{opacity:1}100%{opacity:0;transform:translate(var(--bx,50vw),var(--by,50vh)) rotate(calc(var(--a,0deg) + 160deg)) translateX(1px) scale(.2)}}'
    + 'body.cxc-suck #side,body.cxc-suck #main{transform-origin:var(--bx,50vw) var(--by,50vh);transform:scale(.05) rotate(5deg)!important;opacity:0!important;filter:blur(4px);transition:transform .5s cubic-bezier(.55,0,.85,.36),opacity .4s ease,filter .45s ease!important;pointer-events:none}'
    + 'body.cxc-back #side,body.cxc-back #main{animation:cxcBack .5s ease both}'
    + '@keyframes cxcBack{0%{transform:scale(.05) rotate(5deg);opacity:0;filter:blur(4px)}100%{transform:none;opacity:1;filter:none}}'
    + 'html body:not(#_) .cxc-win.cxc-in{animation:cxcIn .55s cubic-bezier(.2,.9,.25,1)}'
    + '@keyframes cxcIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.06);filter:blur(8px)}60%{opacity:1}100%{opacity:1;transform:translate(-50%,-50%) scale(1);filter:blur(0)}}'
    + 'html body:not(#_) .cxc-win.cxc-out{animation:cxcOut .3s cubic-bezier(.6,0,.8,.4) forwards}'
    + '@keyframes cxcOut{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.07);filter:blur(7px)}}'
    + '@media(prefers-reduced-motion:reduce){.cxc-hz,.cxc-dk,.cxc-bh i{animation:none!important}html body:not(#_) .cxc-win.cxc-in,html body:not(#_) .cxc-win.cxc-out{animation:none!important}body.cxc-suck #side,body.cxc-suck #main{transition:none!important}}';
  document.head.appendChild(cstyle);
  var cov = el('div', { 'class': 'cxc-ov' }), cwin = el('div', { 'class': 'cxc-win', role: 'dialog', 'aria-label': 'Code' });
  var cbar = el('div', { 'class': 'cxc-bar' });
  cbar.innerHTML = '<div class="cxc-dots"><i></i><i></i><i></i></div><div class="cxc-tt"><b>Code</b><span>Zyra Código · ventana de trabajo</span></div><div class="cxc-sp"></div>';
  var cclose = el('button', { type: 'button' }, 'Cerrar');
  cbar.appendChild(cclose);
  var cbody = el('div', { 'class': 'cxc-body' }), cleft = el('div', { 'class': 'cxc-left' }), cright = el('div', { 'class': 'cxc-right' });
  var cq = el('textarea', { id: 'cxx-q', rows: '4', maxlength: '2000', placeholder: 'Qué quiere programar. Ej: un juego de la serpiente en un solo HTML' });
  var chips = el('div', { 'class': 'cxc-chips' });
  [['Juego', 'Un juego completo de la serpiente en un solo HTML, con teclado, puntaje y reinicio'],
   ['Página', 'Una página de aterrizaje moderna para una cafetería, en un solo HTML'],
   ['Script', 'Un script de Python que ordena una lista de archivos por fecha'],
   ['Componente', 'Un botón animado con CSS y JavaScript, sin dependencias']].forEach(function (a) {
    var b = el('button', { type: 'button' }, a[0]); b.onclick = function () { cq.value = a[1]; cq.focus(); }; chips.appendChild(b); });
  var cgen = el('button', { type: 'button', 'class': 'cxc-pri' }, 'Generar código'), cnew = el('button', { type: 'button' }, 'Nueva sesión');
  var cm = el('small', {}, 'Adjunte archivos y devuelvo el proyecto completo, listo para bajar en .zip. Cada sesión queda guardada para retomarla.');
  var ccount = el('small', { 'class': 'cxc-num' }, '');
  var cgrow = el('div', { 'class': 'cxc-row' }); cgrow.appendChild(cgen); cgrow.appendChild(cnew);
  var cadj = el('div', { 'class': 'cxc-row' });
  var cfile = el('input', { type: 'file', multiple: '', style: 'display:none', accept: '.html,.htm,.css,.js,.mjs,.json,.py,.md,.txt,.svg,.ts,.jsx,.tsx,.vue,.php,.rb,.java,.cs,.c,.h,.cpp,.go,.rs,.sh,.sql,.xml,.yml,.yaml,.toml' });
  var cadd = el('button', { type: 'button' }, 'Adjuntar archivos');
  cadj.appendChild(cadd); cadj.appendChild(cfile);
  var cnames = el('div', { 'class': 'cxc-files' });
  var shead = el('div', { 'class': 'cxc-histhead' }), snew = el('button', { type: 'button', 'class': 'cxc-new' }, '+ Nueva');
  shead.appendChild(el('div', { 'class': 'cxc-label' }, 'Sesiones')); shead.appendChild(snew);
  var shist = el('div', { 'class': 'cxc-hist' });
  cleft.appendChild(shead); cleft.appendChild(shist);
  cleft.appendChild(el('div', { 'class': 'cxc-label' }, 'Pedido'));
  cleft.appendChild(cq); cleft.appendChild(chips); cleft.appendChild(cadj); cleft.appendChild(cnames); cleft.appendChild(cgrow);
  cleft.appendChild(el('div', { 'class': 'cxc-sp' })); cleft.appendChild(ccount); cleft.appendChild(cm);
  var ctools = el('div', { 'class': 'cxc-tools' });
  var tabc = el('button', { type: 'button', 'class': 'cxc-tab on' }, 'Código'), tabv = el('button', { type: 'button', 'class': 'cxc-tab' }, 'Vista');
  var badge = el('span', { 'class': 'cxc-badge' }, 'auto');
  var ccopy = el('button', { type: 'button' }, 'Copiar'), cdown = el('button', { type: 'button' }, 'Descargar');
  ctools.appendChild(tabc); ctools.appendChild(tabv); ctools.appendChild(el('div', { 'class': 'cxc-sp' })); ctools.appendChild(badge); ctools.appendChild(ccopy); ctools.appendChild(cdown);
  var cout = el('textarea', { id: 'cxx-out', wrap: 'off', spellcheck: 'false', placeholder: 'El código aparece acá.', style: 'flex:1;min-height:0' });
  var cprev = el('iframe', { 'class': 'cxc-frame', sandbox: 'allow-scripts', title: 'Vista previa' });
  var CODE_MAX = 20, LS_SESS = 'calex-code-sess', LS_ACTIVE = 'calex-code-active';
  var sessionId = null, sessionN = 0, srvCode = '', busy = false;
  var proyecto = [], adjuntos = [];
  try { cout.value = localStorage.getItem('calex-code') || ''; } catch (e) {}
  function guardarCodigo() { try { localStorage.setItem('calex-code', cout.value); } catch (e) {} }
  cout.oninput = guardarCodigo;
  function avisoC(t) { cm.textContent = t; }
  function tipoCodigo() { var t = cout.value; return /^\s*(<!doctype html|<html)/i.test(t) ? 'html' : /^\s*<svg/i.test(t) ? 'svg' : 'txt'; }
  function vistaHtml() {
    var h = cout.value;
    if (proyecto.length > 1) proyecto.forEach(function (p) {
      if (!p.name || !p.code) return;
      var n = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (/css$/i.test(p.name)) h = h.replace(new RegExp('<link[^>]+href=["\']?' + n + '["\']?[^>]*>', 'ig'), function () { return '<style>\n' + p.code + '\n</style>'; });
      if (/m?js$/i.test(p.name)) h = h.replace(new RegExp('<script[^>]+src=["\']?' + n + '["\']?[^>]*>\\s*</script>', 'ig'), function () { return '<script>\n' + p.code.replace(/<\/script/gi, '<\\/script') + '\n</script>'; });
    });
    return h;
  }
  function setTab(vista) {
    if (vista) { var t = tipoCodigo(); if ((t !== 'html' && t !== 'svg') || !cout.value.trim()) { avisoC('La vista solo sirve para HTML o SVG generados.'); return; } cprev.srcdoc = t === 'html' ? vistaHtml() : cout.value; cprev.style.display = 'block'; cout.style.display = 'none'; }
    else { cprev.style.display = 'none'; cout.style.display = ''; cprev.removeAttribute('srcdoc'); }
    tabc.classList.toggle('on', !vista); tabv.classList.toggle('on', vista);
  }
  tabc.onclick = function () { setTab(false); }; tabv.onclick = function () { setTab(true); };
  function sesiones() { try { var v = JSON.parse(localStorage.getItem(LS_SESS) || '[]'); return Array.isArray(v) ? v.filter(function (s) { return s && s.id; }) : []; } catch (e) { return []; } }
  function guardarSesiones(v) { try { localStorage.setItem(LS_SESS, JSON.stringify(v.slice(0, 30))); } catch (e) {} }
  function haceCuanto(ts) { var d = Date.now() - (+ts || 0); if (d < 6e4) return 'ahora'; if (d < 36e5) return 'hace ' + Math.round(d / 6e4) + ' min'; if (d < 864e5) return 'hace ' + Math.round(d / 36e5) + ' h'; return 'hace ' + Math.round(d / 864e5) + ' d'; }
  function tituloSesion(q) { return String(q || '').replace(/\s+/g, ' ').trim().slice(0, 44) || 'Sesión'; }
  function activa(id) { try { if (id) localStorage.setItem(LS_ACTIVE, id); else localStorage.removeItem(LS_ACTIVE); } catch (e) {} }
  function tocarSesion(id, t) {
    var h = sesiones(), s = null;
    h.forEach(function (x) { if (x.id === id) s = x; });
    if (!s) s = { id: id, title: t || 'Sesión' }; else if (!s.title || s.title === 'Sesión') s.title = t || s.title;
    s.updated = Date.now();
    guardarSesiones([s].concat(h.filter(function (x) { return x.id !== id; })));
  }
  function pintarSesiones() {
    var h = sesiones(); shist.textContent = '';
    if (!h.length) { shist.appendChild(el('small', {}, 'Todavía no hay sesiones.')); return; }
    h.forEach(function (s) {
      var b = el('button', { type: 'button', 'class': 'cxc-item' + (s.id === sessionId ? ' on' : '') });
      b.title = s.title || 'Sesión';
      b.appendChild(el('b', {}, s.title || 'Sesión'));
      b.appendChild(el('small', {}, haceCuanto(s.updated)));
      var x = el('span', { 'class': 'cxc-x', role: 'button', 'aria-label': 'Borrar sesión' }, '×');
      x.onclick = function (ev) { ev.stopPropagation(); if (busy) return; fetch('/chats/' + encodeURIComponent(s.id), { method: 'DELETE' }).catch(function () {}); guardarSesiones(sesiones().filter(function (o) { return o.id !== s.id; })); if (s.id === sessionId) nuevaSesion(true); else pintarSesiones(); };
      b.appendChild(x);
      b.onclick = function () { if (!busy && s.id !== sessionId) abrirSesion(s.id); };
      shist.appendChild(b);
    });
  }
  function extDe(n) { var m = /\.([\w+#.-]{1,10})$/.exec(String(n || '')); return m ? m[1].toLowerCase() : ''; }
  function pintarAdjuntos() {
    cnames.textContent = '';
    adjuntos.forEach(function (a, i) {
      var c = el('span', { 'class': 'cxc-f' });
      c.appendChild(el('b', {}, a.name));
      var x = el('i', { role: 'button', 'aria-label': 'Quitar ' + a.name }, '×');
      x.onclick = function () { adjuntos.splice(i, 1); pintarAdjuntos(); };
      c.appendChild(x);
      cnames.appendChild(c);
    });
  }
  cadd.onclick = function () { cfile.click(); };
  cfile.onchange = function () {
    var fs = Array.prototype.slice.call(cfile.files || []).slice(0, 8), pend = fs.length;
    if (!pend) return;
    var listo = function () { if (!--pend) cfile.value = ''; };
    fs.forEach(function (f) {
      var ext = extDe(f.name);
      if (!/^(html?|css|js|mjs|cjs|json|py|md|txt|svg|ts|jsx|tsx|vue|php|rb|java|cs|c|h|cpp|hpp|go|rs|sh|sql|xml|ya?ml|toml)$/.test(ext) || f.size > 200000) { avisoC('Solo texto de hasta 200 KB: «' + f.name + '» no sirve.'); return listo(); }
      f.text().then(function (t) {
        adjuntos = adjuntos.filter(function (a) { return a.name !== f.name; });
        adjuntos.push({ name: f.name, text: t.slice(0, 20000) });
        pintarAdjuntos();
        avisoC(adjuntos.length + ' archivo(s) listo(s). Genero el proyecto y lo puede bajar en .zip.');
        listo();
      }).catch(function () { avisoC('No pude leer «' + f.name + '».'); listo(); });
    });
  };
  function partesDe(t) {
    var out = [], re = /(?:^|\n)#{2,4}\s*archivo:\s*([^\n\r]+)\r?\n```([\w+#.-]*)[^\n]*\r?\n([\s\S]*?)(?:\r?\n```|$)/g, m;
    while ((m = re.exec(String(t || '')))) out.push({ name: m[1].trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').slice(0, 80), lang: m[2], code: m[3].replace(/\s+$/, '') });
    if (!out.length) { var f = /```([\w+#.-]*)[^\n]*\n([\s\S]*?)(?:```|$)/.exec(String(t || '')); if (f) out.push({ name: '', lang: f[1], code: f[2].trim() }); }
    return out.filter(function (p) { return p.code.trim(); });
  }
  var CRCT = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipBlob(files) {
    var enc = new TextEncoder(), trozos = [], central = [], off = 0, ahora = new Date();
    var hora = ((ahora.getHours() << 11) | (ahora.getMinutes() << 5) | Math.floor(ahora.getSeconds() / 2)) & 0xFFFF;
    var fecha = (((ahora.getFullYear() - 1980) << 9) | ((ahora.getMonth() + 1) << 5) | ahora.getDate()) & 0xFFFF;
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
      h.setUint16(10, hora, true); h.setUint16(12, fecha, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true);
      trozos.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(12, hora, true); c.setUint16(14, fecha, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
      c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var tam = 0; central.forEach(function (p) { tam += p.length; });
    var fin = new DataView(new ArrayBuffer(22));
    fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, files.length, true); fin.setUint16(10, files.length, true);
    fin.setUint32(12, tam, true); fin.setUint32(16, off, true);
    return new Blob([].concat(trozos, central, [new Uint8Array(fin.buffer)]), { type: 'application/zip' });
  }
  function aplicarCodigo(t, forzar) {
    var ps = partesDe(t);
    if (!ps.length && forzar) ps = [{ name: '', lang: '', code: String(t || '').trim() }];
    if (!ps.length || !ps[0].code) return false;
    proyecto = ps;
    var principal = ps.filter(function (p) { return /html?/i.test(p.lang || '') || /\.html?$/i.test(p.name); })[0] || ps[0];
    cout.value = principal.code; srvCode = principal.code; guardarCodigo();
    badge.textContent = ((principal.lang || extDe(principal.name) || tipoCodigo()) || 'txt').toUpperCase();
    cdown.textContent = ps.length > 1 ? 'Descargar .zip' : 'Descargar';
    setTab(false);
    return true;
  }
  function descargar() {
    if (!cout.value) { avisoC('Todavía no hay código.'); return; }
    var ps = proyecto && proyecto.length ? proyecto.slice() : [{ name: '', lang: '', code: cout.value }];
    if (ps.length > 1) {
      var usados = [], basura = /[\\/:*?"<>|]/;
      var lista = ps.map(function (p, i) {
        var n = p.name && !basura.test(p.name) ? p.name : (i === 0 ? 'index.html' : 'archivo-' + (i + 1) + '.' + (p.lang || 'txt'));
        var base = n, k = 2;
        while (usados.indexOf(n) >= 0) n = base.replace(/(\.[^.]*)?$/, function (e) { return '-' + (k++) + (e || ''); });
        usados.push(n);
        return { name: n, data: p.code };
      });
      var a = el('a', { download: 'proyecto.zip' }); a.href = URL.createObjectURL(zipBlob(lista));
      document.body.appendChild(a); a.click(); a.remove();
      avisoC('Proyecto en .zip con ' + lista.length + ' archivos.');
      return;
    }
    var t = tipoCodigo(), b = el('a', { download: 'codigo.' + t });
    b.href = URL.createObjectURL(new Blob([cout.value], { type: t === 'html' ? 'text/html;charset=utf-8' : t === 'svg' ? 'image/svg+xml' : 'text/plain;charset=utf-8' }));
    document.body.appendChild(b); b.click(); b.remove();
  }
  function refrescar() {
    cgen.disabled = busy || !!(sessionId && sessionN >= CODE_MAX);
    cgen.textContent = sessionId ? 'Continuar' : 'Generar código';
    ccount.textContent = sessionId ? 'Sesión: ' + sessionN + ' de ' + CODE_MAX + ' pedidos' : '';
    ccount.style.color = sessionId && sessionN >= CODE_MAX ? '#ff9d8a' : '';
  }
  function nuevaSesion(silencio) {
    sessionId = null; sessionN = 0; srvCode = ''; adjuntos = []; proyecto = [];
    cq.value = ''; cout.value = ''; badge.textContent = 'AUTO'; cdown.textContent = 'Descargar';
    cq.placeholder = 'Qué quiere programar. Ej: un juego de la serpiente en un solo HTML';
    guardarCodigo(); setTab(false); activa(''); pintarSesiones(); refrescar(); pintarAdjuntos();
    if (!silencio) avisoC('Sesión nueva. Describa qué quiere programar.');
  }
  snew.onclick = cnew.onclick = function () { if (!busy) nuevaSesion(); };
  function abrirSesion(id) {
    if (busy) return;
    avisoC('Abriendo la sesión…');
    fetch('/chats/' + encodeURIComponent(id), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('no está')); })
      .then(function (j) {
        var ms = (j.messages || []).filter(function (m) { return m && m.content; });
        var us = ms.filter(function (m) { return m.role === 'user'; });
        var last = ms.filter(function (m) { return m.role === 'assistant'; }).pop();
        sessionId = id; sessionN = us.length; srvCode = ''; adjuntos = []; proyecto = []; cdown.textContent = 'Descargar';
        pintarAdjuntos();
        if (last && aplicarCodigo(last.content, false)) { /* sigue el último código de la sesión */ }
        else if (!cout.value.trim()) { badge.textContent = 'AUTO'; setTab(false); }
        cq.value = ''; cq.placeholder = 'Qué más quiere cambiar. Ej: agregale puntaje y sonido';
        activa(id); pintarSesiones(); refrescar();
        avisoC(sessionN >= CODE_MAX ? 'Esta sesión llegó al límite de ' + CODE_MAX + ' pedidos. Empiece «Nueva sesión» para seguir programando.' : sessionN + ' pedido(s) en esta sesión. Escriba el siguiente y sigo sobre el mismo archivo.');
      })
      .catch(function () {
        guardarSesiones(sesiones().filter(function (s) { return s.id !== id; })); pintarSesiones();
        avisoC('No se pudo abrir esa sesión; puede empezar una nueva.');
      });
  }
  function generarCodigo() {
    var q = cq.value.trim();
    if (!q) { avisoC('Primero escriba qué quiere programar.'); return; }
    if (busy) return;
    if (sessionId && sessionN >= CODE_MAX) { avisoC('Esta sesión llegó al límite de ' + CODE_MAX + ' pedidos. Empiece «Nueva sesión» para seguir.'); return; }
    busy = true; refrescar();
    avisoC(sessionId ? 'Continuando sobre el mismo archivo…' : 'Programando…');
    var fid = null, out = '', err = '', editado = cout.value.trim() && cout.value.trim() !== srvCode.trim();
    var pedido = q;
    if (editado) pedido += '\n\nCÓDIGO ACTUAL (lo editó el usuario; úselo como base y devuelva el archivo completo):\n```\n' + cout.value.slice(0, 12000) + '\n```';
    if (adjuntos.length) pedido += '\n\nARCHIVOS DEL PROYECTO (texto completo, úselos como base):\n' + adjuntos.map(function (a) { return '### archivo: ' + a.name + '\n```' + extDe(a.name) + '\n' + a.text + '\n```'; }).join('\n\n') + '\n\nDevuelva TODOS los archivos del proyecto. Para cada uno escriba una línea "### archivo: nombre.ext" y debajo su bloque de código con el contenido final completo; no resuma ni omita archivos.';
    var cuerpo = { message: pedido, code: true, mode: 'coder', effort: 'balanced' };
    if (sessionId) cuerpo.chatId = sessionId;
    fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) { var m2 = ''; try { m2 = JSON.parse(t).error; } catch (e) {} throw new Error(m2 || 'error ' + r.status); } return t; }); })
      .then(function (t) {
        t.split('\n').forEach(function (l) { if (l.indexOf('data:')) return; try { var e = JSON.parse(l.slice(5)); if (e.type === 'chat') fid = e.id; else if (e.type === 'token') out += e.text || ''; else if (e.type === 'error') err = e.text || e.error; } catch (x) {} });
        if (err || !out.trim()) throw new Error(err || 'sin respuesta');
        if (!sessionId && fid) { sessionId = fid; sessionN = 0; activa(fid); }
        if (aplicarCodigo(out, true)) sessionN += 1;
        if (sessionId) tocarSesion(sessionId, tituloSesion(q));
        pintarSesiones(); refrescar();
        if (sessionN >= CODE_MAX) avisoC('Llegó al límite de esta sesión (' + CODE_MAX + ' pedidos). Empiece una nueva para seguir programando.');
        else avisoC(proyecto.length > 1 ? 'Listo: ' + proyecto.length + ' archivos. Mírelos en Código o Vista y baje el proyecto en .zip; pida cambios y sigo sobre los mismos archivos.' : 'Listo. Revise, copie, descargue o abra la vista; pida cambios y sigo sobre el mismo archivo.');
      })
      .catch(function (e) { avisoC('No se pudo generar (' + e.message + ').'); })
      .then(function () { busy = false; refrescar(); });
  }
  cgen.onclick = generarCodigo;
  ccopy.onclick = function () { if (!cout.value) { avisoC('Todavía no hay código.'); return; } navigator.clipboard.writeText(cout.value).then(function () { avisoC('Copiado.'); }); };
  cdown.onclick = descargar;
  var reduced = false; try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var cbtn = null, timers = [];
  var bh = el('div', { 'class': 'cxc-bh', 'aria-hidden': 'true' }), bdisk = el('div', { 'class': 'cxc-dk' }), bcore = el('div', { 'class': 'cxc-hz' });
  bh.appendChild(bdisk); bh.appendChild(bcore);
  for (var bi = 0; bi < 26; bi++) { var bp = el('i'); bp.style.setProperty('--a', (bi * 360 / 26 + Math.random() * 12).toFixed(1) + 'deg'); bp.style.setProperty('--r', Math.round(90 + Math.random() * 170) + 'px'); bp.style.animationDelay = (Math.random() * 0.08).toFixed(2) + 's'; bh.appendChild(bp); }
  document.body.appendChild(bh);
  function agujero(x, y) {
    document.documentElement.style.setProperty('--bx', Math.round(x) + 'px');
    document.documentElement.style.setProperty('--by', Math.round(y) + 'px');
    bh.classList.remove('go'); bh.classList.add('on'); void bh.offsetWidth;
    if (!reduced) bh.classList.add('go');
  }
  function cerrarAgujero() {
    bh.classList.remove('go');
    timers.push(setTimeout(function () { bh.classList.remove('on'); }, reduced ? 0 : 220));
  }
  function liberarApp() {
    document.body.classList.remove('cxc-suck');
    if (reduced) return;
    document.body.classList.add('cxc-back');
    timers.push(setTimeout(function () { document.body.classList.remove('cxc-back'); }, 620));
  }
  function punto(e) { try { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } catch (x) { return { x: innerWidth / 2, y: innerHeight - 120 }; } }
  function autoSesion() {
    if (sessionId || busy) return;
    var h = sesiones(), g = '';
    try { g = localStorage.getItem(LS_ACTIVE) || ''; } catch (e) {}
    var s = h.filter(function (x) { return x.id === g; })[0] || h[0];
    if (s) abrirSesion(s.id);
  }
  function abrirCode() {
    if (cwin.classList.contains('on')) return;
    pintarSesiones(); refrescar();
    var pt = punto(cbtn);
    if (reduced) { cov.classList.add('on'); cwin.classList.add('on'); autoSesion(); cq.focus(); return; }
    document.body.classList.add('cxc-suck');
    agujero(pt.x, pt.y);
    timers.push(setTimeout(function () {
      cov.classList.add('on');
      cwin.classList.add('on'); cwin.classList.remove('cxc-out'); cwin.classList.add('cxc-in');
      cerrarAgujero(); autoSesion();
      timers.push(setTimeout(function () { cwin.classList.remove('cxc-in'); cq.focus(); }, 580));
    }, 430));
  }
  function cerrarCode() {
    if (!cwin.classList.contains('on')) return;
    if (reduced) { cwin.classList.remove('on'); cov.classList.remove('on'); liberarApp(); return; }
    var r = cwin.getBoundingClientRect();
    agujero(r.left + r.width / 2, r.top + r.height / 2);
    cwin.classList.add('cxc-out');
    timers.push(setTimeout(function () {
      cwin.classList.remove('on'); cwin.classList.remove('cxc-out'); cov.classList.remove('on');
      liberarApp(); cerrarAgujero();
    }, 300));
  }
  cclose.onclick = cerrarCode;
  cov.onclick = function (e) { if (e.target === cov) cerrarCode(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cwin.classList.contains('on')) cerrarCode(); });
  cbar.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || innerWidth < 760 || cwin.classList.contains('cxc-in') || cwin.classList.contains('cxc-out')) return;
    var r = cwin.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    cwin.style.transform = 'none'; cwin.style.left = r.left + 'px'; cwin.style.top = r.top + 'px';
    function mv(ev) { cwin.style.left = Math.max(4, Math.min(innerWidth - cwin.offsetWidth - 4, r.left + ev.clientX - sx)) + 'px'; cwin.style.top = Math.max(4, Math.min(innerHeight - cwin.offsetHeight - 4, r.top + ev.clientY - sy)) + 'px'; }
    function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  cright.appendChild(ctools); cright.appendChild(cout); cright.appendChild(cprev);
  cbody.appendChild(cleft); cbody.appendChild(cright);
  cwin.appendChild(cbar); cwin.appendChild(cbody); cov.appendChild(cwin); document.body.appendChild(cov);
  cbtn = boton('Code', 242, abrirCode);
  pintarSesiones(); refrescar();
})();

/* los accesos (Guíame, Tareas, Editor) van en una fila propia sobre la caja de texto: flotando tapaban el contenido y el botón Live */
(function () {
  'use strict';
  var comp = document.getElementById('comp'); if (!comp || !comp.parentNode) return;
  var bs = [document.getElementById('gtbtn')].concat(Array.prototype.slice.call(document.querySelectorAll('.cxa-b'))).filter(Boolean); if (!bs.length) return;
  var css = document.createElement('style');
  css.textContent = '#cx-barra{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;width:100%;max-width:860px;margin:0 auto;padding:6px 12px 0;box-sizing:border-box;flex:none}'
    + 'html body #cx-barra>button{position:static!important;z-index:auto!important;margin:0!important;padding:7px 16px!important;min-height:0!important;width:auto!important;font-size:13px!important;box-shadow:none!important;transform:none!important}';
  document.head.appendChild(css);
  var fila = document.createElement('div'); fila.id = 'cx-barra'; bs.forEach(function (b) { fila.appendChild(b); }); comp.parentNode.insertBefore(fila, comp);
})();
