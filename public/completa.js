/* Calex · Lo que toda aplicación tiene: Configuración ordenada por secciones y sin botón «Guardar», memoria a la vista, ayuda,
   menú de cada charla (renombrar, fijar, compartir, exportar, eliminar con deshacer), charlas agrupadas por fecha,
   editar y compartir mensajes, bajar al final, borrador que no se pierde y diálogos propios. Solo en la versión web y las apps. */
(function () {
  'use strict';
  if (window.CalexCompleta) return; window.CalexCompleta = 1;
  var $id = function (i) { return document.getElementById(i); };
  function el(t, a, h) { var e = document.createElement(t), k; for (k in a || {}) e.setAttribute(k, a[k]); if (h !== undefined) e.innerHTML = h; return e; }
  function ico(d) { return '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    general: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    apariencia: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h7M12 12h9M12 16h7"/>',
    cuenta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
    familia: '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c.5-4 3-6 6-6s5.500 2 6 6M15 20c0-3 1-4.500 3-4.500s3 1.500 3 4.500"/>',
    privacidad: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.500 2.300c-.700.3-1 .9-1 1.700M12 17h.01"/>',
    puntos: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var CSS = [
    'html:root body:not(#_):not(#__):not(#___) a.cxtk{display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;margin:6px auto!important;padding:4px!important;color:var(--txt)!important;text-decoration:none!important;font-size:13.5px!important;font-variant-caps:normal!important;letter-spacing:0!important;opacity:1!important}.cxtk i{display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#000;box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}.cxtk:active i{transform:scale(.92)}',
    '#cxq{display:flex;flex-wrap:wrap;align-items:center;gap:7px;padding:0 4px}#cxq:empty{display:none}#cxq b{font-size:12.5px;color:var(--mut)}#cxq span{display:inline-flex;align-items:center;gap:6px;max-width:min(260px,70vw);padding:4px 4px 4px 12px;border:1px solid var(--line);border-radius:99px;font-size:13px;margin-bottom:6px}#cxq em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html:root body:not(#_):not(#__):not(#___) #cxq span button{display:grid!important;place-items:center!important;width:26px!important;height:26px!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;color:var(--mut)!important}html:root body:not(#_):not(#__):not(#___) #cxq .cxsep{margin-bottom:8px!important;padding:7px 15px!important;border:1px solid var(--acc)!important;border-radius:99px!important;background:transparent!important;color:var(--txt)!important;font-size:13px!important;cursor:pointer!important}',
    '.cxnav{margin:6px 0;max-width:560px;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--panel);flex:none}.cxnav figcaption{display:flex;align-items:center;gap:6px;padding:9px 12px}.cxnav figcaption i{width:9px;height:9px;border-radius:50%;background:var(--line)}.cxnav a{margin-left:8px;color:var(--mut);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cxnav img{display:block;width:100%;height:auto}',
    'html:root body:not(#_):not(#__):not(#___) .cxvolver{display:inline-flex!important;align-items:center!important;margin:0 0 12px!important;padding:9px 18px!important;border:1px solid var(--line)!important;border-radius:99px!important;background:transparent!important;color:var(--txt)!important;font-size:14px!important;font-variant-caps:normal!important;letter-spacing:0!important;cursor:pointer!important;align-self:flex-start!important}',
    /* diálogo y aviso */
    '.cxm{position:fixed;inset:0;z-index:10060;display:grid;place-items:center;padding:18px;background:rgba(0,0,0,.6)}',
    '.cxm>div{width:min(400px,100%);box-sizing:border-box;padding:22px;border-radius:22px;background:var(--panel);color:var(--txt);border:1px solid var(--line)}.cxm h3{margin:0 0 8px;font-size:19px}.cxm p{margin:0 0 14px;color:var(--mut);line-height:1.5}.cxm input{width:100%;box-sizing:border-box;margin-bottom:14px;padding:11px 13px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--txt);font:inherit}',
    '.cxm footer{display:flex;justify-content:flex-end;gap:8px}html:root body:not(#_):not(#__):not(#___) .cxm footer button{padding:10px 18px!important;border-radius:99px!important;border:1px solid var(--line)!important;background:transparent!important;color:var(--txt)!important;cursor:pointer!important}html:root body:not(#_):not(#__):not(#___) .cxm footer button.p{background:var(--acc)!important;border-color:var(--acc)!important;color:var(--onacc,#fff)!important}html:root body:not(#_):not(#__):not(#___) .cxm footer button.m{background:var(--bad,#e5534b)!important;border-color:var(--bad,#e5534b)!important;color:#fff!important}',
    '#cxt{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:10070;display:flex;align-items:center;gap:14px;max-width:calc(100vw - 24px);padding:11px 12px 11px 20px;border-radius:99px;background:var(--txt);color:var(--bg);font-size:14px;white-space:nowrap}html:root body:not(#_):not(#__):not(#___) #cxt button{border:0!important;border-radius:99px!important;padding:7px 14px!important;background:var(--bg)!important;color:var(--txt)!important;cursor:pointer!important}',
    /* configuración */
    'html:root body:not(#_):not(#__):not(#___):not(.tv) #ov{padding:0!important;background:var(--bg)!important}',
    'html:root body:not(#_):not(#__):not(#___):not(.tv) #set.cx{width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;display:flex!important;flex-direction:column;overflow:hidden!important;background:var(--bg)!important}',
    '@media(max-width:520px){#cxh small{display:none}}#cxn{scrollbar-width:none}',
    '#cxh{flex:none;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 20px 14px;border-bottom:1px solid var(--line);background:var(--bg)}#cxh b{font-size:21px;font-weight:600;letter-spacing:-.01em;flex:1}#cxh small{color:var(--mut);font-size:12.5px}',
    'html:root body:not(#_):not(#__):not(#___) #cxh button{display:grid!important;place-items:center!important;width:36px!important;height:36px!important;padding:0!important;border-radius:50%!important;border:1px solid var(--line)!important;background:transparent!important;color:var(--mut)!important;cursor:pointer!important}html:root body:not(#_):not(#__):not(#___) #cxh button:hover{color:var(--txt)!important;border-color:color-mix(in srgb,var(--txt) 30%,transparent)!important}',
    '#cxw{flex:1;min-height:0;display:flex}#cxn{flex:none;width:240px;overflow-y:auto;padding:16px 12px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:2px;box-sizing:border-box;background:var(--bg)}',
    'html:root body:not(#_):not(#__):not(#___) #cxn button{display:flex!important;align-items:center!important;gap:11px!important;width:100%!important;padding:9px 12px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:var(--mut)!important;font:inherit!important;font-size:14px!important;font-variant-caps:normal!important;letter-spacing:0!important;text-align:left!important;white-space:nowrap!important;cursor:pointer!important}',
    'html:root body:not(#_):not(#__):not(#___) #cxn button:hover{background:color-mix(in srgb,var(--txt) 5%,transparent)!important;color:var(--txt)!important}',
    'html:root body:not(#_):not(#__):not(#___) #cxn button[aria-selected="true"]{background:color-mix(in srgb,var(--txt) 9%,transparent)!important;color:var(--txt)!important;font-weight:600}',
    '#cxb{flex:1;min-width:0;overflow-y:auto;padding:10px 32px 48px}.cxp{display:none;max-width:760px;margin:0 auto}.cxp.on{display:block}',
    'html:root body:not(#_):not(#__):not(#___) #set .cxp h4{margin:28px 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);font-weight:600}html:root body:not(#_):not(#__):not(#___) #set .cxp .r{padding:14px 0;border-bottom:1px solid color-mix(in srgb,var(--txt) 8%,transparent);gap:18px}',
    '.cxli{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--txt) 9%,transparent)}.cxk{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:8px 0}.cxk kbd{font:600 12px system-ui;border:1px solid var(--line);border-radius:7px;padding:3px 9px;white-space:nowrap}.cxk span{color:var(--mut)}',
    '@media(max-width:700px){html:root body:not(#_):not(#__):not(#___):not(.tv) #set.cx{width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important}#cxw{flex-direction:column}#cxn{width:auto;flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line);padding:8px}html:root body:not(#_):not(#__):not(#___) #cxn button{width:auto!important}#cxn svg{display:none}#cxb{padding:2px 16px 24px}}',
    /* charlas */
    '#hist .h>i{display:none!important}.cxg{padding:14px 12px 5px;font-size:12px;font-weight:600;color:var(--mut)}',
    'html:root body:not(#_):not(#__):not(#___) #hist .h .cxd{flex:none;margin-left:auto;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:9px;background:transparent;color:var(--mut);cursor:pointer;opacity:.55}html:root body:not(#_):not(#__):not(#___) #hist .h .cxd:hover,html:root body:not(#_):not(#__):not(#___) #hist .h .cxd:focus-visible{opacity:1;background:color-mix(in srgb,var(--txt) 9%,transparent)}#hist .h{display:flex;align-items:center;gap:6px}',
    '#cxmn{position:fixed;z-index:10040;min-width:190px;padding:6px;border-radius:16px;background:var(--panel);border:1px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.4)}html:root body:not(#_):not(#__):not(#___) #cxmn button{display:block!important;width:100%!important;padding:10px 14px!important;border:0!important;border-radius:10px!important;background:transparent!important;color:var(--txt)!important;font:inherit!important;font-size:14px!important;font-variant-caps:normal!important;letter-spacing:0!important;text-align:left!important;cursor:pointer!important}html:root body:not(#_):not(#__):not(#___) #cxmn button:hover,html:root body:not(#_):not(#__):not(#___) #cxmn button:focus-visible{background:color-mix(in srgb,var(--txt) 9%,transparent)!important}html:root body:not(#_):not(#__):not(#___) #cxmn button.m{color:var(--bad,#e5534b)!important}',
    '#cxdown{position:fixed;z-index:40;display:none;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--txt);cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)}#cxdown.on{display:grid}body.tv #cxdown,body.assist #cxdown{display:none!important}',
    'html:root body:not(#_):not(#__):not(#___) .cxed{display:block;margin:6px 0 0 auto;padding:3px 10px;border:0;border-radius:8px;background:transparent;color:var(--mut);font-size:12px;cursor:pointer;opacity:0}.m.u:hover .cxed,.cxed:focus-visible{opacity:1}@media(hover:none){html:root body:not(#_):not(#__):not(#___) .cxed{opacity:.7}}'
  ].join('\n');

  /* ---------- diálogo y aviso propios ---------- */
  function dialogo(o) {
    return new Promise(function (ok) {
      var antes = document.activeElement, d = el('div', { 'class': 'cxm' }, '<div role="dialog" aria-modal="true"><h3></h3><p></p><input type="text"><footer><button type="button">Cancelar</button><button type="button"></button></footer></div>');
      var h = d.querySelector('h3'), p = d.querySelector('p'), i = d.querySelector('input'), b = d.querySelectorAll('button');
      h.textContent = o.titulo; p.textContent = o.texto || ''; if (!o.texto) p.remove(); if (o.valor === undefined) i.remove(); else { i.value = o.valor; i.setAttribute('aria-label', o.titulo); }
      b[1].textContent = o.aceptar || 'Aceptar'; b[1].className = o.peligro ? 'm' : 'p';
      function fin(v) { d.remove(); removeEventListener('keydown', tecla, true); if (antes && antes.focus) antes.focus(); ok(v); }
      function tecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(null); } else if (e.key === 'Enter' && e.target === i) { e.preventDefault(); fin(i.value); } }
      b[0].onclick = function () { fin(null); }; b[1].onclick = function () { fin(o.valor === undefined ? true : i.value); }; d.onclick = function (e) { if (e.target === d) fin(null); };
      addEventListener('keydown', tecla, true); document.body.appendChild(d); (o.valor === undefined ? b[0] : i).focus(); if (o.valor !== undefined) i.select();
    });
  }
  var tt;
  function aviso(texto, deshacer) {
    var t = $id('cxt'); if (t) t.remove(); clearTimeout(tt);
    t = el('div', { id: 'cxt', role: 'status' }, '<span></span>'); t.firstChild.textContent = texto;
    if (deshacer) { var b = el('button', { type: 'button' }, 'Deshacer'); b.onclick = function () { t.remove(); deshacer(); }; t.appendChild(b); }
    document.body.appendChild(t); tt = setTimeout(function () { t.remove(); }, deshacer ? 5500 : 2500);
  }

  /* ---------- configuración por secciones ---------- */
  var SECC = [['general', 'General'], ['apariencia', 'Apariencia'], ['cuenta', 'Cuenta'], ['privacidad', 'Privacidad'], ['ayuda', 'Ayuda']];
  function destino(t) { return /presentaci|apariencia/i.test(t) ? 'apariencia' : /cuenta$|^cuenta|perfil/i.test(t) && !/avanzado/i.test(t) ? 'cuenta' : /integrantes/i.test(t) ? null : /privacidad/i.test(t) ? 'privacidad' : /actualizaciones|configuraci/i.test(t) ? 'general' : null; }
  function ordenar() {
    var set = $id('set'); if (!set) return;
    if (!set.classList.contains('cx')) {
      var hijos = Array.prototype.slice.call(set.children), cab = el('div', { id: 'cxh' }, '<b>Configuración</b><small>Los cambios se guardan solos</small><button type="button" aria-label="Cerrar">' + ico(I.x) + '</button>');
      var w = el('div', { id: 'cxw' }), nav = el('div', { id: 'cxn', role: 'tablist' }), cuerpo = el('div', { id: 'cxb' }), oculto = el('div', { hidden: '' }), paneles = {};
      SECC.forEach(function (s) { var b = el('button', { type: 'button', role: 'tab', 'data-s': s[0] }, ico(I[s[0]]) + '<span>' + s[1] + '</span>'); nav.appendChild(b); paneles[s[0]] = el('div', { 'class': 'cxp', 'data-s': s[0], role: 'tabpanel' }); cuerpo.appendChild(paneles[s[0]]); });
      var donde = 'general';
      hijos.forEach(function (n) {
        if (/^H[34]$/.test(n.tagName)) { if (n.tagName === 'H3' && !n.id) { oculto.appendChild(n); donde = 'general'; return; } donde = getComputedStyle(n).display === 'none' ? null : destino(n.textContent); }
        var d = n.id === 'matrow' || n.id === 'strow' || n.id === 'asrow' ? 'apariencia' : donde;
        if (n.querySelector && (n.querySelector('#ss') || n.id === 'ro')) d = null;
        (d ? paneles[d] : oculto).appendChild(n);
      });
      set.appendChild(cab); set.appendChild(w); w.appendChild(nav); w.appendChild(cuerpo); set.appendChild(oculto); set.classList.add('cx');
      nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) ir(b.dataset.s); });
      var cue = function () { $id('ov').classList.remove('on'); }, cb = cab.querySelector('button');
      cb.addEventListener('pointerdown', function (e) { e.preventDefault(); cue(); });
      cb.onclick = cue;
      memoria(paneles.privacidad); ayuda(paneles.ayuda); ir('general');
      var del = $id('dld'); if (del) del.onclick = borrarCuenta;
    }
    var mr = $id('matrow'), ap = set.querySelector('.cxp[data-s="apariencia"]'); if (mr && ap && mr.parentNode !== ap) ap.appendChild(mr);
    var acl = $id('acl'); if (acl && /datos locales/.test(acl.textContent)) acl.textContent = 'Sin iniciar sesión';
    cargarMemoria();
  }
  function ir(s) { var set = $id('set'); set.querySelectorAll('#cxn button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.s === s); }); set.querySelectorAll('.cxp').forEach(function (p) { p.classList.toggle('on', p.dataset.s === s); }); $id('cxb').scrollTop = 0; }
  function memoria(p) { var d = el('div', {}, '<h4>Memoria</h4><div id="cxmem"></div>'); p.insertBefore(d, p.firstChild); }
  function cargarMemoria() {
    var c = $id('cxmem'); if (!c) return;
    fetch('/memory').then(function (r) { return r.json(); }).then(function (j) {
      var f = (j && j.facts) || []; c.textContent = '';
      if (!f.length) { c.appendChild(el('div', { 'class': 'cxli' }, '<span style="color:var(--mut)">Calex todavía no recuerda nada sobre usted.</span>')); return; }
      f.forEach(function (x, i) { var r = el('div', { 'class': 'cxli' }, '<span></span><button type="button">Olvidar</button>'); r.firstChild.textContent = x; r.lastChild.onclick = function () { fetch('/memory?i=' + i, { method: 'DELETE' }).then(function () { cargarMemoria(); aviso('Dato olvidado'); }); }; c.appendChild(r); });
    }).catch(function () { c.textContent = 'No se pudo cargar la memoria.'; });
  }
  function ayuda(p) {
    p.innerHTML = '<h4>Ayuda</h4><div class="cxli"><span>Recorrido por la aplicación</span><button type="button" data-a="guia">Empezar</button></div><div class="cxli"><span>Funciones y tareas listas</span><button type="button" data-a="fun">Abrir</button></div><div class="cxli"><span>Novedades de esta versión</span><button type="button" data-a="nov">Ver</button></div><div class="cxli"><span>Aplicaciones para otros equipos</span><button type="button" data-a="desc">Descargas</button></div><div class="cxli"><span>Modelos y licencias</span><button type="button" data-a="lic">Ver</button></div><div class="cxli"><span>Nuestro TikTok: @calex_ai</span><button type="button" data-a="tiktok">Abrir</button></div>' +
      '<h4>Atajos de teclado</h4><div class="cxk"><kbd>Enter</kbd><span>Enviar</span><kbd>Mayús + Enter</kbd><span>Nueva línea</span><kbd>Ctrl + K</kbd><span>Nueva charla</span><kbd>Ctrl + /</kbd><span>Ir a escribir</span><kbd>Ctrl + ,</kbd><span>Configuración</span><kbd>Ctrl + Alt + C</kbd><span>Asistente de voz</span><kbd>Esc</kbd><span>Cerrar</span></div>' +
      '<h4>Acerca de Calex</h4><p style="color:var(--mut);line-height:1.6">Su asistente personal. Puede equivocarse: confirme los datos importantes.<br>Compilación <span id="cxver"></span></p>';
    p.querySelector('#cxver').textContent = (document.querySelector('meta[name=build]') || {}).content || '—';
    p.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'lic') { location.href = '/legal/licencias'; return; }
      if (a === 'tiktok') { var u = 'https://www.tiktok.com/@calex_ai', N = window.CalexNative; if (N && N.openExternal) N.openExternal(u); else window.open(u, '_blank', 'noopener'); return; }
      if (a === 'desc') { window.open('https://calex.pages.dev', '_blank', 'noopener'); return; }
      $id('ov').classList.remove('on');
      if (a === 'guia' && window.startTour) window.startTour('start'); else if (a === 'fun' && window.openFunciones) window.openFunciones(); else if (a === 'nov' && $id('wbn')) $id('wbn').click();
    });
  }
  function borrarCuenta() {
    dialogo({ titulo: 'Borrar mis datos y cuenta', texto: 'Se borran el perfil, las charlas, la memoria y la cuenta. No se puede deshacer. Escriba BORRAR para confirmar.', valor: '', aceptar: 'Borrar todo', peligro: true }).then(function (t) {
      if (t === null) return; if (t !== 'BORRAR') { aviso('No se borró nada: había que escribir BORRAR'); return; }
      fetch('/account/delete', { method: 'POST', body: JSON.stringify({ confirm: 'BORRAR' }) }).then(function (r) {
        if (!r.ok) { aviso('No se pudo borrar'); return; }
        try { if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('clear'); localStorage.removeItem('calex-offq'); localStorage.removeItem('dot-guest'); localStorage.removeItem('calex-borrador'); } catch (e) {}
        location.reload();
      });
    });
  }

  /* ---------- charlas ---------- */
  var borrando = {};
  function grupo(c) { if (c.pinned) return 'Fijadas'; var h = new Date(); h.setHours(0, 0, 0, 0); var d = (h - c.updated) / 864e5; return d <= 0 ? 'Hoy' : d <= 1 ? 'Ayer' : d <= 7 ? 'Últimos 7 días' : d <= 30 ? 'Últimos 30 días' : 'Anteriores'; }
  var obsHist;
  function decorar() {
    var h = $id('hist'); if (!h || typeof HIST === 'undefined') return;
    obsHist.disconnect();
    h.querySelectorAll('.cxg,.cxvacio').forEach(function (x) { x.remove(); });
    var q = (($id('hs') || {}).value || '').toLowerCase(), lista = HIST.filter(function (c) { return !q || c.title.toLowerCase().indexOf(q) >= 0; }), filas = h.querySelectorAll('.h'), prev = '';
    Array.prototype.forEach.call(filas, function (f, i) {
      var c = lista[i]; if (!c) return;
      if (borrando[c.id]) { f.style.display = 'none'; return; }
      if (c.updated) { var g = grupo(c); if (g !== prev) { var t = el('div', { 'class': 'cxg' }); t.textContent = g; h.insertBefore(t, f); prev = g; } }
      if (!f.querySelector('.cxd')) { var b = el('button', { type: 'button', 'class': 'cxd', 'aria-label': 'Opciones de la charla', 'aria-haspopup': 'menu' }, ico(I.puntos)); b.onclick = function (e) { e.stopPropagation(); menu(b, c); }; f.appendChild(b); }
    });
    if (!filas.length) { var v = el('div', { 'class': 'cxg cxvacio' }); v.textContent = q ? 'No hay charlas con esa búsqueda.' : 'Sus charlas van a aparecer acá.'; h.appendChild(v); }
    obsHist.observe(h, { childList: true });
  }
  function cerrarMenu() { var m = $id('cxmn'); if (m) m.remove(); }
  function menu(b, c) {
    cerrarMenu();
    var m = el('div', { id: 'cxmn', role: 'menu' });
    [['Renombrar', renombrar], [c.pinned ? 'Dejar de fijar' : 'Fijar arriba', fijar], ['Compartir', compartirCharla], ['Exportar', function (x) { location.href = '/chats/' + x.id + '/export'; }], ['Eliminar', eliminar, 'm']].forEach(function (o) { var i = el('button', { type: 'button', role: 'menuitem', 'class': o[2] || '' }); i.textContent = o[0]; i.onclick = function (e) { e.stopPropagation(); cerrarMenu(); o[1](c); }; m.appendChild(i); });
    document.body.appendChild(m); var r = b.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + 'px'; m.style.top = Math.max(8, Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 4)) + 'px'; m.firstChild.focus();
  }
  function parchar(c, cuerpo) { return fetch('/chats/' + c.id, { method: 'PATCH', body: JSON.stringify(cuerpo) }).then(function (r) { if (!r.ok) throw 0; loadHist(); }).catch(function () { aviso('No se pudo guardar el cambio'); }); }
  function renombrar(c) { dialogo({ titulo: 'Renombrar la charla', valor: c.title, aceptar: 'Guardar' }).then(function (t) { if (t && t.trim() && t.trim() !== c.title) parchar(c, { title: t.trim() }); }); }
  function fijar(c) { parchar(c, { pinned: !c.pinned }); }
  function compartir(texto, titulo) {
    if (navigator.share) { navigator.share({ title: titulo || 'Calex', text: texto }).catch(function () {}); return; }
    navigator.clipboard.writeText(texto).then(function () { aviso('Copiado para compartir'); }, function () { aviso('No se pudo copiar'); });
  }
  function compartirCharla(c) { fetch('/chats/' + c.id + '/export').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { compartir(t, c.title); }).catch(function () { aviso('No se pudo compartir'); }); }
  function eliminar(c) {
    borrando[c.id] = 1; decorar();
    var t = setTimeout(hacer, 5600), hecho = false;
    function hacer() { if (hecho) return; hecho = true; removeEventListener('pagehide', hacer); fetch('/chats/' + c.id, { method: 'DELETE', keepalive: true }).then(function () { delete borrando[c.id]; try { if (typeof chatId !== 'undefined' && chatId === c.id) newChat(); } catch (e) {} loadHist(); }); }
    addEventListener('pagehide', hacer);
    aviso('Charla eliminada', function () { hecho = true; clearTimeout(t); removeEventListener('pagehide', hacer); delete borrando[c.id]; loadHist(); });
  }

  /* ---------- mensajes, bajar al final y borrador ---------- */
  function mensajes() {
    var log = $id('log'); if (!log) return;
    log.querySelectorAll('.m.u:not([data-cx])').forEach(function (m) {
      m.dataset.cx = '1'; var texto = m.dataset.raw || m.innerText, b = el('button', { type: 'button', 'class': 'cxed' }, 'Editar');
      b.onclick = function (e) { e.stopPropagation(); var q = $id('q'); q.value = texto; q.dispatchEvent(new Event('input', { bubbles: true })); q.focus(); };
      m.appendChild(b);
    });
    log.querySelectorAll('.m.a .acts:not([data-cx])').forEach(function (a) {
      a.dataset.cx = '1'; var b = el('button', { type: 'button', title: 'Compartir', 'aria-label': 'Compartir' }); b.textContent = 'Compartir';
      b.onclick = function () { var m = a.parentNode, c = m.cloneNode(true); c.querySelectorAll('.acts').forEach(function (x) { x.remove(); }); compartir(m.dataset.raw || c.innerText); }; a.appendChild(b);
    });
  }
  function bajar() {
    var log = $id('log'), comp = $id('comp'); if (!log || !comp) return;
    var b = el('button', { type: 'button', id: 'cxdown', 'aria-label': 'Ir al final de la charla' }, ico(I.abajo)); document.body.appendChild(b);
    function ver() { var lejos = log.scrollHeight - log.scrollTop - log.clientHeight > 240 && !!log.querySelector('.m'); if (lejos) { var r = comp.getBoundingClientRect(); b.style.left = (r.left + r.width / 2 - 20) + 'px'; b.style.top = (r.top - 50) + 'px'; } b.classList.toggle('on', lejos); }
    b.onclick = function () { log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); };
    log.addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver);
  }
  function borrador() {
    var q = $id('q'), f = $id('row'); if (!q) return;
    try { var g = localStorage.getItem('calex-borrador'); if (g && !q.value) { q.value = g; q.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) {}
    function guardar() { try { if (q.value) localStorage.setItem('calex-borrador', q.value.slice(0, 8000)); else localStorage.removeItem('calex-borrador'); } catch (e) {} }
    q.addEventListener('input', guardar); if (f) f.addEventListener('submit', function () { setTimeout(guardar, 60); });
  }

  function iniciar() {
    var local = false; try { local = typeof IS_LOCAL !== 'undefined' && IS_LOCAL; } catch (e) {}
    if (local || /[?&]assist=/.test(location.search)) return;
    var st = el('style', { id: 'calex-completa' }); st.textContent = CSS; document.head.appendChild(st);
    var ov = $id('ov'); if (ov) new MutationObserver(function () { if (ov.classList.contains('on')) ordenar(); }).observe(ov, { attributes: true, attributeFilter: ['class'] });
    var h = $id('hist'); if (h) { obsHist = new MutationObserver(decorar); obsHist.observe(h, { childList: true }); decorar(); }
    var log = $id('log'); if (log) { new MutationObserver(mensajes).observe(log, { childList: true, subtree: true }); mensajes(); }
    addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('#cxmn')) cerrarMenu(); });
    addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if ($id('cxmn')) cerrarMenu(); else if (ov && ov.classList.contains('on') && !document.querySelector('.cxm')) ov.classList.remove('on'); });
    bajar(); borrador(); tiktok(); cola(); formatos(); recordatorios(); conectores();
    /* lo que ve el navegador de Calex */
    window.calexFoto = function (ev) {
      var log = $id('log'); if (!log || !/^data:image\/jpeg;base64,/.test(ev.data || '') || !/^https:\/\//.test(ev.url || '')) return;
      var f = el('figure', { 'class': 'cxnav' }, '<figcaption><i></i><i></i><i></i><a target="_blank" rel="noopener noreferrer"></a></figcaption><img alt="">');
      var a = f.querySelector('a'); a.href = ev.url; a.textContent = ev.host; var img = f.querySelector('img'); img.src = ev.data; img.alt = 'Vista de ' + ev.host;
      var ult = log.querySelectorAll('.m.a'); if (ult.length) log.insertBefore(f, ult[ult.length - 1]); else log.appendChild(f); log.scrollTop = log.scrollHeight;
    };
  }
  function formatos() {
    var fi = $id('fi'); if (!fi || typeof addFile !== 'function') return;
    var OFI = /\.(docx|xlsx|pptx|odt|ods|odp)$/i, TXT = /\.(yaml|yml|srt|vtt|sql|java|kt|c|h|cpp|cs|php|rb|go|rs|swift|sh|ps1|bat|ini|toml|conf|tsv|rtf|ics|vcf|eml|svg|tex)$/i, antes = addFile;
    fi.accept += ',.docx,.xlsx,.pptx,.odt,.ods,.odp,.yaml,.yml,.srt,.vtt,.sql,.java,.kt,.c,.h,.cpp,.cs,.php,.rb,.go,.rs,.swift,.sh,.ps1,.bat,.ini,.toml,.conf,.tsv,.rtf,.ics,.vcf,.eml,.tex';
    addFile = function (f) {
      if (!f || (!OFI.test(f.name) && !TXT.test(f.name))) return antes(f);
      if (DOCS.length >= MAXD) { aviso('Máximo ' + MAXD + ' documentos por mensaje'); return Promise.resolve(); }
      if (f.size > 8e6) { aviso('El archivo supera los 8 MB'); return Promise.resolve(); }
      var p = OFI.test(f.name) ? oficina(f) : f.text();
      return p.then(function (t) { t = String(t).trim(); if (!t) { aviso('«' + f.name + '» no tiene texto que leer'); return; } DOCS.push({ name: f.name, text: t.slice(0, 14000) }); renderPrev(); }).catch(function () { aviso('No se pudo leer «' + f.name + '»'); });
    };
  }
  /* ---------- recordatorios y resumen del día ---------- */
  function leerRec() { try { return JSON.parse(localStorage.getItem('calex-rec') || '[]'); } catch (e) { return []; } }
  function guardarRec(l) { try { localStorage.setItem('calex-rec', JSON.stringify(l.slice(0, 60))); } catch (e) {} }
  function entender(t) {
    var s = String(t).trim(), m, ahora = new Date(), d;
    if (!/^record[aá](r?me|me)?\b/i.test(s)) return null; s = s.replace(/^record[aá](r?me|me)?\s*/i, '');
    if ((m = /\ben\s+(\d{1,3})\s*(minutos?|min|horas?|hs?)\b/i.exec(s))) d = new Date(Date.now() + m[1] * (/^h/i.test(m[2]) ? 36e5 : 6e4));
    else if ((m = /(?:\b(hoy|ma[nñ]ana)\s+)?\ba las\s+(\d{1,2})(?:[:.](\d{2}))?(?:\s*(?:hs?|horas)\b)?(?:\s+de la\s+(tarde|noche|ma[nñ]ana))?/i.exec(s))) {
      var h = +m[2], min = +(m[3] || 0); if (h > 23 || min > 59) return null; if (/tarde|noche/i.test(m[4] || '') && h < 12) h += 12;
      d = new Date(); d.setHours(h, min, 0, 0); if (/ma[nñ]ana/i.test(m[1] || '')) d.setDate(d.getDate() + 1); else if (d <= ahora) d.setDate(d.getDate() + 1);
    } else return null;
    var que = (s.slice(0, m.index) + s.slice(m.index + m[0].length)).replace(/^\s*(que|de)\s+/i, '').replace(/\s+/g, ' ').trim();
    return { id: Date.now() + '', cuando: d.getTime(), que: que || 'Recordatorio' };
  }
  function fecha(ms) { return new Date(ms).toLocaleString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  function alCalendario(r) {
    if (!window.CalexFiles) return; var f = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); }, que = r.que.replace(/[\r\n,;\\]/g, ' ');
    CalexFiles.download('ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Calex//ES', 'BEGIN:VEVENT', 'UID:' + r.id + '@calex', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(r.cuando), 'DTEND:' + f(r.cuando + 9e5), 'SUMMARY:' + que, 'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + que, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\n'), 'recordatorio');
  }
  function panelRec() {
    var viejo = document.querySelector('.cxrec'); if (viejo) viejo.remove();
    var d = el('div', { 'class': 'cxm cxrec' }, '<div role="dialog" aria-modal="true" aria-label="Recordatorios"><h3>Recordatorios</h3><p>Escriba en la charla, por ejemplo: «recordame a las 20 llamar a Ana». Avisan mientras Calex está abierto; para que suenen siempre, agréguelos al calendario.</p><div></div><footer><button type="button" class="p">Cerrar</button></footer></div>');
    var c = d.firstChild.children[2], l = leerRec().sort(function (a, b) { return a.cuando - b.cuando; });
    if (!l.length) c.innerHTML = '<div class="cxli"><span>No hay recordatorios.</span></div>';
    l.forEach(function (r) { var f = el('div', { 'class': 'cxli' }, '<span></span><button type="button">Calendario</button><button type="button">Quitar</button>'); f.firstChild.textContent = r.que + ' · ' + fecha(r.cuando); f.children[1].onclick = function () { alCalendario(r); }; f.children[2].onclick = function () { guardarRec(leerRec().filter(function (x) { return x.id !== r.id; })); panelRec(); }; c.appendChild(f); });
    d.querySelector('footer button').onclick = function () { d.remove(); }; d.onclick = function (e) { if (e.target === d) d.remove(); }; document.body.appendChild(d);
  }
  function vencidos() {
    var l = leerRec(), ya = l.filter(function (r) { return r.cuando <= Date.now(); }); if (!ya.length) return;
    guardarRec(l.filter(function (r) { return r.cuando > Date.now(); }));
    ya.forEach(function (r) { try { if (window.Notification && Notification.permission === 'granted') new Notification('Calex', { body: r.que }); } catch (e) {} });
    dialogo({ titulo: 'Recordatorio', texto: ya.map(function (r) { return r.que; }).join(' · '), aceptar: 'Entendido' });
  }
  function recordatorios() {
    var antes = $id('bfn'), q = $id('q'); if (!antes || !q) return;
    var h = new Date().getHours();
    [['cxbres', 'Resumen del día', function () { var r = leerRec().filter(function (x) { return x.cuando - Date.now() < 864e5; }).map(function (x) { return x.que; }).join('; ').slice(0, 140); var t = 'Resumen del día: clima en Buenos Aires hoy, dólar, titulares, próximo feriado y un versículo breve.' + (r ? ' Mis recordatorios: ' + r : ''); if (innerWidth < 760) $id('side').classList.add('hide'); if (window.tvShow) window.tvShow('chat'); if (!busy) send(t); }],
     ['cxbrec', 'Recordatorios', panelRec]].forEach(function (x) { var w = el('div', { 'class': 'sh', style: 'padding-bottom:0' }), b = el('button', { type: 'button', id: x[0] }); b.textContent = x[1]; b.onclick = x[2]; w.appendChild(b); antes.parentNode.parentNode.insertBefore(w, antes.parentNode); });
    document.addEventListener('submit', function (e) {
      if (!e.target || e.target.id !== 'row') return; var r = entender(q.value); if (!r) return;
      e.preventDefault(); e.stopImmediatePropagation(); var l = leerRec(); l.push(r); guardarRec(l); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true }));
      try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (x) {}
      var log = $id('log'); var v = log.querySelector('.empty'); if (v) v.remove(); var m = add('a', 'Anotado: «' + r.que + '», para el ' + fecha(r.cuando) + '. Le aviso mientras Calex esté abierto; en «Recordatorios» puede agregarlo al calendario.'); if (m) m.scrollIntoView({ block: 'end' });
    }, true);
    setInterval(vencidos, 15000); setTimeout(vencidos, 4000);
    window.calexRec = { entender: entender };
  }
  /* ---------- conectores: botón para volver y la autorización en otra ventana ---------- */
  function conectores() {
    var p = $id('cnp'), ov = $id('cnov'); if (!p || !ov) return;
    function poner() {
      if (p.querySelector('.cxvolver')) return;
      var b = el('button', { type: 'button', 'class': 'cxvolver' }); b.textContent = '‹ Volver';
      b.onclick = function (e) { e.stopPropagation(); ov.classList.remove('on'); };
      p.insertBefore(b, p.firstChild);
    }
    new MutationObserver(poner).observe(p, { childList: true });
    // Calex no se va de la pantalla: si Google muestra un error, se cierra esa ventana y listo
    if (typeof cnConnect === 'function') cnConnect = function (id) {
      var nativo = window.CalexNative && typeof CalexNative.openExternal === 'function', v = nativo ? null : window.open('', '_blank', 'popup,width=520,height=680');
      return fetch('/connectors/connect', { method: 'POST', body: JSON.stringify({ id: id, app: !!window.CalexNative }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.url) { if (v) v.close(); aviso(j.error || 'No se pudo iniciar la vinculación'); return; }
        if (nativo) CalexNative.openExternal(j.url); else if (v) v.location.href = j.url; else location.href = j.url;
        addEventListener('focus', function otra() { removeEventListener('focus', otra); if (ov.classList.contains('on') && typeof cnOpen === 'function') cnOpen(); });
      }).catch(function () { if (v) v.close(); aviso('No se pudo iniciar la vinculación'); });
    };
  }
  function abrirZip(buf) {
    var v = new DataView(buf), u = new Uint8Array(buf), fin = -1, i;
    for (i = u.length - 22; i >= 0 && i > u.length - 70000; i--) if (v.getUint32(i, true) === 0x06054b50) { fin = i; break; }
    if (fin < 0) throw new Error('zip');
    var n = v.getUint16(fin + 10, true), p = v.getUint32(fin + 16, true), lista = {};
    for (i = 0; i < n && i < 2000; i++) {
      var metodo = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), real = v.getUint32(p + 24, true), ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      var nombre = new TextDecoder().decode(u.subarray(p + 46, p + 46 + ln)), ini = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
      lista[nombre] = { metodo: metodo, real: real, datos: u.subarray(ini, ini + tam) }; p += 46 + ln + le + lc;
    }
    return lista;
  }
  function sacar(e) {
    if (!e) return Promise.resolve('');
    if (e.real > 12e6) return Promise.reject(new Error('grande'));
    if (e.metodo === 0) return Promise.resolve(new TextDecoder().decode(e.datos));
    return new Response(new Blob([e.datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  function limpio(x) { return x.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, c) { return String.fromCodePoint(+c); }).replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n'); }
  function oficina(f) {
    return f.arrayBuffer().then(function (b) {
      var z = abrirZip(b), ext = f.name.split('.').pop().toLowerCase();
      var orden = function (re) { return Object.keys(z).filter(function (k) { return re.test(k); }).sort(function (a, c) { return a.localeCompare(c, undefined, { numeric: true }); }).slice(0, 40); };
      if (ext === 'docx') return sacar(z['word/document.xml']).then(function (x) { return limpio(x.replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<\/w:tc>/g, ' | ')); });
      if (ext === 'pptx') return Promise.all(orden(/^ppt\/slides\/slide\d+\.xml$/).map(function (k, i) { return sacar(z[k]).then(function (x) { return '[Diapositiva ' + (i + 1) + ']\n' + limpio(x.replace(/<\/a:p>/g, '\n')); }); })).then(function (l) { return l.join('\n'); });
      if (ext === 'xlsx') return sacar(z['xl/sharedStrings.xml']).then(function (s) {
        var textos = (s.match(/<si>[\s\S]*?<\/si>/g) || []).map(limpio);
        return Promise.all(orden(/^xl\/worksheets\/sheet\d+\.xml$/).map(function (k, i) { return sacar(z[k]).then(function (x) {
          return '[Hoja ' + (i + 1) + ']\n' + (x.match(/<row[\s\S]*?<\/row>/g) || []).slice(0, 600).map(function (r) { return (r.match(/<c [^>]*?(\/>|>[\s\S]*?<\/c>)/g) || []).map(function (c) { var m = /<v>([\s\S]*?)<\/v>/.exec(c); if (/t="s"/.test(c)) return m ? textos[+m[1]] || '' : ''; return m ? limpio(m[1]) : limpio(c); }).join(' | '); }).join('\n');
        }); })).then(function (l) { return l.join('\n'); });
      });
      return sacar(z['content.xml']).then(function (x) { return limpio(x.replace(/<\/(text:p|text:h|table:table-row)>/g, '\n').replace(/<\/table:table-cell>/g, ' | ')); });
    });
  }
  /* ---------- varios pedidos a la vez: mientras responde se pueden ir sumando, y una lista se puede hacer como tareas separadas ---------- */
  function cola() {
    var q = $id('q'), comp = $id('comp'); if (!q || !comp || typeof send !== 'function') return;
    var pend = [], caja = el('div', { id: 'cxq', 'aria-live': 'polite' }); comp.insertBefore(caja, comp.firstChild);
    function pintar() {
      caja.textContent = '';
      if (pend.length) {
        var t = el('b'); t.textContent = 'En espera: ' + pend.length; caja.appendChild(t);
        pend.forEach(function (x, i) { var f = el('span', {}, '<em></em><button type="button" aria-label="Quitar de la cola">' + ico(I.x) + '</button>'); f.firstChild.textContent = x; f.lastChild.onclick = function () { pend.splice(i, 1); pintar(); }; caja.appendChild(f); });
        return;
      }
      var l = lista(q.value); if (!l) return;
      var b = el('button', { type: 'button', 'class': 'cxsep' }); b.textContent = 'Hacer como ' + l.length + ' tareas separadas';
      b.onclick = function () { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); pend = l; pintar(); avanzar(); }; caja.appendChild(b);
    }
    function lista(v) { var l = String(v).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); if (l.length < 2 || l.length > 8 || !l.every(function (x) { return /^(\d+[.)]|[-*•])\s+\S/.test(x); })) return null; return l.map(function (x) { return x.replace(/^(\d+[.)]|[-*•])\s+/, ''); }); }
    function avanzar() { if (!pend.length || busy || !navigator.onLine) return; var t = pend.shift(); pintar(); send(t); }
    document.addEventListener('submit', function (e) {
      if (!e.target || e.target.id !== 'row' || !busy) return;
      var t = q.value.trim();
      if (!t) { if (pend.length) { pend = []; pintar(); aviso('Cola vaciada'); } return; } /* Detener: corta la respuesta y la cola */
      e.preventDefault(); e.stopImmediatePropagation();
      if (pend.length >= 8) { aviso('Hasta 8 pedidos en espera'); return; }
      pend.push(t); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); pintar();
    }, true);
    q.addEventListener('input', pintar);
    setInterval(avanzar, 700);
  }
  /* logo de TikTok abajo: un toque abre @calex_ai */
  function tiktok() {
    function boton() {
      var a = el('a', { href: 'https://www.tiktok.com/@calex_ai', target: '_blank', rel: 'noopener', 'class': 'cxtk', 'aria-label': 'Abrir el TikTok de Calex: @calex_ai' }, '<i><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="#25f4ee" transform="translate(-.9 -.6)" d="M14 3h3c.3 2.3 1.8 3.9 4 4.2v3c-1.5 0-2.9-.5-4-1.3v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6z"/><path fill="#fe2c55" transform="translate(.9 .6)" d="M14 3h3c.3 2.3 1.8 3.9 4 4.2v3c-1.5 0-2.9-.5-4-1.3v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6z"/><path fill="#fff" d="M14 3h3c.3 2.3 1.8 3.9 4 4.2v3c-1.5 0-2.9-.5-4-1.3v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6z"/></svg></i><span>@calex_ai</span>');
      a.addEventListener('click', function (e) { var N = window.CalexNative; if (N && N.openExternal) { e.preventDefault(); N.openExternal(a.href); } });
      return a;
    }
    var pie = $id('credit'); if (pie) { pie.textContent = ''; pie.appendChild(boton()); }
    var lg = $id('lg'); if (lg && lg.firstElementChild) { var pon = function () { var c = lg.firstElementChild; if (c && !c.querySelector('.cxtk')) c.appendChild(boton()); }; new MutationObserver(pon).observe(lg, { childList: true, subtree: true }); pon(); }
  }
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar);
})();
