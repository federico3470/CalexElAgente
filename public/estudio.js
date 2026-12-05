/* Calex · Estudio: crear imágenes, editarlas en el propio equipo y armar videos con ellas. */
(function () {
  'use strict';
  if (window.CalexEstudio || /[?&]assist=/.test(location.search)) return;
  var $id = function (i) { return document.getElementById(i); };
  function el(t, a, h) { var e = document.createElement(t), k; for (k in a || {}) e.setAttribute(k, a[k]); if (h !== undefined) e.innerHTML = h; return e; }
  var CSS = '.cxe{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.72)}' +
    '.cxe>div{display:flex;flex-direction:column;gap:10px;width:min(760px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:16px;border-radius:24px;background:var(--panel,#17181d);color:var(--txt,#eee);border:1px solid var(--line,#333)}' +
    '.cxe header{display:flex;align-items:center;gap:8px}.cxe header b{flex:1;font-size:19px}.cxe .fila{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    'html:root body:not(#_):not(#__):not(#___) .cxe button,html:root body:not(#_):not(#__):not(#___) .cxfig button{padding:8px 14px!important;border:1px solid var(--line,#444)!important;border-radius:99px!important;background:transparent!important;color:var(--txt,#eee)!important;font-size:13.5px!important;font-variant-caps:normal!important;letter-spacing:0!important;cursor:pointer!important}html:root body:not(#_):not(#__):not(#___) .cxe button.p{background:var(--acc,#4f8bff)!important;border-color:var(--acc,#4f8bff)!important;color:var(--onacc,#fff)!important}html:root body:not(#_):not(#__):not(#___) .cxe button:disabled{opacity:.45!important}' +
    '.cxe input[type=text],.cxe textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#444);background:var(--bg,#101116);color:inherit;font:inherit}' +
    '.cxe canvas,.cxe video,.cxe img.v{display:block;max-width:100%;max-height:48vh;margin:0 auto;border-radius:14px;background:#000}.cxe label{display:flex;align-items:center;gap:8px;font-size:13px}.cxe .nota{font-size:12.5px;color:var(--mut,#999)}' +
    '.cxfig{margin:6px 0;max-width:420px;flex:none}.cxfig img{display:block;width:100%;border-radius:18px}.cxfig div{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}';
  function ventana(titulo) {
    var v = el('div', { 'class': 'cxe' }, '<div role="dialog" aria-modal="true"><header><b></b><button type="button">Cerrar</button></header></div>'), caja = v.firstChild;
    caja.setAttribute('aria-label', titulo); caja.querySelector('b').textContent = titulo;
    function cerrar() { v.remove(); removeEventListener('keydown', tecla, true); if (v.alCerrar) v.alCerrar(); }
    function tecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } }
    caja.querySelector('header button').onclick = cerrar; addEventListener('keydown', tecla, true); document.body.appendChild(v);
    return { v: v, caja: caja, cerrar: cerrar };
  }
  function boton(donde, texto, fn, p) { var b = el('button', { type: 'button' }); b.textContent = texto; if (p) b.className = 'p'; b.onclick = fn; donde.appendChild(b); return b; }
  function bajar(url, nombre) { var a = el('a', { href: url, download: nombre }); document.body.appendChild(a); a.click(); a.remove(); }
  function cargar(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function elegir(varias) { return new Promise(function (ok) { var i = el('input', { type: 'file', accept: 'image/*' }); if (varias) i.multiple = true; i.onchange = function () { ok(Array.prototype.slice.call(i.files || [], 0, 12)); }; i.click(); }); }
  function url(f) { return URL.createObjectURL(f); }

  /* ---------- crear ---------- */
  function generar(pedido) {
    return fetch('/imagen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pedido: pedido }) }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !/^data:image\/(jpeg|png);base64,/.test(j.imagen || '')) throw new Error(j.error || 'No se pudo crear la imagen'); return j.imagen; }); });
  }
  function figura(src, pie) {
    var f = el('figure', { 'class': 'cxfig' }, '<img alt=""><div></div>'); f.firstChild.src = src; f.firstChild.alt = pie;
    var b = f.lastChild; boton(b, 'Editar', function () { editor(src); }); boton(b, 'Descargar', function () { bajar(src, 'calex-imagen.jpg'); }); boton(b, 'Hacer video', function () { video([src]); });
    return f;
  }
  function enChat(pedido) {
    var log = $id('log'); if (!log) return; var v = log.querySelector('.empty'); if (v) v.remove(); if (window.tvShow) window.tvShow('chat');
    add('u', pedido); var m = add('a', 'Creando la imagen…'); log.scrollTop = log.scrollHeight;
    generar(pedido).then(function (src) { m.textContent = 'Aquí está.'; log.insertBefore(figura(src, pedido), m.nextSibling); setTimeout(function () { log.scrollTop = log.scrollHeight; }, 60); }).catch(function (e) { m.textContent = e.message; });
  }

  /* ---------- editar ---------- */
  function editor(src) {
    cargar(src).then(function (img) {
      var w = ventana('Editar imagen'), c = el('canvas'), g = c.getContext('2d');
      var s = { giro: 0, espejo: false, brillo: 100, contraste: 100, color: 100, filtro: '', desenfoque: 0, forma: 0, texto: '' };
      function pintar() {
        var k = Math.min(1, 2000 / Math.max(img.width, img.height)), iw = img.width * k, ih = img.height * k, rot = s.giro % 180 !== 0, W = rot ? ih : iw, H = rot ? iw : ih;
        var cw = W, ch = H; if (s.forma) { if (W / H > s.forma) cw = H * s.forma; else ch = W / s.forma; }
        c.width = Math.round(cw); c.height = Math.round(ch);
        g.save(); g.filter = 'brightness(' + s.brillo + '%) contrast(' + s.contraste + '%) saturate(' + s.color + '%) blur(' + s.desenfoque + 'px) ' + s.filtro;
        g.translate(c.width / 2, c.height / 2); g.rotate(s.giro * Math.PI / 180); if (s.espejo) g.scale(-1, 1); g.drawImage(img, -iw / 2, -ih / 2, iw, ih); g.restore();
        if (s.texto) { var t = Math.max(18, c.width / 16); g.font = '700 ' + t + 'px system-ui'; g.textAlign = 'center'; g.lineWidth = t / 6; g.strokeStyle = 'rgba(0,0,0,.75)'; g.fillStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(s.texto, c.width / 2, c.height - t, c.width * .94); g.fillText(s.texto, c.width / 2, c.height - t, c.width * .94); }
      }
      w.caja.appendChild(c);
      var f1 = el('div', { 'class': 'fila' }); w.caja.appendChild(f1);
      boton(f1, 'Girar', function () { s.giro = (s.giro + 90) % 360; pintar(); }); boton(f1, 'Espejo', function () { s.espejo = !s.espejo; pintar(); });
      [['Original', 0], ['Cuadrada', 1], ['Vertical 9:16', 9 / 16], ['Horizontal 16:9', 16 / 9]].forEach(function (x) { boton(f1, x[0], function () { s.forma = x[1]; pintar(); }); });
      var f2 = el('div', { 'class': 'fila' }); w.caja.appendChild(f2);
      [['Normal', ''], ['Blanco y negro', 'grayscale(1)'], ['Sepia', 'sepia(.9)'], ['Cálido', 'sepia(.3) saturate(1.3)'], ['Frío', 'hue-rotate(18deg) saturate(1.1)']].forEach(function (x) { boton(f2, x[0], function () { s.filtro = x[1]; pintar(); }); });
      var f3 = el('div', { 'class': 'fila' }); w.caja.appendChild(f3);
      [['Brillo', 'brillo', 40, 180], ['Contraste', 'contraste', 40, 180], ['Color', 'color', 0, 220], ['Desenfoque', 'desenfoque', 0, 12]].forEach(function (x) { var l = el('label'); l.textContent = x[0]; var r = el('input', { type: 'range', min: x[2], max: x[3] }); r.value = s[x[1]]; r.oninput = function () { s[x[1]] = +r.value; pintar(); }; l.appendChild(r); f3.appendChild(l); });
      var t = el('input', { type: 'text', maxlength: '80', placeholder: 'Texto sobre la imagen (opcional)', 'aria-label': 'Texto sobre la imagen' }); t.oninput = function () { s.texto = t.value; pintar(); }; w.caja.appendChild(t);
      var f4 = el('div', { 'class': 'fila' }); w.caja.appendChild(f4);
      boton(f4, 'Descargar', function () { bajar(c.toDataURL('image/png'), 'calex-editada.png'); }, true);
      boton(f4, 'Preguntar sobre esta imagen', function () { var d = c.toDataURL('image/jpeg', .85); w.cerrar(); IMGS.push(d); renderPrev(); $id('q').focus(); });
      boton(f4, 'Hacer video', function () { var d = c.toDataURL('image/jpeg', .9); w.cerrar(); video([d]); });
      pintar();
    }).catch(function () { alert('No se pudo abrir la imagen.'); });
  }

  /* ---------- video con las imágenes ---------- */
  function video(fuentes) {
    var w = ventana('Crear video'), lista = fuentes.slice(), activo = true;
    w.v.alCerrar = function () { activo = false; };
    var info = el('div', { 'class': 'nota' }), titulos = el('textarea', { rows: '3', placeholder: 'Un título por línea (uno para cada imagen, opcional)', 'aria-label': 'Títulos' });
    function contar() { info.textContent = lista.length + (lista.length === 1 ? ' imagen' : ' imágenes') + '. El video se arma en este equipo, con movimiento y transiciones.'; }
    w.caja.appendChild(info); var f0 = el('div', { 'class': 'fila' }); w.caja.appendChild(f0); boton(f0, 'Agregar imágenes', function () { elegir(true).then(function (l) { lista = lista.concat(l.map(url)).slice(0, 12); contar(); }); });
    var forma = el('select', { 'aria-label': 'Forma del video' }, '<option value="720x1280">Vertical (TikTok)</option><option value="1280x720">Horizontal</option><option value="1080x1080">Cuadrado</option>'); f0.appendChild(forma);
    var seg = el('select', { 'aria-label': 'Segundos por imagen' }, '<option value="2">2 s por imagen</option><option value="3" selected>3 s por imagen</option><option value="5">5 s por imagen</option>'); f0.appendChild(seg);
    w.caja.appendChild(titulos); var c = el('canvas'); w.caja.appendChild(c); var f = el('div', { 'class': 'fila' }); w.caja.appendChild(f); contar();
    var crear = boton(f, 'Crear video', function () {
      if (!lista.length) { info.textContent = 'Agregue al menos una imagen.'; return; }
      if (!window.MediaRecorder || !c.captureStream) { info.textContent = 'Este equipo no puede grabar video. Pruebe en Chrome o Edge.'; return; }
      crear.disabled = true; info.textContent = 'Grabando…';
      Promise.all(lista.map(cargar)).then(function (imgs) {
        var d = forma.value.split('x'), W = +d[0], H = +d[1], dur = +seg.value * 1000, total = dur * imgs.length, lineas = titulos.value.split('\n'), g = c.getContext('2d'); c.width = W; c.height = H;
        var tipo = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
        function una(i, p, alfa) { var im = imgs[i], z = Math.max(W / im.width, H / im.height) * (1 + .12 * (i % 2 ? 1 - p : p)); g.globalAlpha = alfa; g.drawImage(im, (W - im.width * z) / 2, (H - im.height * z) / 2, im.width * z, im.height * z); var t = (lineas[i] || '').trim(); if (t) { var s = W / 16; g.font = '700 ' + s + 'px system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = s / 6; g.strokeStyle = 'rgba(0,0,0,.7)'; g.fillStyle = '#fff'; g.strokeText(t, W / 2, H * .86, W * .9); g.fillText(t, W / 2, H * .86, W * .9); } g.globalAlpha = 1; }
        function cuadro(ms) { var i = Math.min(imgs.length - 1, Math.floor(ms / dur)), p = Math.min(1, ms / dur - i); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); una(i, p, 1); if (i < imgs.length - 1 && p > .84) una(i + 1, 0, (p - .84) / .16); }
        cuadro(0);
        var rec = new MediaRecorder(c.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 5e6 }), partes = [];
        rec.ondataavailable = function (e) { if (e.data.size) partes.push(e.data); };
        rec.onstop = function () { if (!activo) return; var b = new Blob(partes, { type: tipo.split(';')[0] }), u = url(b), ext = /mp4/.test(tipo) ? 'mp4' : 'webm'; var v = el('video', { controls: '', playsinline: '' }); v.src = u; c.replaceWith(v); info.textContent = 'Video listo (' + ext.toUpperCase() + ').'; boton(f, 'Descargar video', function () { bajar(u, 'calex-video.' + ext); }, true); };
        rec.start(); var ini = performance.now();
        var reloj = setInterval(function () { var ms = performance.now() - ini; if (!activo || ms >= total) { clearInterval(reloj); if (rec.state !== 'inactive') rec.stop(); return; } cuadro(ms); info.textContent = 'Grabando… ' + Math.round(ms / total * 100) + ' %'; }, 33);
      }).catch(function () { crear.disabled = false; info.textContent = 'No se pudo crear el video.'; });
    }, true);
  }

  function abrir() {
    var w = ventana('Imágenes y video');
    var t = el('textarea', { rows: '2', maxlength: '600', placeholder: 'Describa la imagen: un faro al atardecer, estilo acuarela', 'aria-label': 'Descripción de la imagen' }); w.caja.appendChild(t);
    var f = el('div', { 'class': 'fila' }); w.caja.appendChild(f); var r = el('div'); var n = el('div', { 'class': 'nota' }); n.textContent = 'Las imágenes se crean en la nube; la edición y los videos se hacen en este equipo.';
    var b = boton(f, 'Crear imagen', function () { var p = t.value.trim(); if (!p) { t.focus(); return; } b.disabled = true; r.textContent = 'Creando…'; generar(p).then(function (src) { r.textContent = ''; r.appendChild(figura(src, p)); }).catch(function (e) { r.textContent = e.message; }).then(function () { b.disabled = false; }); }, true);
    boton(f, 'Editar una imagen', function () { elegir(false).then(function (l) { if (l[0]) { w.cerrar(); editor(url(l[0])); } }); });
    boton(f, 'Crear un video', function () { w.cerrar(); video([]); });
    w.caja.appendChild(r); w.caja.appendChild(n); t.focus();
  }
  var PIDE = /^\s*(?:calex[,:]?\s+)?(?:cre[aá](?:me)?|gener[aá](?:me)?|dibuj[aá](?:me)?|haz(?:me)?|hac[eé](?:me)?)\s+(?:una?\s+)?(?:imagen|dibujo|ilustraci[oó]n|foto|logo)\b/i;
  function iniciar() {
    var st = el('style', { id: 'calex-estudio' }); st.textContent = CSS; document.head.appendChild(st);
    var ref = $id('bfn');
    if (ref) { var d = el('div', { 'class': 'sh', style: 'padding-bottom:0' }), b = el('button', { type: 'button', id: 'cxbimg' }); b.textContent = 'Imágenes y video'; b.onclick = function () { if (innerWidth < 760) $id('side').classList.add('hide'); abrir(); }; d.appendChild(b); ref.parentNode.parentNode.insertBefore(d, ref.parentNode); }
    document.addEventListener('submit', function (e) {
      var q = $id('q'); if (!q || !e.target || e.target.id !== 'row' || (typeof busy !== 'undefined' && busy) || (typeof IMGS !== 'undefined' && IMGS.length) || !PIDE.test(q.value)) return;
      e.preventDefault(); e.stopImmediatePropagation(); var p = q.value.trim(); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); enChat(p);
    }, true);
  }
  window.CalexEstudio = { abrir: abrir, editor: editor, video: video, pide: function (t) { return PIDE.test(t); } };
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar);
})();
