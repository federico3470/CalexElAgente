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
  cstyle.textContent = '.cxc-ov{position:fixed;inset:0;z-index:70;display:none;background:rgba(4,5,10,.86)}.cxc-ov.on{display:block}'
    + 'html body:not(#_) .cxc-win{color-scheme:dark;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:71;display:none;flex-direction:column;width:min(1060px,95vw);height:min(760px,92vh);background:#0d0e15!important;border:1px solid #ffffff1f!important;border-radius:18px!important;box-shadow:0 40px 120px rgba(0,0,0,.7)!important;overflow:hidden;color:#eef0f7!important;font:14px/1.5 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win.on{display:flex}'
    + '.cxc-bar{flex:none;display:flex;align-items:center;gap:12px;height:48px;padding:0 14px;background:linear-gradient(180deg,#1a1c27,#14161f);border-bottom:1px solid #ffffff14;cursor:grab;user-select:none}'
    + '.cxc-bar:active{cursor:grabbing}'
    + '.cxc-dots{display:flex;gap:7px}.cxc-dots i{display:block;width:11px;height:11px;border-radius:50%}.cxc-dots i:nth-child(1){background:#ff5f57}.cxc-dots i:nth-child(2){background:#febc2e}.cxc-dots i:nth-child(3){background:#28c840}'
    + '.cxc-tt{display:flex;flex-direction:column;line-height:1.15;min-width:0}.cxc-tt b{font:600 13.5px system-ui,sans-serif;color:#fff!important}.cxc-tt span{font:500 10.5px ui-monospace,Consolas,monospace;color:#8b90a6!important;letter-spacing:.09em!important;text-transform:uppercase!important}'
    + '.cxc-sp{flex:1}'
    + 'html body:not(#_) .cxc-win button{color:#e8eaf3!important;background:#ffffff10!important;border:1px solid #ffffff26!important;border-radius:10px!important;padding:8px 14px!important;font:600 12.5px system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;transform:none!important;cursor:pointer}'
    + 'html body:not(#_) .cxc-win button:hover{background:#ffffff1c!important;border-color:#ffffff3d!important;color:#fff!important}html body:not(#_) .cxc-win button:focus-visible,html body:not(#_) .cxc-win textarea:focus-visible{outline:2px solid #5c76ff8c!important;outline-offset:1px}'
    + 'html body:not(#_) .cxc-win button:disabled{opacity:.45!important;cursor:default}'
    + 'html body:not(#_) .cxc-win .cxc-mini{padding:3px 9px!important;font-size:11px!important;border-radius:7px!important;background:#ffffff0d!important;border-color:#ffffff1a!important;color:#c3c7d8!important}'
    + 'html body:not(#_) .cxc-win .cxc-mini:hover{color:#fff!important;background:#ffffff1c!important}'
    + 'html body:not(#_) .cxc-win .cxc-mini.on{background:#5c76ff2e!important;border-color:#5c76ff66!important;color:#dfe6ff!important}'
    + 'html body:not(#_) .cxc-win input,html body:not(#_) .cxc-win textarea{background:#0a0b11!important;color:#eef0f7!important;border:1px solid #ffffff1c!important;border-radius:10px!important;padding:11px!important;font:14px/1.55 system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important}'
    + 'html body:not(#_) .cxc-win .cxc-cbox textarea{flex:1;min-width:0;width:auto;background:transparent!important;border:0!important;border-radius:0!important;padding:6px 4px!important;resize:none;max-height:130px;min-height:24px;outline:none!important}'
    + 'html body:not(#_) .cxc-win ::placeholder{font-family:system-ui,sans-serif!important;font-style:normal!important;color:#7c8196!important}'
    + 'html body:not(#_) .cxc-win small{color:#9aa0b5!important;font-size:11.5px!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win .cxc-badge{font:600 9.5px ui-monospace,Consolas,monospace!important;color:#9db4ff!important;background:#5c76ff1f!important;border:1px solid #5c76ff3d!important;border-radius:5px;padding:1px 5px;letter-spacing:.06em!important;text-transform:uppercase!important}'
    + '.cxc-body{flex:1;display:grid;grid-template-columns:248px minmax(0,1fr);min-height:0}'
    + '.cxc-left{display:flex;flex-direction:column;gap:10px;padding:12px 10px;background:#101219;border-right:1px solid #ffffff10;min-height:0}'
    + '.cxc-railhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px}'
    + '.cxc-label{font:600 10.5px system-ui,sans-serif;color:#8b90a6;letter-spacing:.1em;text-transform:uppercase}'
    + 'html body:not(#_) .cxc-win button.cxc-new{padding:4px 10px!important;font-size:11px!important;border-radius:8px!important}'
    + '.cxc-hist{display:flex;flex-direction:column;gap:3px;overflow:auto;flex:1;min-height:0;margin:0 -4px;padding:0 4px;scrollbar-width:thin}'
    + 'html body:not(#_) .cxc-win .cxc-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px!important;border-radius:8px!important;background:transparent!important;border:1px solid transparent!important;color:#c3c7d8!important;font:500 12px system-ui,sans-serif!important;white-space:nowrap}'
    + 'html body:not(#_) .cxc-win .cxc-item:hover{background:#ffffff0d!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-item.on{background:#5c76ff21!important;border-color:#5c76ff5c!important;color:#fff!important}'
    + '.cxc-item b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:500}'
    + '.cxc-item small{flex:none;font-size:10px!important;color:#7c8196!important}'
    + '.cxc-item .cxc-x{flex:none;width:18px;height:18px;display:grid;place-items:center;border-radius:5px;font-size:13px;line-height:1;color:#7c8196;cursor:pointer}'
    + '.cxc-item .cxc-x:hover{background:#ff5f5733;color:#ffb4ac}'
    + '.cxc-num{color:#8b90a6!important}'
    + '.cxc-right{display:flex;flex-direction:column;min-height:0;min-width:0;background:#0b0c12}'
    + '.cxc-thread{flex:1;overflow:auto;padding:16px 18px 6px;display:flex;flex-direction:column;gap:14px;scrollbar-width:thin;background:#0b0c12!important}'
    + '.cxc-empty{margin:auto;text-align:center;display:flex;flex-direction:column;gap:8px;max-width:380px;color:#9aa0b5;padding:20px}'
    + '.cxc-empty b{color:#e6e9f5;font:600 15px system-ui,sans-serif}'
    + '.cxc-msg{display:flex;gap:9px;max-width:90%;min-width:0;animation:cxcMsg .22s ease both}'
    + '.cxc-msg.cxc-u{align-self:flex-end;flex-direction:row-reverse}'
    + '.cxc-av{flex:none;width:26px;height:26px;border-radius:9px;display:grid;place-items:center;font:700 11px system-ui,sans-serif;color:#c9d3ff;background:#5c76ff24;border:1px solid #5c76ff3d;margin-top:14px}'
    + '.cxc-msg.cxc-a .cxc-av{background:linear-gradient(135deg,#5c76ff,#a05cff);color:#fff;border-color:transparent}'
    + '.cxc-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:5px}'
    + '.cxc-meta{display:flex;align-items:center;gap:8px;font:500 10.5px system-ui,sans-serif;color:#7c8196;padding:0 2px}'
    + '.cxc-msg.cxc-u .cxc-meta{justify-content:flex-end}'
    + '.cxc-bub{background:#ffffff0b;border:1px solid #ffffff12;border-radius:12px;padding:9px 13px;color:#e8eaf3;font:13.5px/1.6 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}'
    + '.cxc-msg.cxc-u .cxc-bub{background:linear-gradient(135deg,#4656e8,#7a40e0);border-color:transparent;color:#fff;border-bottom-right-radius:4px}'
    + '.cxc-msg.cxc-a .cxc-bub{border-bottom-left-radius:4px}'
    + '.cxc-txt{white-space:pre-wrap}'
    + '.cxc-files{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}'
    + 'html body:not(#_) .cxc-win .cxc-f{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:2px 8px!important;border-radius:999px!important;background:#ffffff0d!important;border:1px solid #ffffff1f!important;font:500 10.5px ui-monospace,Consolas,monospace!important;color:#c3c7d8!important}'
    + '.cxc-msg.cxc-u .cxc-f{background:#ffffff1f!important;border-color:#ffffff2e!important;color:#eef1ff!important}'
    + '.cxc-f b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;font-weight:500}'
    + '.cxc-f i{font-style:normal;color:#7c8196;cursor:pointer;padding:0 2px}'
    + '.cxc-f i:hover{color:#ffb4ac}'
    + '.cxc-card{border:1px solid #ffffff17;border-radius:11px;background:#0a0b12;overflow:hidden;margin-top:7px;max-width:100%}'
    + '.cxc-chead{display:flex;align-items:center;gap:7px;padding:6px 8px 6px 11px;background:#ffffff08;border-bottom:1px solid #ffffff0f;flex-wrap:wrap}'
    + '.cxc-cname{flex:1;min-width:80px;overflow:hidden;text-overflow:ellipsis;font:600 12px ui-monospace,Consolas,monospace;color:#dfe3f3;white-space:nowrap}'
    + '.cxc-clines{font:500 10px ui-monospace,Consolas,monospace;color:#7c8196;white-space:nowrap}'
    + '.cxc-cacts{display:flex;gap:4px;flex-wrap:wrap}'
    + '.cxc-code{margin:0;max-height:230px;overflow:auto;padding:10px 12px;font:12px/1.55 ui-monospace,Consolas,monospace;color:#c9d2ea;white-space:pre;tab-size:2;scrollbar-width:thin}'
    + 'html body:not(#_) .cxc-win textarea.cxc-edit{display:none;width:100%!important;border:0!important;border-radius:0!important;padding:10px 12px!important;font:12px/1.55 ui-monospace,Consolas,monospace!important;resize:vertical;background:#06070c!important;min-height:120px}'
    + '.cxc-prev{display:block;width:100%;height:300px;border:0;border-top:1px solid #ffffff0f;background:#fff}'
    + '.cxc-acts{display:flex;gap:6px;padding:1px 2px 0}'
    + '.cxc-type{display:inline-flex;gap:4px;align-items:center;padding:2px 0}'
    + '.cxc-type i{width:5px;height:5px;border-radius:50%;background:#9db4ff;animation:cxcTyping 1s ease-in-out infinite}'
    + '.cxc-type i:nth-child(2){animation-delay:.15s}.cxc-type i:nth-child(3){animation-delay:.3s}'
    + '.cxc-elapsed{margin-left:8px;font:500 11px system-ui,sans-serif;color:#8b90a6}'
    + '@keyframes cxcTyping{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}'
    + '.cxc-comp{flex:none;padding:8px 16px 12px;border-top:1px solid #ffffff0d;background:#0b0c12}'
    + '.cxc-cwrap{max-width:800px;margin:0 auto;display:flex;flex-direction:column;gap:8px}'
    + '.cxc-chips{display:flex;flex-wrap:wrap;gap:6px}'
    + 'html body:not(#_) .cxc-win .cxc-chips button{padding:5px 10px!important;font-size:11.5px!important;border-radius:999px!important;color:#b9bed2!important;background:#ffffff0a!important}'
    + '.cxc-cbox{display:flex;align-items:flex-end;gap:6px;background:#0a0b11;border:1px solid #ffffff1f;border-radius:14px;padding:6px 7px;transition:border-color .15s ease}'
    + '.cxc-cbox:focus-within{border-color:#5c76ff66}'
    + 'html body:not(#_) .cxc-win .cxc-att{flex:none;width:34px;height:34px;padding:0!important;display:grid;place-items:center;border-radius:10px!important;background:transparent!important;border-color:transparent!important;color:#8b90a6!important}'
    + 'html body:not(#_) .cxc-win .cxc-att:hover{background:#ffffff12!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-send{flex:none;width:34px;height:34px;padding:0!important;display:grid;place-items:center;border-radius:10px!important;background:linear-gradient(135deg,#5c76ff,#a05cff)!important;border:0!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-send:hover{filter:brightness(1.12)}'
    + '.cxc-cline{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;min-height:14px}'
    + '.cxc-cline small{color:#7c8196!important;font-size:10.5px!important}'
    + '@keyframes cxcMsg{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + '.cxc-bh{position:fixed;inset:0;z-index:72;display:none;pointer-events:none;opacity:0;transition:opacity .16s ease;overflow:hidden}'
    + '.cxc-bh.vid{z-index:69}'
    + '.cxc-bh.on{display:block}.cxc-bh.go{opacity:1}'
    + '.cxc-cv{display:block;width:100%;height:100%}'
    + '.cxc-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 52%;background:#000;opacity:0;pointer-events:none;clip-path:circle(0% at 50% 50%);transition:opacity .2s ease,clip-path .6s cubic-bezier(.45,0,.2,1)}'
    + '.cxc-bh.vid.on.go .cxc-vid{opacity:1;clip-path:circle(150% at 50% 50%)}'
    + '.cxc-bh.vid .cxc-cv{display:none}'
    + 'body.cxc-suck #side,body.cxc-suck #main{z-index:73!important;transform-origin:var(--bx,50vw) var(--by,50vh);transform:scale(.035) rotate(10deg)!important;opacity:0!important;filter:blur(6px);transition:transform .78s cubic-bezier(.55,0,.3,.9),opacity .3s ease .55s,filter .7s ease!important;pointer-events:none}'
    + 'body.cxc-back #side,body.cxc-back #main{animation:cxcBack .5s ease both}'
    + '@keyframes cxcBack{0%{transform:scale(.05) rotate(5deg);opacity:0;filter:blur(4px)}100%{transform:none;opacity:1;filter:none}}'
    + 'html body:not(#_) .cxc-win.cxc-in{animation:cxcIn .55s cubic-bezier(.2,.9,.25,1)}'
    + '@keyframes cxcIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.06);filter:blur(8px)}60%{opacity:1}100%{opacity:1;transform:translate(-50%,-50%) scale(1);filter:blur(0)}}'
    + 'html body:not(#_) .cxc-win.cxc-out{animation:cxcOut .3s cubic-bezier(.6,0,.8,.4) forwards}'
    + '@keyframes cxcOut{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.07);filter:blur(7px)}}'
    + '@media(max-width:760px){html body:not(#_) .cxc-win{left:8px!important;right:8px!important;top:8px!important;bottom:8px!important;width:auto!important;height:auto!important;transform:none!important}.cxc-body{grid-template-columns:1fr;grid-template-rows:auto 1fr}.cxc-left{flex-direction:row;align-items:center;overflow-x:auto;border-right:0;border-bottom:1px solid #ffffff10;padding:6px 8px;gap:6px}.cxc-left .cxc-label,.cxc-left>small,.cxc-left .cxc-sp{display:none}.cxc-railhead{display:flex;flex:none}.cxc-hist{flex-direction:row;flex:none;overflow:visible;max-width:none}.cxc-item{max-width:180px}.cxc-thread{padding:12px}.cxc-msg{max-width:96%}.cxc-comp{padding:6px 10px 10px}}'
    + '@media(prefers-reduced-motion:reduce){html body:not(#_) .cxc-win.cxc-in,html body:not(#_) .cxc-win.cxc-out{animation:none!important}body.cxc-suck #side,body.cxc-suck #main{transition:none!important}.cxc-cv,.cxc-vid{display:none}.cxc-msg{animation:none!important}}';
  document.head.appendChild(cstyle);
  var cov = el('div', { 'class': 'cxc-ov' }), cwin = el('div', { 'class': 'cxc-win', role: 'dialog', 'aria-label': 'Code' });
  var cbar = el('div', { 'class': 'cxc-bar' });
  cbar.innerHTML = '<div class="cxc-dots"><i></i><i></i><i></i></div><div class="cxc-tt"><b>Code</b><span>Zyra Código · chat de código</span></div><div class="cxc-sp"></div>';
  var cbarNew = el('button', { type: 'button' }, 'Nueva'), cclose = el('button', { type: 'button' }, 'Cerrar');
  cbar.appendChild(cbarNew); cbar.appendChild(cclose);
  var cbody = el('div', { 'class': 'cxc-body' }), cleft = el('div', { 'class': 'cxc-left' }), cright = el('div', { 'class': 'cxc-right' });
  var shead = el('div', { 'class': 'cxc-railhead' }), snew = el('button', { type: 'button', 'class': 'cxc-new' }, '+ Nueva');
  shead.appendChild(el('div', { 'class': 'cxc-label' }, 'Sesiones')); shead.appendChild(snew);
  var shist = el('div', { 'class': 'cxc-hist' });
  var ccount = el('small', { 'class': 'cxc-num' }, '');
  cleft.appendChild(shead); cleft.appendChild(shist); cleft.appendChild(el('div', { 'class': 'cxc-sp' }));
  cleft.appendChild(ccount); cleft.appendChild(el('small', {}, 'Zyra Código guarda cada sesión. Adjunte archivos y baje el proyecto en .zip.'));
  var thread = el('div', { 'class': 'cxc-thread' });
  var comp = el('div', { 'class': 'cxc-comp' }), cwrap = el('div', { 'class': 'cxc-cwrap' });
  var chips = el('div', { 'class': 'cxc-chips' });
  [['Juego', 'Un juego completo de la serpiente en un solo HTML, con teclado, puntaje y reinicio'],
   ['Página', 'Una página de aterrizaje moderna para una cafetería, en un solo HTML'],
   ['Script', 'Un script de Python que ordena una lista de archivos por fecha'],
   ['Componente', 'Un botón animado con CSS y JavaScript, sin dependencias']].forEach(function (a) {
    var b = el('button', { type: 'button' }, a[0]); b.onclick = function () { cq.value = a[1]; altoCaja(); cq.focus(); }; chips.appendChild(b); });
  var cnames = el('div', { 'class': 'cxc-files' });
  var cfile = el('input', { type: 'file', multiple: '', style: 'display:none', accept: '.html,.htm,.css,.js,.mjs,.json,.py,.md,.txt,.svg,.ts,.jsx,.tsx,.vue,.php,.rb,.java,.cs,.c,.h,.cpp,.go,.rs,.sh,.sql,.xml,.yml,.yaml,.toml' });
  var cbox = el('div', { 'class': 'cxc-cbox' });
  var cadd = el('button', { type: 'button', 'class': 'cxc-att', title: 'Adjuntar archivos', 'aria-label': 'Adjuntar archivos' });
  cadd.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.05 12.25 20.2a6 6 0 0 1-8.49-8.49l9.2-9.19a4 4 0 0 1 5.65 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
  var cq = el('textarea', { id: 'cxx-q', rows: '1', maxlength: '2000', placeholder: 'Pida código. Ej: un juego de la serpiente en un solo HTML' });
  var csend = el('button', { type: 'button', 'class': 'cxc-send', title: 'Enviar', 'aria-label': 'Enviar' });
  csend.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  cbox.appendChild(cadd); cbox.appendChild(cq); cbox.appendChild(csend); cbox.appendChild(cfile);
  var cfoot = el('div', { 'class': 'cxc-cline' }), cm = el('small', {}, ''), chint = el('small', {}, 'Enter envía · Shift+Enter salta de línea');
  cfoot.appendChild(cm); cfoot.appendChild(chint);
  cwrap.appendChild(chips); cwrap.appendChild(cnames); cwrap.appendChild(cbox); cwrap.appendChild(cfoot);
  comp.appendChild(cwrap);
  cright.appendChild(thread); cright.appendChild(comp);
  var CODE_MAX = 20, LS_SESS = 'calex-code-sess', LS_ACTIVE = 'calex-code-active';
  var sessionId = null, sessionN = 0, busy = false, proyecto = [], adjuntos = [], hilo = [], absorbida = false;
  function avisoC(t) { cm.textContent = t; }
  function horaC(ts) { if (!ts) return ''; try { return new Date(+ts).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function haceCuanto(ts) { var d = Date.now() - (+ts || 0); if (d < 6e4) return 'ahora'; if (d < 36e5) return 'hace ' + Math.round(d / 6e4) + ' min'; if (d < 864e5) return 'hace ' + Math.round(d / 36e5) + ' h'; return 'hace ' + Math.round(d / 864e5) + ' d'; }
  function tituloSesion(q) { return String(q || '').replace(/\s+/g, ' ').trim().slice(0, 44) || 'Sesión'; }
  function activa(id) { try { if (id) localStorage.setItem(LS_ACTIVE, id); else localStorage.removeItem(LS_ACTIVE); } catch (e) {} }
  function sesiones() { try { var v = JSON.parse(localStorage.getItem(LS_SESS) || '[]'); return Array.isArray(v) ? v.filter(function (s) { return s && s.id; }) : []; } catch (e) { return []; } }
  function guardarSesiones(v) { try { localStorage.setItem(LS_SESS, JSON.stringify(v.slice(0, 30))); } catch (e) {} }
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
  function pascalDe(lang, i) {
    var e = (lang || '').toLowerCase();
    e = /^(js|javascript|node)$/.test(e) ? 'js' : /^(py|python)$/.test(e) ? 'py' : /^(html?|xml)$/.test(e) ? 'html' : (e || 'txt');
    return (i === 0 && /^(html|svg)$/.test(e) ? 'index' : 'archivo-' + (i + 1)) + '.' + e;
  }
  function nombreDe(n, lang, i) {
    n = String(n || '').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').slice(0, 80);
    return n || pascalDe(lang, i);
  }
  function corteC(u) {
    var s = String(u || '');
    ['\n\nARCHIVOS DEL PROYECTO', '\n\nARCHIVOS EDITADOS', '\n\nCÓDIGO ACTUAL'].forEach(function (c) { var i = s.indexOf(c); if (i >= 0) s = s.slice(0, i); });
    return s;
  }
  function analizar(t) {
    var s = String(t || '').replace(/\r\n/g, '\n'), files = [], rest = '', last = 0, m;
    var re = /(?:^|\n)#{2,4}\s*archivo:\s*([^\n\r]+)\r?\n```([\w+#.-]*)[^\n]*\r?\n([\s\S]*?)(?:\r?\n```|$)/g;
    while ((m = re.exec(s))) {
      rest += s.slice(last, m.index);
      files.push({ name: nombreDe(m[1], m[2], files.length), lang: m[2], code: m[3].replace(/\s+$/, '') });
      last = m.index + m[0].length;
    }
    rest += s.slice(last);
    if (!files.length) {
      var f = /```([\w+#.-]*)[^\n]*\n([\s\S]*?)(?:```|$)/.exec(s);
      if (f) { files.push({ name: nombreDe('', f[1], 0), lang: f[1], code: f[2].trim() }); rest = s.slice(0, f.index) + s.slice(f.index + f[0].length); }
    }
    return { texto: rest.replace(/\n{3,}/g, '\n\n').trim(), files: files.filter(function (f) { return f.code.trim(); }) };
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
  function bajarBlob(nombre, blob) { var a = el('a', { download: nombre }); a.href = URL.createObjectURL(blob); document.body.appendChild(a); a.click(); a.remove(); }
  function bajarUno(f) { bajarBlob(f.name, new Blob([f.code], { type: 'text/plain;charset=utf-8' })); }
  function descargarProyecto(files) {
    if (!files || !files.length) { avisoC('Todavía no hay archivos.'); return; }
    if (files.length === 1) { bajarUno(files[0]); return; }
    var usados = [], basura = /[\\/:*?"<>|]/;
    var lista = files.map(function (p, i) {
      var n = p.name && !basura.test(p.name) ? p.name : pascalDe(p.lang, i);
      var base = n, k = 2;
      while (usados.indexOf(n) >= 0) n = base.replace(/(\.[^.]*)?$/, function (e) { return '-' + (k++) + (e || ''); });
      usados.push(n);
      return { name: n, data: p.code };
    });
    bajarBlob('proyecto.zip', zipBlob(lista));
    avisoC('Proyecto en .zip con ' + lista.length + ' archivos.');
  }
  function vistaDe(f, todos) {
    var h = f.code;
    if (!/html?/i.test(extDe(f.name))) return h;
    todos.forEach(function (p) {
      if (p === f || !p.code) return;
      var n = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (/css$/i.test(p.name)) h = h.replace(new RegExp('<link[^>]+href=["\']?' + n + '["\']?[^>]*>', 'ig'), function () { return '<style>\n' + p.code + '\n</style>'; });
      if (/m?js$/i.test(p.name)) h = h.replace(new RegExp('<script[^>]+src=["\']?' + n + '["\']?[^>]*>\\s*</script>', 'ig'), function () { return '<script>\n' + p.code.replace(/<\/script/gi, '<\\/script') + '\n</script>'; });
    });
    return h;
  }
  function tarjeta(f, todos) {
    var card = el('div', { 'class': 'cxc-card' }), head = el('div', { 'class': 'cxc-chead' });
    head.appendChild(el('b', { 'class': 'cxc-cname' }, f.name));
    head.appendChild(el('span', { 'class': 'cxc-clines' }, f.code.split('\n').length + ' l.'));
    head.appendChild(el('span', { 'class': 'cxc-badge' }, (f.lang || extDe(f.name) || 'txt').toUpperCase()));
    var acts = el('div', { 'class': 'cxc-cacts' }), prev = null;
    if (/^(html?|svg)$/i.test(f.lang || extDe(f.name))) {
      var vb = el('button', { type: 'button', 'class': 'cxc-mini' }, 'Vista');
      vb.onclick = function () {
        if (prev) { prev.remove(); prev = null; vb.classList.remove('on'); return; }
        prev = el('iframe', { 'class': 'cxc-prev', sandbox: 'allow-scripts', title: 'Vista de ' + f.name });
        prev.srcdoc = /svg/i.test(f.lang || extDe(f.name)) ? f.code : vistaDe(f, todos);
        card.appendChild(prev); vb.classList.add('on');
      };
      acts.appendChild(vb);
    }
    var cp = el('button', { type: 'button', 'class': 'cxc-mini' }, 'Copiar');
    cp.onclick = function () { navigator.clipboard.writeText(f.code).then(function () { avisoC('Copiado «' + f.name + '».'); }).catch(function () { avisoC('No pude copiar.'); }); };
    var dl = el('button', { type: 'button', 'class': 'cxc-mini' }, 'Bajar');
    dl.onclick = function () { bajarUno(f); };
    var ed = el('button', { type: 'button', 'class': 'cxc-mini' }, 'Editar');
    var pre = el('pre', { 'class': 'cxc-code' }); pre.textContent = f.code;
    var ta = el('textarea', { 'class': 'cxc-edit', spellcheck: 'false' });
    ta.oninput = function () { f.code = ta.value; f._dir = true; pre.textContent = ta.value; };
    ed.onclick = function () {
      var abierto = ta.style.display === 'block';
      if (abierto) { ta.style.display = 'none'; pre.style.display = ''; ed.textContent = 'Editar'; return; }
      ta.style.display = 'block'; pre.style.display = 'none'; ed.textContent = 'Listo';
      ta.value = f.code; ta.style.height = 'auto'; ta.style.height = Math.min(340, ta.scrollHeight + 20) + 'px'; ta.focus();
    };
    acts.appendChild(cp); acts.appendChild(dl); acts.appendChild(ed);
    head.appendChild(acts);
    card.appendChild(head); card.appendChild(pre); card.appendChild(ta);
    return card;
  }
  function metaC(rol, ts, ms) {
    var m = el('div', { 'class': 'cxc-meta' });
    m.appendChild(el('span', {}, rol));
    var h = horaC(ts); if (h) m.appendChild(el('span', {}, h));
    if (ms) m.appendChild(el('span', {}, (ms / 1000).toFixed(ms < 9500 ? 1 : 0) + ' s'));
    return m;
  }
  function pintarMensaje(msg) {
    var m = el('div', { 'class': 'cxc-msg ' + (msg.role === 'user' ? 'cxc-u' : 'cxc-a') });
    m.appendChild(el('div', { 'class': 'cxc-av' }, msg.role === 'user' ? 'U' : 'Z'));
    var main = el('div', { 'class': 'cxc-main' });
    main.appendChild(metaC(msg.role === 'user' ? 'Usted' : 'Code', msg.ts, msg.ms));
    var b = el('div', { 'class': 'cxc-bub' });
    if (msg.error) { b.textContent = msg.error; b.style.borderColor = '#ff8a7a55'; b.style.color = '#ffb4ac'; }
    else {
      if (msg.texto) b.appendChild(el('div', { 'class': 'cxc-txt' }, msg.texto));
      if (msg.adj && msg.adj.length) {
        var ch = el('div', { 'class': 'cxc-files' });
        msg.adj.forEach(function (n) { ch.appendChild(el('span', { 'class': 'cxc-f' }, n)); });
        b.appendChild(ch);
      }
      if (msg.files && msg.files.length) msg.files.forEach(function (f) { b.appendChild(tarjeta(f, msg.files)); });
    }
    main.appendChild(b);
    if (msg.files && msg.files.length > 1) {
      var row = el('div', { 'class': 'cxc-acts' });
      var zb = el('button', { type: 'button', 'class': 'cxc-mini' }, 'Descargar .zip · ' + msg.files.length + ' archivos');
      zb.onclick = function () { descargarProyecto(msg.files); };
      row.appendChild(zb); main.appendChild(row);
    }
    m.appendChild(main);
    thread.appendChild(m);
    m._bub = b;
    return m;
  }
  function vacio() {
    thread.textContent = '';
    var e = el('div', { 'class': 'cxc-empty' });
    e.appendChild(el('b', {}, '¿Qué quiere programar?'));
    e.appendChild(el('small', {}, 'Escriba su pedido abajo. Adjunte archivos, pida cambios y baje el proyecto completo en .zip. Cada sesión queda guardada con su hora.'));
    thread.appendChild(e);
  }
  function scrollAbajo() { requestAnimationFrame(function () { thread.scrollTop = thread.scrollHeight; }); }
  function altoCaja() { cq.style.height = 'auto'; cq.style.height = Math.min(130, Math.max(24, cq.scrollHeight)) + 'px'; }
  function pendiente() {
    var msg = { role: 'assistant', texto: '', files: [], ts: Date.now() };
    var m = pintarMensaje(msg), b = m._bub;
    b.textContent = '';
    var d = el('span', { 'class': 'cxc-type' });
    d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i'));
    var t = el('span', { 'class': 'cxc-elapsed' }, 'Programando… 0 s');
    b.appendChild(d); b.appendChild(t);
    var ini = Date.now();
    var iv = setInterval(function () {
      var s = Math.floor((Date.now() - ini) / 1000);
      t.textContent = 'Programando… ' + (s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2));
    }, 1000);
    return { nodo: m, fin: function () { clearInterval(iv); } };
  }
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
        avisoC(adjuntos.length + ' archivo(s) listo(s) para el próximo pedido.');
        listo();
      }).catch(function () { avisoC('No pude leer «' + f.name + '».'); listo(); });
    });
  };
  function refrescar() {
    csend.disabled = cadd.disabled = busy;
    ccount.textContent = sessionId ? (absorbida ? 'Chat absorbido · ' + sessionN + ' pedido(s)' : 'Sesión: ' + sessionN + ' de ' + CODE_MAX + ' pedidos') : 'Sesión nueva';
    ccount.style.color = sessionId && !absorbida && sessionN >= CODE_MAX ? '#ff9d8a' : '';
    chips.style.display = hilo.length ? 'none' : '';
  }
  function nuevaSesion(silencio) {
    sessionId = null; sessionN = 0; adjuntos = []; proyecto = []; hilo = []; absorbida = false;
    thread.textContent = ''; vacio(); cq.value = ''; altoCaja(); cnames.textContent = '';
    activa(''); pintarSesiones(); refrescar();
    if (!silencio) avisoC('Sesión nueva. Describa qué quiere programar.');
    cq.focus();
  }
  function abrirSesion(id, absorber) {
    if (busy) return;
    avisoC(absorber ? 'Absorbiendo su chat…' : 'Abriendo la sesión…');
    fetch('/chats/' + encodeURIComponent(id), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('no está')); })
      .then(function (j) {
        var ms = (j.messages || []).filter(function (m) {
          return m && m.content && (m.role === 'user' || m.role === 'assistant') && !(m.role === 'user' && String(m.content).startsWith('⟦resultado⟧'));
        });
        hilo = []; thread.textContent = ''; var ult = null, cont = 0, primera = '';
        ms.forEach(function (x) {
          if (x.role === 'user') { cont++; if (!primera) primera = x.content; var mu = { role: 'user', texto: corteC(x.content), ts: x.ts, adj: [] }; hilo.push(mu); }
          else { var a = analizar(x.content); ult = { role: 'assistant', texto: a.texto, files: a.files, ts: x.ts }; hilo.push(ult); }
        });
        absorbida = !!absorber;
        sessionId = id; sessionN = cont; proyecto = ult && ult.files ? ult.files : [];
        if (!hilo.length) vacio(); else hilo.forEach(pintarMensaje);
        if (hilo.length && !sesiones().some(function (s) { return s.id === id; })) tocarSesion(id, j.title || tituloSesion(primera));
        activa(id); pintarSesiones(); refrescar(); scrollAbajo();
        if (absorbida && hilo.length) avisoC('Su chat quedó entero acá adentro: ' + cont + ' pedido(s). Siga escribiendo y continúo esa misma conversación.');
        else if (sessionN >= CODE_MAX) avisoC('Esta sesión llegó al límite de ' + CODE_MAX + ' pedidos. Empiece «Nueva» para seguir programando.');
        else avisoC(sessionN + ' pedido(s) en esta sesión. Escriba el siguiente y sigo sobre los mismos archivos.');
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
    if (sessionId && !absorbida && sessionN >= CODE_MAX) { avisoC('Esta sesión llegó al límite de ' + CODE_MAX + ' pedidos. Empiece «Nueva» para seguir.'); return; }
    busy = true; refrescar();
    cq.value = ''; altoCaja();
    if (!hilo.length) thread.textContent = '';
    var adjN = adjuntos.map(function (a) { return a.name; });
    var mu = { role: 'user', texto: q, ts: Date.now(), adj: adjN };
    hilo.push(mu); pintarMensaje(mu); scrollAbajo();
    var pen = pendiente(); scrollAbajo();
    avisoC(sessionId ? 'Continuando la sesión…' : 'Programando…');
    var editados = proyecto.filter(function (f) { return f._dir; });
    var pedido = q;
    if (editados.length) pedido += '\n\nARCHIVOS EDITADOS POR EL USUARIO (base actual; devuelva la versión completa):\n' + editados.map(function (f) { return '### archivo: ' + f.name + '\n```' + (f.lang || extDe(f.name)) + '\n' + f.code + '\n```'; }).join('\n\n');
    if (adjuntos.length) pedido += '\n\nARCHIVOS DEL PROYECTO (texto completo, úselos como base):\n' + adjuntos.map(function (a) { return '### archivo: ' + a.name + '\n```' + extDe(a.name) + '\n' + a.text + '\n```'; }).join('\n\n') + '\n\nDevuelva TODOS los archivos del proyecto. Para cada uno escriba una línea "### archivo: nombre.ext" y debajo su bloque de código con el contenido final completo; no resuma ni omita archivos.';
    var ini = Date.now();
    var cuerpo = { message: pedido, code: true, mode: 'coder', effort: 'balanced' };
    if (sessionId) cuerpo.chatId = sessionId;
    fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) { var m2 = ''; try { m2 = JSON.parse(t).error; } catch (e) {} throw new Error(m2 || 'error ' + r.status); } return t; }); })
      .then(function (t) {
        var fid = null, out = '', err = '';
        t.split('\n').forEach(function (l) { if (l.indexOf('data:')) return; try { var e = JSON.parse(l.slice(5)); if (e.type === 'chat') fid = e.id; else if (e.type === 'token') out += e.text || ''; else if (e.type === 'error') err = e.text || e.error; } catch (x) {} });
        if (err || !out.trim()) throw new Error(err || 'sin respuesta');
        if (!sessionId && fid) { sessionId = fid; sessionN = 0; activa(fid); }
        var a = analizar(out), ms = Date.now() - ini;
        var ma = { role: 'assistant', texto: a.texto, files: a.files, ts: Date.now(), ms: ms };
        pen.fin(); pen.nodo.remove();
        hilo.push(ma); pintarMensaje(ma);
        if (a.files.length) { proyecto = a.files; sessionN += 1; adjuntos = []; pintarAdjuntos(); }
        if (sessionId) tocarSesion(sessionId, tituloSesion(q));
        pintarSesiones(); refrescar(); scrollAbajo();
        if (!absorbida && sessionN >= CODE_MAX) avisoC('Llegó al límite de esta sesión (' + CODE_MAX + ' pedidos). Empiece una nueva para seguir programando.');
        else if (a.files.length > 1) avisoC('Listo: ' + a.files.length + ' archivos. Baje el proyecto en .zip; pida cambios y sigo sobre los mismos.');
        else if (a.files.length === 1) avisoC('Listo. Copie, edite o abra la vista; pida cambios y sigo sobre el mismo archivo.');
        else avisoC('Respondió sin archivos. Pida «devuélveme los archivos completos».');
      })
      .catch(function (e) {
        pen.fin(); pen.nodo.remove();
        var me = { role: 'assistant', texto: '', files: [], ts: Date.now(), error: 'No se pudo generar (' + e.message + ').' };
        hilo.push(me); pintarMensaje(me); scrollAbajo();
      })
      .then(function () { busy = false; refrescar(); });
  }
  csend.onclick = generarCodigo;
  snew.onclick = cbarNew.onclick = function () { if (!busy) nuevaSesion(); };
  cq.oninput = altoCaja;
  cq.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generarCodigo(); } };
  var reduced = false; try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var cbtn = null, timers = [];
  var bh = el('div', { 'class': 'cxc-bh', 'aria-hidden': 'true' }), bcv = el('canvas', { 'class': 'cxc-cv' });
  bh.appendChild(bcv); document.body.appendChild(bh);
  var bvid = null;
  if (!reduced) {
    bvid = el('video', { 'class': 'cxc-vid', playsinline: '', preload: 'auto', 'aria-hidden': 'true' });
    bvid.muted = true;
    bh.appendChild(bvid);
    timers.push(setTimeout(function () { if (bvid && !bvid.src) bvid.src = 'calex-agujero.mp4'; }, 1500));
  }
  var bctx = bcv.getContext ? bcv.getContext('2d') : null, bimg = null, bW = 0, bH = 0, bran = false, bcx = 0, bcy = 0, bmaxR = 1;
  var bvecinos = [], bestrellas = [];
  if (!bctx) reduced = true;
  var actx = null, sonido = null;
  function cortarSonido() {
    if (!sonido) return;
    var s = sonido; sonido = null;
    try {
      var t = actx.currentTime;
      s.master.gain.cancelScheduledValues(t);
      s.master.gain.setValueAtTime(Math.max(0.0001, s.master.gain.value), t);
      s.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      setTimeout(function () { s.fuentes.forEach(function (x) { try { x.stop(); } catch (e) {} }); }, 130);
    } catch (e) {}
  }
  function sonidoAbsorber(dur) {
    if (reduced) return;
    cortarSonido();
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      var t0 = actx.currentTime + 0.02, fin = t0 + dur;
      var master = actx.createGain(), fuentes = [];
      master.gain.setValueAtTime(0.0001, t0);
      master.gain.exponentialRampToValueAtTime(0.4, t0 + dur * 0.55);
      master.gain.exponentialRampToValueAtTime(0.0001, fin);
      master.connect(actx.destination);
      var o = actx.createOscillator(), of = actx.createBiquadFilter(), og = actx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(52, t0);
      o.frequency.exponentialRampToValueAtTime(28, fin);
      of.type = 'lowpass'; of.Q.value = 6;
      of.frequency.setValueAtTime(420, t0);
      of.frequency.exponentialRampToValueAtTime(130, fin);
      og.gain.setValueAtTime(0.35, t0);
      og.gain.linearRampToValueAtTime(0.8, t0 + dur * 0.6);
      og.gain.linearRampToValueAtTime(0.0001, fin);
      o.connect(of); of.connect(og); og.connect(master);
      fuentes.push(o);
      var len = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, len, actx.sampleRate), ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 0.5);
      var n = actx.createBufferSource(), bp = actx.createBiquadFilter(), ng = actx.createGain();
      n.buffer = buf;
      bp.type = 'bandpass'; bp.Q.value = 2.5;
      bp.frequency.setValueAtTime(220, t0);
      bp.frequency.exponentialRampToValueAtTime(2600, fin - 0.15);
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.5, t0 + dur * 0.75);
      ng.gain.exponentialRampToValueAtTime(0.0001, fin);
      n.connect(bp); bp.connect(ng); ng.connect(master);
      fuentes.push(n);
      var th = actx.createOscillator(), tg = actx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(110, fin - 0.28);
      th.frequency.exponentialRampToValueAtTime(32, fin);
      tg.gain.setValueAtTime(0.0001, fin - 0.3);
      tg.gain.exponentialRampToValueAtTime(0.9, fin - 0.12);
      tg.gain.exponentialRampToValueAtTime(0.0001, fin);
      th.connect(tg); tg.connect(master);
      fuentes.push(th);
      o.start(t0); n.start(t0); th.start(fin - 0.3);
      o.stop(fin + 0.05); n.stop(fin + 0.02); th.stop(fin + 0.02);
      sonido = { master: master, fuentes: fuentes };
    } catch (e) {}
  }
  function medidaBH() {
    var s = Math.min(0.36, 430 / Math.max(1, innerWidth));
    bW = Math.max(240, Math.round(innerWidth * s)); bH = Math.max(180, Math.round(innerHeight * s));
    bcv.width = bW; bcv.height = bH; bimg = bctx.createImageData(bW, bH);
    bvecinos = []; bestrellas = [];
    for (var i = 0; i < 110; i++) bvecinos.push({ a: Math.random() * 6.283, d: Math.random(), v: Math.random(), w: Math.random() });
    for (var j = 0; j < 90; j++) bestrellas.push({ x: Math.random(), y: Math.random(), s: Math.random() < 0.25 ? 1 : 0.5 });
  }
  function prepararBH(x, y) {
    medidaBH();
    bcx = x / Math.max(1, innerWidth) * bW; bcy = y / Math.max(1, innerHeight) * bH;
    bmaxR = Math.max(Math.hypot(bcx, bcy), Math.hypot(bW - bcx, bcy), Math.hypot(bcx, bH - bcy), Math.hypot(bW - bcx, bH - bcy));
    document.documentElement.style.setProperty('--bx', Math.round(x) + 'px');
    document.documentElement.style.setProperty('--by', Math.round(y) + 'px');
  }
  function pintarBH(p, t) {
    if (!bimg) return;
    var d = bimg.data, W = bW, H = bH, cx = bcx, cy = bcy, i = 0, x, y, dx, dy, r;
    var R = 2 + (bmaxR * 1.04 - 2) * p, k2 = 1 / R, spin = t * 1.2;
    for (y = 0; y < H; y++) {
      dy = y - cy;
      for (x = 0; x < W; x++, i += 4) {
        dx = x - cx; r = Math.sqrt(dx * dx + dy * dy);
        if (r < R) { d[i] = 2; d[i + 1] = 2; d[i + 2] = 4; d[i + 3] = 255; continue; }
        var rn = r * k2, ddy = dy / 0.30, rd = Math.sqrt(dx * dx + ddy * ddy) * k2;
        var ang = Math.atan2(ddy, dx);
        var turb = 0.62 + 0.38 * Math.sin(ang * 7 - rd * 9 + spin * 4 + Math.sin(ang * 3 + spin * 1.6) * 1.4);
        var dop = 0.42 + 0.9 * Math.max(0, -Math.cos(ang));
        var band = Math.exp(-(rd - 1.55) * (rd - 1.55) / 0.10) * turb * dop;
        var outer = Math.exp(-(rd - 2.3) * (rd - 2.3) / 0.28) * 0.32 * turb;
        var ring = Math.exp(-(rn - 1.045) * (rn - 1.045) / 0.0012) * (0.85 + 0.35 * Math.sin(ang * 2 + spin * 3));
        var arco = Math.exp(-(rn - 1.33) * (rn - 1.33) / 0.006) * (dy < 0 ? 0.5 : 0.22) * (0.65 + 0.35 * Math.cos(ang * 2 + spin));
        var luz = band + outer + ring + arco, osc = Math.max(0, 1 - (rn - 1) * 1.1);
        osc = osc * osc;
        var a = luz * 1.15 + osc * 0.95; if (a > 1) a = 1;
        var rr = luz * 1.02 + ring * 0.25, gg = luz * 0.6 + ring * 0.12, bb = luz * 0.33 + ring * 0.55 + arco * 0.5;
        d[i] = rr > 1 ? 255 : rr * 255; d[i + 1] = gg > 1 ? 255 : gg * 255; d[i + 2] = bb > 1 ? 255 : bb * 255; d[i + 3] = a * 255 | 0;
      }
    }
    bctx.putImageData(bimg, 0, 0);
    bctx.globalCompositeOperation = 'lighter';
    var so = Math.max(0, 1 - p * 1.4);
    if (so > 0.01) {
      bctx.fillStyle = 'rgba(190,212,255,' + (0.5 * so).toFixed(3) + ')';
      for (var s = 0; s < bestrellas.length; s++) {
        var st = bestrellas[s], sx = st.x * W, sy = st.y * H;
        if (Math.hypot(sx - cx, sy - cy) < R * 1.1) continue;
        bctx.fillRect(sx, sy, st.s, st.s);
      }
    }
    for (var j = 0; j < bvecinos.length; j++) {
      var q = bvecinos[j], ph = (t * (0.55 + q.w * 0.7) + q.d) % 1, rf = 2.55 - ph * 1.5;
      if (rf < 1.06) continue;
      var ag = q.a + ph * 2.6 + t * 0.8, r1 = rf * R, r2 = (rf + 0.09 + q.w * 0.08) * R;
      var al = 0.55 * Math.sin(3.1416 * ph) * (0.35 + 0.65 * q.v);
      bctx.strokeStyle = 'rgba(255,' + Math.round(165 + 70 * q.v) + ',' + Math.round(80 + 90 * q.v) + ',' + al.toFixed(3) + ')';
      bctx.lineWidth = 0.6 + q.v * 1.2;
      bctx.beginPath();
      bctx.moveTo(cx + Math.cos(ag) * r1, cy + Math.sin(ag) * r1 * 0.30);
      bctx.lineTo(cx + Math.cos(ag + 0.22) * r2, cy + Math.sin(ag + 0.22) * r2 * 0.30);
      bctx.stroke();
    }
    bctx.globalCompositeOperation = 'source-over';
  }
  function pararBH() {
    bran = false;
    if (bvid) { try { bvid.pause(); } catch (e) {} }
    bh.classList.remove('go');
    timers.push(setTimeout(function () { bh.classList.remove('on'); bh.classList.remove('vid'); }, 190));
  }
  function abrirVideo() {
    if (!bvid || bvid.error || bvid.readyState < 2 || !isFinite(bvid.duration)) return false;
    bh.classList.add('on'); void bh.offsetWidth; bh.classList.add('go', 'vid');
    try {
      bvid.pause();
      bvid.currentTime = Math.max(0, bvid.duration * 0.05);
      bvid.playbackRate = Math.max(1, (bvid.duration * 0.95) / 3);
      var pr = bvid.play();
      if (pr && pr.catch) pr.catch(function () { bh.classList.remove('vid', 'go'); prepararBH(innerWidth / 2, innerHeight / 2); correrBH(1, 3000, null); });
    } catch (e) { bh.classList.remove('vid', 'go'); prepararBH(innerWidth / 2, innerHeight / 2); correrBH(1, 3000, null); return false; }
    return true;
  }
  function correrBH(dir, dur, p0) {
    if (reduced || !bctx) return;
    bran = false;
    requestAnimationFrame(function () {
      var t0 = performance.now();
      bran = true;
      bh.classList.add('on'); void bh.offsetWidth; bh.classList.add('go');
      function paso(now) {
        if (!bran) return;
        var k = Math.min(1, Math.max(0, (now - t0) / dur));
        var p = dir > 0 ? Math.pow(k, 0.62) : (p0 || 0.4) * (1 - Math.pow(k, 1.35));
        pintarBH(p, now / 1000);
        if (k < 1) requestAnimationFrame(paso); else if (dir < 0) pararBH();
      }
      requestAnimationFrame(paso);
    });
  }
  function liberarApp() {
    document.body.classList.remove('cxc-suck');
    if (reduced) return;
    document.body.classList.add('cxc-back');
    timers.push(setTimeout(function () { document.body.classList.remove('cxc-back'); }, 620));
  }
  function punto(e) { try { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } catch (x) { return { x: innerWidth / 2, y: innerHeight - 120 }; } }
  function chatNormal() {
    try { if (typeof chatId !== 'undefined' && chatId) return String(chatId); } catch (e) {}
    return '';
  }
  function autoSesion() {
    if (sessionId || busy) return;
    var nc = chatNormal();
    if (nc) { abrirSesion(nc, true); return; }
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
    document.documentElement.style.setProperty('--bx', '50vw');
    document.documentElement.style.setProperty('--by', '50vh');
    document.body.classList.add('cxc-suck');
    sonidoAbsorber(3);
    var video = abrirVideo();
    if (!video) { prepararBH(pt.x, pt.y); correrBH(1, 3000, null); }
    timers.push(setTimeout(function () {
      cov.classList.add('on');
      cwin.classList.add('on'); cwin.classList.remove('cxc-out'); cwin.classList.add('cxc-in');
      autoSesion();
      timers.push(setTimeout(function () { cwin.classList.remove('cxc-in'); cq.focus(); }, 560));
      scrollAbajo();
    }, video ? 2450 : 2400));
    timers.push(setTimeout(pararBH, 3000));
  }
  function cerrarCode() {
    if (!cwin.classList.contains('on')) return;
    if (reduced) { cwin.classList.remove('on'); cov.classList.remove('on'); liberarApp(); return; }
    cortarSonido();
    if (bvid) { try { bvid.pause(); } catch (e) {} }
    bh.classList.remove('vid');
    var r = cwin.getBoundingClientRect();
    document.documentElement.style.setProperty('--bx', Math.round(r.left + r.width / 2) + 'px');
    document.documentElement.style.setProperty('--by', Math.round(r.top + r.height / 2) + 'px');
    prepararBH(r.left + r.width / 2, r.top + r.height / 2);
    var p0 = Math.max(0.10, Math.min(0.5, ((Math.hypot(r.width, r.height) / 2) / Math.max(1, innerWidth) * bW) / bmaxR));
    correrBH(-1, 850, p0);
    cwin.classList.add('cxc-out');
    timers.push(setTimeout(function () {
      cwin.classList.remove('on'); cwin.classList.remove('cxc-out'); cov.classList.remove('on');
      liberarApp();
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
  cbody.appendChild(cleft); cbody.appendChild(cright);
  cwin.appendChild(cbar); cwin.appendChild(cbody); cov.appendChild(cwin); document.body.appendChild(cov);
  cbtn = boton('Code', 242, abrirCode);
  vacio(); pintarSesiones(); refrescar();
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
