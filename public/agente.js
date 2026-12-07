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
  cstyle.textContent = '.cxc-ov{position:fixed;inset:0;z-index:70;display:none;background:rgba(6,7,12,.6)}.cxc-ov.on{display:block}'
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
    + '@media(max-width:760px){.cxc-win{left:8px!important;right:8px!important;top:8px!important;bottom:8px!important;width:auto!important;height:auto!important;transform:none!important}.cxc-body{grid-template-columns:1fr;overflow:auto}.cxc-right{min-height:340px}.cxc-left{border-right:0;border-bottom:1px solid #ffffff12}}'
    + '@media(max-width:520px){.cxc-tt span{display:none}}';
  document.head.appendChild(cstyle);
  var cov = el('div', { 'class': 'cxc-ov' }), cwin = el('div', { 'class': 'cxc-win', role: 'dialog', 'aria-label': 'Code' });
  var cbar = el('div', { 'class': 'cxc-bar' });
  cbar.innerHTML = '<div class="cxc-dots"><i></i><i></i><i></i></div><div class="cxc-tt"><b>Code</b><span>Zyra Código · ventana de trabajo</span></div><div class="cxc-sp"></div>';
  var cclose = el('button', { type: 'button' }, 'Cerrar');
  cbar.appendChild(cclose);
  var cbody = el('div', { 'class': 'cxc-body' }), cleft = el('div', { 'class': 'cxc-left' }), cright = el('div', { 'class': 'cxc-right' });
  var cq = el('textarea', { id: 'cxx-q', rows: '5', maxlength: '2000', placeholder: 'Qué quiere programar. Ej: un juego de la serpiente en un solo HTML' });
  var chips = el('div', { 'class': 'cxc-chips' });
  [['Juego', 'Un juego completo de la serpiente en un solo HTML, con teclado, puntaje y reinicio'],
   ['Página', 'Una página de aterrizaje moderna para una cafetería, en un solo HTML'],
   ['Script', 'Un script de Python que ordena una lista de archivos por fecha'],
   ['Componente', 'Un botón animado con CSS y JavaScript, sin dependencias']].forEach(function (a) {
    var b = el('button', { type: 'button' }, a[0]); b.onclick = function () { cq.value = a[1]; cq.focus(); }; chips.appendChild(b); });
  var cgen = el('button', { type: 'button', 'class': 'cxc-pri' }, 'Generar código'), climp = el('button', { type: 'button' }, 'Limpiar');
  var cm = el('small', {}, 'La vista se abre aislada y no toca sus datos.');
  var cgrow = el('div', { 'class': 'cxc-row' }); cgrow.appendChild(cgen); cgrow.appendChild(climp);
  cleft.appendChild(el('div', { 'class': 'cxc-label' }, 'Pedido'));
  cleft.appendChild(cq); cleft.appendChild(chips); cleft.appendChild(cgrow);
  cleft.appendChild(el('div', { 'class': 'cxc-sp' })); cleft.appendChild(cm);
  var ctools = el('div', { 'class': 'cxc-tools' });
  var tabc = el('button', { type: 'button', 'class': 'cxc-tab on' }, 'Código'), tabv = el('button', { type: 'button', 'class': 'cxc-tab' }, 'Vista');
  var badge = el('span', { 'class': 'cxc-badge' }, 'auto');
  var ccopy = el('button', { type: 'button' }, 'Copiar'), cdown = el('button', { type: 'button' }, 'Descargar');
  ctools.appendChild(tabc); ctools.appendChild(tabv); ctools.appendChild(el('div', { 'class': 'cxc-sp' })); ctools.appendChild(badge); ctools.appendChild(ccopy); ctools.appendChild(cdown);
  var cout = el('textarea', { id: 'cxx-out', wrap: 'off', spellcheck: 'false', placeholder: 'El código aparece acá.', style: 'flex:1;min-height:0' });
  var cprev = el('iframe', { 'class': 'cxc-frame', sandbox: 'allow-scripts', title: 'Vista previa' });
  try { cout.value = localStorage.getItem('calex-code') || ''; } catch (e) {}
  function guardarCodigo() { try { localStorage.setItem('calex-code', cout.value); } catch (e) {} }
  cout.oninput = guardarCodigo;
  function avisoC(t) { cm.textContent = t; }
  function tipoCodigo() { var t = cout.value; return /^\s*(<!doctype html|<html)/i.test(t) ? 'html' : /^\s*<svg/i.test(t) ? 'svg' : 'txt'; }
  function setTab(vista) {
    if (vista) { var t = tipoCodigo(); if ((t !== 'html' && t !== 'svg') || !cout.value.trim()) { avisoC('La vista solo sirve para HTML o SVG generados.'); return; } cprev.srcdoc = cout.value; cprev.style.display = 'block'; cout.style.display = 'none'; }
    else { cprev.style.display = 'none'; cout.style.display = ''; cprev.removeAttribute('srcdoc'); }
    tabc.classList.toggle('on', !vista); tabv.classList.toggle('on', vista);
  }
  tabc.onclick = function () { setTab(false); }; tabv.onclick = function () { setTab(true); };
  function generarCodigo() {
    var q = cq.value.trim(); if (!q) { avisoC('Primero escriba qué quiere programar.'); return; }
    if (cgen.disabled) return;
    cgen.disabled = true; avisoC('Programando…'); var chat = null, out = '', err = '';
    fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, code: true, mode: 'coder', effort: 'balanced' }) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) { var m = ''; try { m = JSON.parse(t).error; } catch (e) {} throw new Error(m || 'error ' + r.status); } return t; }); })
      .then(function (t) {
        t.split('\n').forEach(function (l) { if (l.indexOf('data:')) return; try { var e = JSON.parse(l.slice(5)); if (e.type === 'chat') chat = e.id; else if (e.type === 'token') out += e.text || ''; else if (e.type === 'error') err = e.text || e.error; } catch (x) {} });
        if (err || !out.trim()) throw new Error(err || 'sin respuesta');
        var m = /```([\w+#.-]*)[^\n]*\n([\s\S]*?)(?:```|$)/.exec(out);
        cout.value = (m ? m[2] : out).trim(); guardarCodigo(); setTab(false);
        badge.textContent = ((m && m[1]) || tipoCodigo()).toUpperCase();
        avisoC('Listo. Revise, copie, descargue o abra la vista.');
      })
      .catch(function (e) { avisoC('No se pudo generar (' + e.message + ').'); })
      .then(function () { cgen.disabled = false; if (chat) fetch('/chats/' + encodeURIComponent(chat), { method: 'DELETE' }).catch(function () {}); });
  }
  cgen.onclick = generarCodigo;
  ccopy.onclick = function () { if (!cout.value) { avisoC('Todavía no hay código.'); return; } navigator.clipboard.writeText(cout.value).then(function () { avisoC('Copiado.'); }); };
  cdown.onclick = function () { if (!cout.value) { avisoC('Todavía no hay código.'); return; } var t = tipoCodigo(), a = el('a', { download: 'codigo.' + t }); a.href = URL.createObjectURL(new Blob([cout.value], { type: t === 'html' ? 'text/html;charset=utf-8' : t === 'svg' ? 'image/svg+xml' : 'text/plain;charset=utf-8' })); document.body.appendChild(a); a.click(); a.remove(); };
  climp.onclick = function () { cq.value = ''; cout.value = ''; badge.textContent = 'AUTO'; guardarCodigo(); setTab(false); avisoC('La vista se abre aislada y no toca sus datos.'); };
  function abrirCode() { cov.classList.add('on'); cwin.classList.add('on'); cq.focus(); }
  function cerrarCode() { cov.classList.remove('on'); cwin.classList.remove('on'); }
  cclose.onclick = cerrarCode;
  cov.onclick = function (e) { if (e.target === cov) cerrarCode(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cwin.classList.contains('on')) cerrarCode(); });
  cbar.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || innerWidth < 760) return;
    var r = cwin.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    cwin.style.transform = 'none'; cwin.style.left = r.left + 'px'; cwin.style.top = r.top + 'px';
    function mv(ev) { cwin.style.left = Math.max(4, Math.min(innerWidth - cwin.offsetWidth - 4, r.left + ev.clientX - sx)) + 'px'; cwin.style.top = Math.max(4, Math.min(innerHeight - cwin.offsetHeight - 4, r.top + ev.clientY - sy)) + 'px'; }
    function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  cright.appendChild(ctools); cright.appendChild(cout); cright.appendChild(cprev);
  cbody.appendChild(cleft); cbody.appendChild(cright);
  cwin.appendChild(cbar); cwin.appendChild(cbody); cov.appendChild(cwin); document.body.appendChild(cov);
  boton('Code', 242, abrirCode);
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
