/* Actualización obligatoria: una aplicación instalada que quedó atrás no se puede usar hasta actualizarla.
   La web se actualiza sola. La versión exigida es la publicada en /descargas/version.json. */
(function () {
  'use strict';
  if (window.CalexObligatorio) return;
  function menor(a, b) { var x = String(a).split('.'), y = String(b).split('.'), i, d; for (i = 0; i < Math.max(x.length, y.length); i++) { d = (+x[i] || 0) - (+y[i] || 0); if (d) return d < 0; } return false; }
  // qué aplicación es y qué versión tiene; null si es la web común o no se puede saber
  function instalada(ua, busqueda) {
    var a = /CalexApp\/([0-9.]+)/.exec(ua);
    if (a) return { tipo: /CalexTV/.test(ua) ? 'tv' : /CalexAuto/.test(ua) ? 'auto' : 'app', ver: a[1] };
    var v = /[?&]v=([0-9]+(?:\.[0-9]+)+)(?:&|$)/.exec(busqueda || '');
    try { if (v) sessionStorage.setItem('calex-exe', v[1]); else v = [0, sessionStorage.getItem('calex-exe')]; } catch (e) {}
    return v && v[1] && /Windows/.test(ua) ? { tipo: 'exe', ver: v[1] } : null;
  }
  var yo = instalada(navigator.userAgent, location.search), velo = null;
  function bloquear(j) {
    if (velo) return;
    var url = location.origin + '/descargas/' + j[yo.tipo];
    velo = document.createElement('div'); velo.id = 'cx-obligatorio'; velo.setAttribute('role', 'alertdialog'); velo.setAttribute('aria-modal', 'true'); velo.setAttribute('aria-label', 'Actualización necesaria');
    velo.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;box-sizing:border-box;text-align:center;background:#0b0d1a;color:#f2f3f8;font:16px/1.5 system-ui,sans-serif;overflow:auto';
    var t = document.createElement('div'); t.style.cssText = 'font-size:25px;font-weight:700'; t.textContent = 'Actualice Calex para continuar';
    var p = document.createElement('div'); p.style.cssText = 'max-width:420px;color:#c3c6d6'; p.textContent = 'Tiene la versión ' + yo.ver + ' y la actual es la ' + j.version + '. Esta versión ya no se puede usar. Sus charlas se conservan en su cuenta.';
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Actualizar ahora';
    b.style.cssText = 'border:0;border-radius:999px;padding:14px 30px;font:700 16px system-ui,sans-serif;color:#fff;background:linear-gradient(135deg,#5c76ff,#a05cff);cursor:pointer';
    var n = document.createElement('div'); n.style.cssText = 'max-width:420px;font-size:13px;color:#9a9db0'; n.textContent = 'Si no empieza la descarga, entre a calex.pages.dev desde el navegador.';
    b.onclick = function () {
      var N = window.CalexNative;
      try {
        if (N && N.update && yo.tipo !== 'exe') { N.update(url); n.textContent = 'Descargando. Confirme la instalación cuando aparezca.'; return; }
        if (N && N.openExternal) { N.openExternal(url); n.textContent = 'Se abrió la descarga en el navegador.'; return; }
      } catch (e) {}
      var l = document.createElement('a'); l.href = url; l.download = j[yo.tipo]; velo.appendChild(l); l.click(); l.remove();
      n.textContent = 'Descargando ' + j[yo.tipo] + '. Ábralo para instalar y vuelva a abrir Calex.';
    };
    velo.appendChild(t); velo.appendChild(p); velo.appendChild(b); velo.appendChild(n);
    document.documentElement.appendChild(velo);
    Array.prototype.forEach.call(document.body ? document.body.children : [], function (e) { e.inert = true; });
    ['keydown', 'keyup', 'keypress'].forEach(function (tipo) { window.addEventListener(tipo, function (e) { if (e.target !== b) { e.stopImmediatePropagation(); e.preventDefault(); b.focus(); } }, true); });
    b.focus();
  }
  function revisar(j) { if (yo && j && j.version && j[yo.tipo] && menor(yo.ver, j.version)) { bloquear(j); return true; } return false; }
  function consultar() {
    if (!yo || velo) return;
    fetch('/descargas/version.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!j) return; try { localStorage.setItem('calex-version', JSON.stringify(j)); } catch (e) {} revisar(j); }).catch(function () {});
  }
  // sin conexión vale lo último que se supo
  try { revisar(JSON.parse(localStorage.getItem('calex-version'))); } catch (e) {}
  consultar(); setInterval(consultar, 30 * 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) consultar(); });
  window.CalexObligatorio = { instalada: instalada, menor: menor, probar: function (app, j) { yo = app; return revisar(j); } };
})();
