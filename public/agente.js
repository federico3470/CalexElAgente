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
    + '.cxa-p button{border:1px solid #ffffff26;background:#ffffff12;color:#fff;border-radius:12px;padding:9px 13px;font:600 13px system-ui,sans-serif;cursor:pointer}.cxa-p button.p{background:#d97757;border-color:transparent}'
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
        if (r) { var caja = el('div', { 'class': 'cxa-r' }, cuando(r.cuando) + '\n' + r.texto); (r.fuentes || []).forEach(function (u) { if (!/^https?:\/\//.test(u)) return; var a = el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', style: 'display:block;color:#e0a28a' }, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)); caja.appendChild(a); }); c.appendChild(caja); }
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
  function abrirTareas() { pt.classList.add('on'); cargar(); }
  boton('Tareas', 154, abrirTareas);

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
    + 'html body:not(#_) .cxc-win{color-scheme:dark;position:fixed;left:12px;right:12px;top:12px;bottom:12px;z-index:71;display:none;flex-direction:column;width:auto;height:auto;background:#1c1b19!important;border:1px solid #ffffff17!important;border-radius:14px!important;box-shadow:0 24px 80px rgba(0,0,0,.55)!important;overflow:hidden;color:#ece7df!important;font:14px/1.55 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win.on{display:flex}'
    + '.cxc-bar{flex:none;display:flex;align-items:center;gap:12px;height:52px;padding:0 16px;background:#1c1b19;border-bottom:1px solid #ffffff12;user-select:none}'
    + '.cxc-tt{display:flex;flex-direction:column;line-height:1.2;min-width:0}.cxc-tt b{font:600 14px system-ui,sans-serif;color:#ece7df!important}.cxc-tt span{font:500 11px system-ui,sans-serif;color:#a19b92!important;letter-spacing:0!important;text-transform:none!important}'
    + '.cxc-sp{flex:1}'
    + 'html body:not(#_) .cxc-win button{color:#e6e1d9!important;background:#ffffff10!important;border:1px solid #ffffff26!important;border-radius:10px!important;padding:8px 14px!important;font:600 12.5px system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;transform:none!important;cursor:pointer}'
    + 'html body:not(#_) .cxc-win button:hover{background:#ffffff1c!important;border-color:#ffffff3d!important;color:#fff!important}html body:not(#_) .cxc-win button:focus-visible,html body:not(#_) .cxc-win textarea:focus-visible{outline:2px solid #d977578c!important;outline-offset:1px}'
    + 'html body:not(#_) .cxc-win button:disabled{opacity:.45!important;cursor:default}'
    + 'html body:not(#_) .cxc-win .cxc-mini{padding:3px 9px!important;font-size:11px!important;border-radius:7px!important;background:#ffffff0d!important;border-color:#ffffff1a!important;color:#c9c3ba!important}'
    + 'html body:not(#_) .cxc-win .cxc-mini:hover{color:#fff!important;background:#ffffff1c!important}'
    + 'html body:not(#_) .cxc-win .cxc-mini.on{background:#d977572e!important;border-color:#d9775766!important;color:#f0d3c4!important}'
    + 'html body:not(#_) .cxc-win input,html body:not(#_) .cxc-win textarea{background:#141311!important;color:#ece7df!important;border:1px solid #ffffff1c!important;border-radius:10px!important;padding:11px!important;font:14px/1.55 system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important}'
    + 'html body:not(#_) .cxc-win .cxc-cbox textarea{flex:1;min-width:0;width:auto;background:transparent!important;border:0!important;border-radius:0!important;padding:6px 4px!important;resize:none;max-height:130px;min-height:24px;outline:none!important}'
    + 'html body:not(#_) .cxc-win ::placeholder{font-family:system-ui,sans-serif!important;font-style:normal!important;color:#8a847b!important}'
    + 'html body:not(#_) .cxc-win small{color:#a19b92!important;font-size:11.5px!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxc-win .cxc-badge{font:600 9.5px ui-monospace,Consolas,monospace!important;color:#e0a28a!important;background:#d977571f!important;border:1px solid #d977573d!important;border-radius:5px;padding:1px 5px;letter-spacing:.06em!important;text-transform:uppercase!important}'
    + '.cxc-body{flex:1;display:grid;grid-template-columns:262px minmax(0,1fr);min-height:0}'
    + '.cxc-left{display:flex;flex-direction:column;gap:10px;padding:12px 10px;background:#201f1d;border-right:1px solid #ffffff10;min-height:0}'
    + '.cxc-railhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px}'
    + '.cxc-label{font:600 10.5px system-ui,sans-serif;color:#8f8981;letter-spacing:.1em;text-transform:uppercase}'
    + 'html body:not(#_) .cxc-win button.cxc-new{padding:4px 10px!important;font-size:11px!important;border-radius:8px!important}'
    + '.cxc-hist{display:flex;flex-direction:column;gap:3px;overflow:auto;flex:1;min-height:0;margin:0 -4px;padding:0 4px;scrollbar-width:thin}'
    + 'html body:not(#_) .cxc-win .cxc-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px!important;border-radius:8px!important;background:transparent!important;border:1px solid transparent!important;color:#c9c3ba!important;font:500 12px system-ui,sans-serif!important;white-space:nowrap}'
    + 'html body:not(#_) .cxc-win .cxc-item:hover{background:#ffffff0d!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-item.on{background:#ffffff10!important;border-color:#ffffff00!important;color:#fff!important;box-shadow:inset 2px 0 0 #d97757}'
    + '.cxc-item b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:500}'
    + '.cxc-item small{flex:none;font-size:10px!important;color:#8a847b!important}'
    + '.cxc-item .cxc-x{flex:none;width:18px;height:18px;display:grid;place-items:center;border-radius:5px;font-size:13px;line-height:1;color:#8a847b;cursor:pointer}'
    + '.cxc-item .cxc-x:hover{background:#ff5f5733;color:#f0a08a}'
    + '.cxc-num{color:#8f8981!important}'
    + '.cxc-right{display:flex;flex-direction:column;min-height:0;min-width:0;background:#1a1917}'
    + '.cxc-thread{flex:1;overflow:auto;padding:18px max(18px,calc((100% - 820px)/2)) 6px;display:flex;flex-direction:column;gap:16px;scrollbar-width:thin;background:#1a1917!important}'
    + '.cxc-empty{margin:auto;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:460px;color:#a19b92;padding:24px}'
    + '.cxc-empty .cxc-mark{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#d977571a;border:1px solid #d9775740;color:#e0a28a;margin-bottom:6px}'
    + '.cxc-empty b{color:#ece7df;font:600 26px/1.2 system-ui,sans-serif;letter-spacing:-.015em}'
    + '.cxc-empty small{font-size:13.5px;line-height:1.65;max-width:400px}'
    + '.cxc-msg{display:flex;gap:9px;max-width:90%;min-width:0;animation:cxcMsg .22s ease both}'
    + '.cxc-msg.cxc-u{align-self:flex-end;flex-direction:row-reverse}'
    + '.cxc-av{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 11px system-ui,sans-serif;color:#e8b49f;background:#d9775724;border:1px solid #d977573d;margin-top:14px}'
    + '.cxc-msg.cxc-a .cxc-av{background:#d97757;color:#fff;border-color:transparent}'
    + '.cxc-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:5px}'
    + '.cxc-meta{display:flex;align-items:center;gap:8px;font:500 10.5px system-ui,sans-serif;color:#8a847b;padding:0 2px}'
    + '.cxc-msg.cxc-u .cxc-meta{justify-content:flex-end}'
    + '.cxc-bub{background:#ffffff0b;border:1px solid #ffffff12;border-radius:12px;padding:9px 13px;color:#e6e1d9;font:13.5px/1.6 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}'
    + '.cxc-msg.cxc-u .cxc-bub{background:#28251f;border-color:#ffffff12;color:#ece7df;border-bottom-right-radius:4px}'
    + '.cxc-msg.cxc-a .cxc-bub{background:transparent;border:0;padding:0;color:#ece7df}'
    + '.cxc-txt{white-space:pre-wrap}'
    + '.cxc-files{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}'
    + 'html body:not(#_) .cxc-win .cxc-f{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:2px 8px!important;border-radius:999px!important;background:#ffffff0d!important;border:1px solid #ffffff1f!important;font:500 10.5px ui-monospace,Consolas,monospace!important;color:#c9c3ba!important}'
    + '.cxc-msg.cxc-u .cxc-f{background:#ffffff1f!important;border-color:#ffffff2e!important;color:#ece7df!important}'
    + '.cxc-f b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;font-weight:500}'
    + '.cxc-f i{font-style:normal;color:#8a847b;cursor:pointer;padding:0 2px}'
    + '.cxc-f i:hover{color:#f0a08a}'
    + '.cxc-card{border:1px solid #ffffff17;border-radius:11px;background:#131210;overflow:hidden;margin-top:7px;max-width:100%}'
    + '.cxc-chead{display:flex;align-items:center;gap:7px;padding:6px 8px 6px 11px;background:#ffffff08;border-bottom:1px solid #ffffff0f;flex-wrap:wrap}'
    + '.cxc-cname{flex:1;min-width:80px;overflow:hidden;text-overflow:ellipsis;font:600 12px ui-monospace,Consolas,monospace;color:#e6e1d9;white-space:nowrap}'
    + '.cxc-clines{font:500 10px ui-monospace,Consolas,monospace;color:#8a847b;white-space:nowrap}'
    + '.cxc-cacts{display:flex;gap:4px;flex-wrap:wrap}'
    + '.cxc-code{margin:0;max-height:230px;overflow:auto;padding:10px 12px;font:12px/1.55 ui-monospace,Consolas,monospace;color:#d6d0c7;white-space:pre;tab-size:2;scrollbar-width:thin}'
    + 'html body:not(#_) .cxc-win textarea.cxc-edit{display:none;width:100%!important;border:0!important;border-radius:0!important;padding:10px 12px!important;font:12px/1.55 ui-monospace,Consolas,monospace!important;resize:vertical;background:#121110!important;min-height:120px}'
    + '.cxc-prev{display:block;width:100%;height:300px;border:0;border-top:1px solid #ffffff0f;background:#fff}'
    + '.cxc-acts{display:flex;gap:6px;padding:1px 2px 0}'
    + '.cxc-type{display:inline-flex;gap:4px;align-items:center;padding:2px 0}'
    + '.cxc-type i{width:5px;height:5px;border-radius:50%;background:#e0a28a;animation:cxcTyping 1s ease-in-out infinite}'
    + '.cxc-type i:nth-child(2){animation-delay:.15s}.cxc-type i:nth-child(3){animation-delay:.3s}'
    + '.cxc-elapsed{margin-left:8px;font:500 11px system-ui,sans-serif;color:#8f8981}'
    + '@keyframes cxcTyping{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}'
    + '.cxc-comp{flex:none;padding:8px 16px 12px;border-top:1px solid #ffffff0d;background:#1a1917}'
    + '.cxc-cwrap{max-width:800px;margin:0 auto;display:flex;flex-direction:column;gap:8px}'
    + '.cxc-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}'
    + 'html body:not(#_) .cxc-win .cxc-chips button{padding:11px 12px!important;font-size:12.5px!important;font-weight:500!important;border-radius:10px!important;color:#c9c3ba!important;background:#201f1d!important;border:1px solid #ffffff12!important;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'html body:not(#_) .cxc-win .cxc-chips button:hover{background:#26241f!important;border-color:#ffffff22!important;color:#ece7df!important}'
    + '@media(max-width:760px){.cxc-chips{grid-template-columns:1fr 1fr}}'
    + '.cxc-cbox{display:flex;align-items:flex-end;gap:6px;background:#141311;border:1px solid #ffffff1f;border-radius:14px;padding:6px 7px;transition:border-color .15s ease}'
    + '.cxc-cbox:focus-within{border-color:#d9775766}'
    + 'html body:not(#_) .cxc-win .cxc-att{flex:none;width:34px;height:34px;padding:0!important;display:grid;place-items:center;border-radius:10px!important;background:transparent!important;border-color:transparent!important;color:#8f8981!important}'
    + 'html body:not(#_) .cxc-win .cxc-att:hover{background:#ffffff12!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-send{flex:none;width:34px;height:34px;padding:0!important;display:grid;place-items:center;border-radius:10px!important;background:#d97757!important;border:0!important;color:#fff!important}'
    + 'html body:not(#_) .cxc-win .cxc-send:hover{filter:brightness(1.12)}'
    + '.cxc-cline{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;min-height:14px}'
    + '.cxc-cline small{color:#8a847b!important;font-size:10.5px!important}'
    + '@keyframes cxcMsg{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + 'html body:not(#_) .cxc-win.on{animation:cxcIn .18s ease both}'
    + '@keyframes cxcIn{from{opacity:0}to{opacity:1}}'
    + 'html body:not(#_) .cxc-win.cxc-out{animation:cxcOut .12s ease forwards}'
    + '@keyframes cxcOut{to{opacity:0}}'
    + '@media(max-width:760px){html body:not(#_) .cxc-win{left:0!important;right:0!important;top:0!important;bottom:0!important;width:auto!important;height:auto!important;transform:none!important;border:0!important;border-radius:0!important}.cxc-bar{padding-top:env(safe-area-inset-top,0px);height:calc(52px + env(safe-area-inset-top,0px))}.cxc-headnew{display:none!important}.cxc-body{grid-template-columns:1fr;grid-template-rows:auto 1fr}.cxc-left{flex-direction:row;align-items:center;overflow-x:auto;border-right:0;border-bottom:1px solid #ffffff10;padding:6px 8px;gap:6px}.cxc-left .cxc-label,.cxc-left>small,.cxc-left .cxc-sp{display:none}.cxc-railhead{display:flex;flex:none}.cxc-hist{flex-direction:row;flex:none;overflow:visible;max-width:none}.cxc-item{max-width:180px}.cxc-thread{padding:12px}.cxc-msg{max-width:96%}.cxc-comp{padding:6px 10px calc(10px + env(safe-area-inset-bottom,0px))}}'
    + '@media(prefers-reduced-motion:reduce){.cxc-msg{animation:none!important}}';
  document.head.appendChild(cstyle);
  var cov = el('div', { 'class': 'cxc-ov' }), cwin = el('div', { 'class': 'cxc-win', role: 'dialog', 'aria-label': 'Code' });
  var cbar = el('div', { 'class': 'cxc-bar' });
  cbar.innerHTML = '<div class="cxc-tt"><b>Code</b><span>Zyra</span></div><div class="cxc-sp"></div>';
  var cbarNew = el('button', { type: 'button', 'class': 'cxc-headnew' }, 'Nueva'), cclose = el('button', { type: 'button' }, 'Cerrar');
  cbar.appendChild(cbarNew); cbar.appendChild(cclose);
  var cbody = el('div', { 'class': 'cxc-body' }), cleft = el('div', { 'class': 'cxc-left' }), cright = el('div', { 'class': 'cxc-right' });
  var shead = el('div', { 'class': 'cxc-railhead' }), snew = el('button', { type: 'button', 'class': 'cxc-new' }, '+ Nueva');
  shead.appendChild(el('div', { 'class': 'cxc-label' }, 'Sesiones')); shead.appendChild(snew);
  var shist = el('div', { 'class': 'cxc-hist' });
  var ccount = el('small', { 'class': 'cxc-num' }, '');
  cleft.appendChild(shead); cleft.appendChild(shist); cleft.appendChild(el('div', { 'class': 'cxc-sp' }));
  cleft.appendChild(ccount); cleft.appendChild(el('small', {}, 'Zyra guarda cada sesión. Adjunte archivos y baje el proyecto en .zip.'));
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
    if (msg.error) { b.textContent = msg.error; b.style.borderColor = '#ff8a7a55'; b.style.color = '#f0a08a'; }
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
    var mk = el('span', { 'class': 'cxc-mark', 'aria-hidden': 'true' });
    mk.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></svg>';
    e.appendChild(mk);
    e.appendChild(el('b', {}, '¿Qué quiere programar?'));
    e.appendChild(el('small', {}, 'Pida una página, un juego o un script. Code escribe los archivos, los muestra y sigue sus cambios; la sesión queda guardada con su hora.'));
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
  var cbtn = null;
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
    cov.classList.add('on');
    cwin.classList.add('on'); cwin.classList.remove('cxc-out');
    autoSesion();
    scrollAbajo();
    cq.focus();
  }
  function cerrarCode() {
    if (!cwin.classList.contains('on')) return;
    cwin.classList.add('cxc-out');
    setTimeout(function () {
      cwin.classList.remove('on'); cwin.classList.remove('cxc-out'); cov.classList.remove('on');
    }, 120);
  }
  cclose.onclick = cerrarCode;
  cov.onclick = function (e) { if (e.target === cov) cerrarCode(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cwin.classList.contains('on')) cerrarCode(); });
  cbody.appendChild(cleft); cbody.appendChild(cright);
  cwin.appendChild(cbar); cwin.appendChild(cbody); cov.appendChild(cwin); document.body.appendChild(cov);
  cbtn = boton('Code', 242, abrirCode); cbtn.classList.add('cxc-pill'); window.abrirCode = abrirCode; window.cerrarCode = cerrarCode;
  vacio(); pintarSesiones(); refrescar();

  /* ---------- Agent: PC en la nube con su propio navegador (se ve distinto de Code) ---------- */
  var nstyle = el('style');
  nstyle.textContent = '.cxn-ov{position:fixed;inset:0;z-index:70;display:none;background:rgba(3,6,10,.88)}.cxn-ov.on{display:block}'
    + 'html body:not(#_) .cxn-win{color-scheme:dark;position:fixed;left:12px;right:12px;top:12px;bottom:12px;z-index:71;display:none;flex-direction:column;background:#0d141d!important;border:1px solid #7fd4ff24!important;border-radius:14px!important;box-shadow:0 24px 80px rgba(0,0,0,.6)!important;overflow:hidden;color:#e6f0f8!important;font:14px/1.55 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important}'
    + 'html body:not(#_) .cxn-win.on{display:flex}'
    + '.cxn-bar{flex:none;display:flex;align-items:center;gap:10px;height:52px;padding:0 16px;background:#0b1119;border-bottom:1px solid #7fd4ff18;user-select:none}'
    + '.cxn-tt{display:flex;flex-direction:column;line-height:1.2}.cxn-tt b{font:600 14px system-ui,sans-serif;color:#fff!important}.cxn-tt span{font:500 11px system-ui,sans-serif;color:#8fb0c8!important;letter-spacing:0!important;text-transform:none!important}'
    + '.cxn-live{display:none;align-items:center;gap:6px;font:600 10px ui-monospace,Consolas,monospace;color:#7fe0a8;letter-spacing:.08em}.cxn-live.on{display:inline-flex}.cxn-live i{width:6px;height:6px;border-radius:50%;background:#5ce39a;animation:cxnPulse 1.2s ease-in-out infinite}'
    + '@keyframes cxnPulse{0%,100%{opacity:.35}50%{opacity:1}}'
    + '.cxn-sp{flex:1}'
    + 'html body:not(#_) .cxn-win button{color:#dbe9f5!important;background:#ffffff0e!important;border:1px solid #ffffff24!important;border-radius:10px!important;padding:8px 14px!important;font:600 12.5px system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;transform:none!important;cursor:pointer}'
    + 'html body:not(#_) .cxn-win button:hover{background:#ffffff1c!important;border-color:#7fd4ff55!important;color:#fff!important}'
    + 'html body:not(#_) .cxn-win button:focus-visible,html body:not(#_) .cxn-win input:focus-visible,html body:not(#_) .cxn-win textarea:focus-visible{outline:2px solid #5cc8ff99!important;outline-offset:1px}'
    + 'html body:not(#_) .cxn-win button:disabled{opacity:.45!important;cursor:default}'
    + 'html body:not(#_) .cxn-win input,html body:not(#_) .cxn-win textarea{background:#0a1119!important;color:#e6f0f8!important;border:1px solid #ffffff1f!important;border-radius:10px!important;padding:10px 11px!important;font:13.5px/1.5 system-ui,sans-serif!important;font-variant-caps:normal!important;letter-spacing:0!important}'
    + 'html body:not(#_) .cxn-win ::placeholder{color:#738fa6!important;font-style:normal!important;font-family:system-ui,sans-serif!important}'
    + 'html body:not(#_) .cxn-win small{color:#8fb0c8!important;font-size:11.5px!important;letter-spacing:0!important;text-transform:none!important;font-variant-caps:normal!important}'
    + '.cxn-body{flex:1;display:grid;grid-template-columns:250px minmax(0,1fr);min-height:0}'
    + '.cxn-side{display:flex;flex-direction:column;gap:8px;padding:12px 10px;background:#0a1018;border-right:1px solid #7fd4ff14;min-height:0}'
    + '.cxn-slabel{font:600 10.5px ui-monospace,Consolas,monospace;color:#7f9cb3;letter-spacing:.12em;text-transform:uppercase;padding:2px 4px}'
    + '.cxn-log{flex:1;overflow:auto;display:flex;flex-direction:column;gap:4px;scrollbar-width:thin;padding:0 2px}'
    + '.cxn-vacio{color:#6f8aa0;font-size:12px;padding:6px 4px}'
    + '.cxn-line{font:500 12px/1.45 system-ui,sans-serif;color:#b9cfe0;padding:6px 8px;border-left:2px solid #2c4357;background:#ffffff06;border-radius:0 8px 8px 0;overflow-wrap:anywhere}'
    + '.cxn-line.u{border-color:#5cc8ff;color:#e8f4ff;background:#5cc8ff14}.cxn-line.ask{border-color:#f0c36a;color:#ffe7b8;background:#f0c36a12}.cxn-line.pc{border-color:#b79bff;color:#e4dbff;background:#b79bff12}.cxn-line.ok{border-color:#5ce39a;color:#c9f5dc;background:#5ce39a0f}.cxn-line.w{border-color:#ff9d8a;color:#ffd4c9;background:#ff9d8a10}'
    + '.cxn-pcinfo{font:11.5px/1.5 system-ui,sans-serif;color:#7f9cb3;border-top:1px solid #ffffff0f;padding:10px 4px 2px}'
    + '.cxn-main{display:flex;flex-direction:column;min-width:0;min-height:0;background:#0d141d}'
    + '.cxn-screen{position:relative;flex:1;min-height:0;margin:12px 14px 0;border-radius:12px;overflow:hidden;background:#060a10;border:1px solid #7fd4ff22;box-shadow:inset 0 0 0 1px #0008}'
    + '.cxn-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;color:#a9c3d7;font:500 16px/1.4 system-ui,sans-serif}'
    + '.cxn-ph small{max-width:430px;line-height:1.55}'
    + '.cxn-shot{display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:top center;background:#060a10}'
    + '.cxn-url{display:none;position:absolute;left:8px;bottom:8px;right:8px;padding:4px 9px;border-radius:7px;background:#060a10cc;border:1px solid #ffffff1a;color:#9fd4f5;font:500 11px ui-monospace,Consolas,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.cxn-url.on{display:block}'
    + '.cxn-ask{display:none;margin:10px 14px 0;padding:11px 12px;border:1px solid #f0c36a66;background:#f0c36a12;border-radius:12px}'
    + '.cxn-ask.on{display:block}'
    + '.cxn-askq{color:#ffe7b8;font:600 13.5px/1.5 system-ui,sans-serif;white-space:pre-wrap;margin-bottom:8px}'
    + '.cxn-askrow{display:flex;gap:8px}.cxn-askrow input{flex:1;min-width:0}'
    + 'html body:not(#_) .cxn-win .cxn-oksend{background:#f0c36a!important;border-color:transparent!important;color:#20180a!important}'
    + '.cxn-res{display:none;margin:10px 14px 0;padding:11px 13px;border-radius:12px;background:#12202e;border:1px solid #5cc8ff33;color:#eaf5ff;font:13.5px/1.6 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;max-height:150px;overflow:auto}'
    + '.cxn-res.on{display:block}.cxn-res.err{border-color:#ff9d8a55;background:#2a1714;color:#ffd9d0}'
    + '.cxn-comp{flex:none;padding:10px 14px 12px;display:flex;flex-direction:column;gap:8px}'
    + '.cxn-chips{display:flex;gap:8px;flex-wrap:wrap}'
    + 'html body:not(#_) .cxn-win .cxn-chips button{padding:6px 11px!important;font-size:12px!important;font-weight:500!important;border-radius:999px!important;color:#a9c3d7!important;background:#ffffff0a!important;border:1px solid #ffffff16!important}'
    + 'html body:not(#_) .cxn-win .cxn-chips button:hover{color:#fff!important;border-color:#7fd4ff44!important}'
    + '.cxn-cbox{display:flex;align-items:flex-end;gap:6px;background:#0a1119;border:1px solid #ffffff1f;border-radius:14px;padding:6px 7px}'
    + '.cxn-cbox:focus-within{border-color:#5cc8ff77}'
    + 'html body:not(#_) .cxn-win .cxn-q{flex:1;min-width:0;width:auto;background:transparent!important;border:0!important;padding:6px 4px!important;resize:none;max-height:120px;min-height:24px;outline:none!important;font-size:14px!important}'
    + 'html body:not(#_) .cxn-win .cxn-send{flex:none;width:34px;height:34px;padding:0!important;display:grid;place-items:center;border-radius:10px!important;background:#5cc8ff!important;border:0!important;color:#06131e!important}'
    + 'html body:not(#_) .cxn-win .cxn-send:hover{filter:brightness(1.1)}'
    + '.cxn-cfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;min-height:14px}'
    + '.cxn-foot{display:inline-flex;align-items:center;gap:7px}.cxn-foot i{width:6px;height:6px;border-radius:50%;background:#5ce39a;display:inline-block}.cxn-foot.busy i{background:#f0c36a;animation:cxnPulse 1s ease-in-out infinite}'
    + '@media(max-width:760px){.cxn-body{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr)}.cxn-side{display:none}.cxn-screen{margin:8px 8px 0}.cxn-comp{padding:8px 8px calc(10px + env(safe-area-inset-bottom,0px))}.cxn-ask,.cxn-res{margin-left:8px;margin-right:8px}.cxn-bar{padding-top:env(safe-area-inset-top,0px);height:calc(52px + env(safe-area-inset-top,0px))}html body:not(#_) .cxn-win{left:0!important;right:0!important;top:0!important;bottom:0!important;border:0!important;border-radius:0!important}}'
    + 'html body:not(#_) .cxn-win.on{animation:cxnIn .18s ease both}@keyframes cxnIn{from{opacity:0}to{opacity:1}}'
    + 'html body:not(#_) .cxn-win.cxn-out{animation:cxnOut .12s ease forwards}@keyframes cxnOut{to{opacity:0}}';
  document.head.appendChild(nstyle);
  var nwin = el('section', { 'class': 'cxn-win', 'aria-label': 'Navegación web' });
  var nbar = el('div', { 'class': 'cxn-bar' });
  var nlive = el('span', { 'class':'cxn-live' }, 'En curso');
  var nnew = el('button', {type:'button'}, 'Detener'), nclose = el('button', {type:'button'}, 'Minimizar');
  var expand = el('button', {type:'button'}, 'Ampliar');
  nbar.append(nlive,el('div',{'class':'cxn-sp'}),nnew,expand,nclose);
  var nbody = el('div', { 'class': 'cxn-body' }), nside = el('aside', { 'class': 'cxn-side' }), nmain = el('section', { 'class': 'cxn-main' });
  nside.appendChild(el('div', { 'class': 'cxn-slabel' }, 'Actividad'));
  var nlog = el('div', { 'class': 'cxn-log' });
  nside.appendChild(nlog);
  nside.appendChild(el('div', { 'class': 'cxn-pcinfo' }, 'Si el agente necesita abrir una app en su PC (por ejemplo WhatsApp) o escribir un código, usted lo confirma en su computadora. Nunca se hace nada en su PC sin su permiso.'));
  var nscreen = el('div', { 'class': 'cxn-screen' });
  var nph = el('div', { 'class': 'cxn-ph' });
  var nshot = el('img', { 'class': 'cxn-shot', alt: 'Pantalla de la PC en la nube' });
  var nurl = el('div', { 'class': 'cxn-url' });
  nscreen.appendChild(nph); nscreen.appendChild(nshot); nscreen.appendChild(nurl);
  var nask = el('div', { 'class': 'cxn-ask' }), naskq = el('div', { 'class': 'cxn-askq' }), naskrow = el('div', { 'class': 'cxn-askrow' });
  var nans = el('input', { type: 'text', maxlength: '600', placeholder: 'Escriba su respuesta…', 'aria-label': 'Respuesta para el agente' }), noksend = el('button', { type: 'button', 'class': 'cxn-oksend' }, 'Responder');
  naskrow.appendChild(nans); naskrow.appendChild(noksend); nask.appendChild(naskq); nask.appendChild(naskrow);
  var nres = el('div', { 'class': 'cxn-res' });
  var ncomp = el('div', { 'class': 'cxn-comp' }), nchips = el('div', { 'class': 'cxn-chips' });
  [['Precio', 'Entrá a la tienda oficial de Apple y decime cuánto cuesta el iPhone más barato'],
   ['Clima', 'Mirá el pronóstico del tiempo para Buenos Aires hoy y decime si va a llover'],
   ['Noticia', 'Buscá la noticia más reciente sobre inteligencia artificial y resumila en dos líneas']].forEach(function (a) {
    var b = el('button', { type: 'button' }, a[0]); b.onclick = function () { nq.value = a[1]; nalto(); nq.focus(); }; nchips.appendChild(b); });
  var nbox = el('div', { 'class': 'cxn-cbox' });
  var nq = el('textarea', { 'class': 'cxn-q', rows: '1', maxlength: '1500', placeholder: 'Pida una tarea en la web. Ej: entrá a la tienda oficial y decime el precio…', 'aria-label': 'Tarea para el agente' });
  var nsend = el('button', { type: 'button', 'class': 'cxn-send', title: 'Enviar', 'aria-label': 'Enviar' });
  nsend.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  nbox.appendChild(nq); nbox.appendChild(nsend);
  var nfoot = el('div', { 'class': 'cxn-cfoot' }), nfootL = el('div', { 'class': 'cxn-foot' }), nmsg = el('small', {}, 'Navega por usted y le pregunta antes de hacer algo importante.'), nhint = el('small', {}, 'Enter envía · Shift+Enter salta de línea');
  nfootL.innerHTML = '<i></i>'; nfootL.appendChild(nmsg); nfoot.appendChild(nfootL); nfoot.appendChild(nhint);
  ncomp.appendChild(nchips); ncomp.appendChild(nbox); ncomp.appendChild(nfoot);
  nmain.appendChild(nscreen); nmain.appendChild(nask); nmain.appendChild(nres); nmain.appendChild(ncomp);
  nbody.appendChild(nside); nbody.appendChild(nmain); nwin.appendChild(nbar); nwin.appendChild(nbody);
  nstyle.textContent += 'html body:not(#_) #log .cxn-win{position:relative;inset:auto;display:flex;flex:none;z-index:auto;width:100%;max-width:850px;height:clamp(280px,50vh,520px);margin:12px auto;box-sizing:border-box;border-radius:16px;animation:none}#log .cxn-comp,#log .cxn-pcinfo{display:none!important}html body:not(#_) #log .cxn-win.folded{height:auto}#log .folded .cxn-body{display:none}html body:not(#_) #log .cxn-win.wide{position:fixed;inset:2vh 2vw;width:96vw;height:96vh;max-width:none;margin:0;z-index:100}#log .cxn-bar{flex-wrap:wrap}#log .cxn-bar button{font-size:12px}';
  nph.textContent = 'Esperando la primera captura…';
  var inlineReply;
  function displayTask(text) {
    var host = $('log');
    if(host.querySelector('.empty')) host.textContent='';
    var line = el('div',{'class':'m u'},text); line.dataset.raw=text;
    inlineReply=el('div',{'class':'m a','aria-live':'polite'});
    nwin.classList.remove('folded','wide'); nclose.textContent='Minimizar'; expand.textContent='Ampliar';
    host.append(line,nwin,inlineReply); host.scrollTop=host.scrollHeight;
  }

  var nbusy = false, nctl = null, naskId = null, nlibre = false, ncloseT = 0;
  var nctx = [], npregunta = '', nrespuesta = '';
  function ctxClave() { try { return 'calex-agent-ctx:' + ((typeof AUTH !== 'undefined' && AUTH && AUTH.user && AUTH.user.id) || ''); } catch (e) { return 'calex-agent-ctx'; } }
  function ctxLeer() { try { var g = JSON.parse(sessionStorage.getItem(ctxClave()) || '[]'); return Array.isArray(g) ? g.filter(function (x) { return x && typeof x.content === 'string' && x.content && (x.role === 'user' || x.role === 'assistant'); }).slice(-4) : []; } catch (e) { return []; } }
  function ctxGuardar() { try { sessionStorage.setItem(ctxClave(), JSON.stringify(nctx.slice(-4))); } catch (e) {} }
  // lo que se habló antes (chat o tareas anteriores del agente) para entender «eso», «ahí», «lo mismo»
  function contextoChat() {
    var arr = window.calexConversation ? [] : ctxLeer().slice(-4);
    try {
      var nodos = document.querySelectorAll('#log .m');
      Array.prototype.slice.call(nodos).slice(-6).forEach(function (n) {
        var t = String((n.dataset && n.dataset.raw) || n.innerText || '').replace(/\s+/g, ' ').trim();
        if (t) arr.push({ role: n.classList.contains('u') ? 'user' : 'assistant', content: t.slice(0, 600) });
      });
    } catch (e) {}
    return arr.slice(-8);
  }
  function nalto() { nq.style.height = 'auto'; nq.style.height = Math.min(120, nq.scrollHeight) + 'px'; }
  function nlinea(t, tipo) { nlog.appendChild(el('div', { 'class': 'cxn-line' + (tipo ? ' ' + tipo : '') }, t)); nlog.scrollTop = nlog.scrollHeight; }
  function npantalla(foto) { if (!foto) return; nshot.src = foto; nshot.style.display = 'block'; nph.style.display = 'none'; }
  function nurlTag(t) { if (!t) return; nurl.textContent = t; nurl.classList.add('on'); }
  function naskOcultar() { nask.classList.remove('on'); }
  function nresultado(t, tipo) { nres.textContent = t; nres.className = 'cxn-res on' + (tipo === 'err' ? ' err' : ''); }
  function nrefrescar() { nsend.disabled = nbusy; nq.disabled = nbusy; noksend.disabled = !naskId; nnew.hidden = !nbusy; nfootL.className = 'cxn-foot' + (nbusy ? ' busy' : ''); nlibre = false; }
  function nrecibir(e) {
    if (!e || !e.type) return;
    if (e.type === 'chat' && inlineReply && inlineReply.isConnected && window.calexConversation) window.calexConversation.saved(e.id);
    else if (e.type === 'history_error') nlinea('No se pudo guardar este resultado en el historial.', 'w');
    else if (e.type === 'step') {
      var t = String(e.texto || '');
      if (e.accion === 'abrir' && /^PC en la nube lista|^Abriendo/.test(t)) nurlTag(t.replace(/^PC en la nube lista · |^Abriendo /,''));
      nlinea((e.n ? 'Paso ' + e.n + ' · ' : '') + t, e.accion === 'pc' ? 'pc' : (e.accion === 'preguntar' ? 'ask' : ''));
    }
    else if (e.type === 'shot') npantalla(e.foto);
    else if (e.type === 'ask') { nwin.classList.remove('folded'); nclose.textContent='Minimizar'; naskId = e.id; noksend.disabled = false; naskq.textContent = String(e.texto || ''); nans.value = ''; nask.classList.add('on'); nlinea('Calex pregunta: ' + String(e.texto || ''), 'ask'); try { nans.focus(); } catch (x) {} }
    else if (e.type === 'ask_ok') { naskOcultar(); naskId = null; nlinea('Respuesta enviada: ' + String(e.texto || '').slice(0, 90), 'ok'); }
    else if (e.type === 'ask_timeout') { naskOcultar(); naskId = null; nlinea('No llegó su respuesta a tiempo.', 'w'); }
    else if (e.type === 'pc') {
      if (e.estado === 'sin-pc') nlinea('Su PC no está autorizada para recibir encargos. Abra «Calex en su PC» en Windows y toque «Autorizar esta computadora».', 'w');
      else nlinea('Pedido a su PC: ' + (e.app ? 'abrir ' + e.app : '') + (e.app && e.texto ? ' y ' : '') + (e.texto ? 'escribir «' + e.texto + '»' : '') + '. Confirme en la ventana de su PC.', 'pc');
    }
    else if (e.type === 'pc_estado') {
      if (e.estado === 'listo') nlinea('Su PC lo hizo' + (e.resultado ? ': ' + e.resultado : '') + '.', 'ok');
      else if (e.estado === 'rechazado') nlinea('Usted no lo permitió en su PC; no se hizo.', 'w');
      else nlinea('No se confirmó a tiempo en su PC; no se hizo.', 'w');
    }
    else if (e.type === 'token') { nrespuesta = String(e.text || ''); nresultado(nrespuesta, ''); }
    else if (e.type === 'error') nresultado(String(e.text || 'Hubo un problema.'), 'err');
    else if (e.type === 'done') nlive.classList.remove('on');
  }
  function nevento(bloque) { bloque.split('\n').forEach(function (l) { if (l.indexOf('data:') !== 0) return; var e; try { e = JSON.parse(l.slice(5)); } catch (x) { return; } nrecibir(e); }); }
  function nlimpiar() { nlog.textContent = ''; nlog.appendChild(el('div', { 'class': 'cxn-vacio' }, 'Sin pasos todavía.')); nshot.style.display = 'none'; nshot.removeAttribute('src'); nph.textContent='Esperando la primera captura…'; nph.style.display = 'flex'; nurl.classList.remove('on'); naskOcultar(); naskId = null; nres.className = 'cxn-res'; nres.textContent = ''; }
  function nenviar(textoForzado) {
    var texto = String(textoForzado || nq.value || '').trim(); if (!texto || nbusy) return;
    nbusy = true; nrefrescar(); if (!textoForzado) { nq.value = ''; nalto(); } nlimpiar(); nlog.textContent = '';
    npregunta = texto; nrespuesta = '';
    nlinea('Usted: ' + texto, 'u'); nlive.classList.add('on'); nresultado('', ''); nres.className = 'cxn-res';
    var ini = Date.now();
    nctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var owner = ctxClave(), previous = contextoChat(); displayTask(texto);
    fetch('/agente', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: texto, contexto: previous, integrated: !!window.calexConversation, chatId: window.calexConversation?.current() }), signal: nctl ? nctl.signal : undefined })
      .then(function (r) {
        if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || ('error ' + r.status)); });
        var rd = r.body.getReader(), dec = new TextDecoder(), buf = '';
        function paso() {
          return rd.read().then(function (x) {
            if (x.done) { if (buf.indexOf('data:') === 0) nevento(buf); return; }
            buf += dec.decode(x.value, { stream: true });
            var i; while ((i = buf.indexOf('\n\n')) >= 0) { nevento(buf.slice(0, i)); buf = buf.slice(i + 2); }
            if (!nlibre) { nlibre = true; nmsg.textContent = 'Trabajando en la PC en la nube…'; }
            return paso();
          });
        }
        return paso();
      })
      .catch(function (e) {
        if (e && e.name === 'AbortError') nlinea('Tarea detenida.', 'w');
        else nresultado('No se pudo iniciar el agente (' + ((e && e.message) || 'error') + ').', 'err');
      })
      .then(function () {
        if (!nshot.hasAttribute('src')) { nph.textContent='Sin captura disponible.'; if (!nwin.classList.contains('folded')) nclose.click(); }
        if (inlineReply) {
          inlineReply.textContent = nrespuesta || nres.textContent || 'La tarea se interrumpió sin un resultado confirmado.';
          inlineReply.dataset.raw = inlineReply.textContent;
          nres.classList.remove('on');
          if(inlineReply.isConnected) inlineReply.scrollIntoView({block:'nearest'});
        }
        if (!window.calexConversation && ctxClave() === owner && npregunta && nrespuesta.trim()) { nctx = ctxLeer().concat([{ role: 'user', content: npregunta.slice(0, 600) }, { role: 'assistant', content: nrespuesta.trim().slice(0, 800) }]).slice(-4); ctxGuardar(); }
        nbusy = false; nctl = null; naskOcultar(); naskId = null; nmsg.textContent = 'Navega por usted y le pregunta antes de hacer algo importante.'; nlive.classList.remove('on'); nrefrescar();
      });
  }
  function nresponder() {
    var t = nans.value.trim(); if (!t || !naskId) return;
    noksend.disabled = true;
    api('/agente/responder', 'POST', { id: naskId, texto: t }).then(function () { nans.value = ''; naskOcultar(); naskId = null; noksend.disabled = false; nans.focus(); })
      .catch(function (e) { noksend.disabled = false; nlinea('No se pudo enviar la respuesta: ' + e.message, 'w'); });
  }
  nnew.onclick = function(){ if(nctl) nctl.abort(); };
  nclose.onclick = function(){
    nwin.classList.remove('wide'); expand.textContent='Ampliar';
    nclose.textContent=nwin.classList.toggle('folded')?'Mostrar':'Minimizar';
  };
  expand.onclick = function(){
    nwin.classList.remove('folded'); nclose.textContent='Minimizar';
    expand.textContent=nwin.classList.toggle('wide')?'Reducir':'Ampliar';
  };
  document.addEventListener('keydown',function(e){if(e.key==='Escape' && nwin.classList.contains('wide')) expand.click();});
  noksend.onclick=nresponder;
  nans.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();nresponder();}};
  window.abrirTareas=abrirTareas;
  var RUTA = location.pathname.replace(/\/+$/, '') || '/';
  var EMBEBIDO = /[?&](assist|auto|tv)=/.test(location.search) || /CalexTV|CalexAuto/.test(navigator.userAgent) || document.body.classList.contains('tv') || document.body.classList.contains('assist');
  var NAV_RE = /(?:^|[\s,.;:])(?:abr[ií]|abre|abr[ií]me|entr[aá]|entra|entr[aá]me|naveg[aá]|navega|and[aá]\s+a|ve\s+a|ve\s+al)(?=\s|$)/iu;
  var DEST_RE = /(?:chrome|google|facebook|marketplace|mercado\s*libre|youtube|instagram|tiktok|whatsapp|amazon|wikipedia|twitter|x\.com|netflix|spotify|linkedin|github|gmail|p[aá]gina|sitio|web|navegador|https?:\/\/|www\.|[a-z0-9-]+\.(?:com|ar|net|org|gob|edu|io|app|tv)\b)/iu;
  window.calexNavigationBusy = function(){ return nbusy; };
  window.calexAgenteDirecto = function (texto) {
    var t = String(texto || '').trim();
    if (EMBEBIDO || !t || !(NAV_RE.test(t) || /(?:^|\s)(?:busc[aá]|busque|buscame|buscáme|visit[aá]|consult[aá])(?=\s)/iu.test(t)) || !DEST_RE.test(t)) return false;
    if(nbusy) { nwin.scrollIntoView({block:'nearest'}); return false; } nenviar(t); return true;
  };
  function tapaAbierta() { var ids = ['lg', 'ob', 'wb', 'ov', 'cnov']; for (var i = 0; i < ids.length; i++) { var n = $(ids[i]); if (n && n.classList.contains('on')) return true; } return false; }
  function listoParaAbrir() {
    if (EMBEBIDO || tapaAbierta()) return false;
    try {
      if (typeof AUTH === 'undefined' || !AUTH || !AUTH.user) return false;
      if (typeof nextMissing === 'function' && nextMissing()) return false;
      if (typeof P === 'undefined' || !P || !P.name) return false;
    } catch (e) { return false; }
    return true;
  }
  if (!EMBEBIDO && RUTA === '/tareas') {
    var autoHecho = false, autoT = setInterval(function () {
      if (autoHecho || !listoParaAbrir()) return;
      autoHecho = true; clearInterval(autoT);
      abrirTareas();
    }, 350);
  }
  nlimpiar();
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
