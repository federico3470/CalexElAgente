/* Guíame en tiempo real: usted dice qué quiere hacer, comparte la pantalla y recibe un paso por vez, con voz.
   Cuando la pantalla cambia, mira de nuevo. No pulsa nada por usted. */
(function () {
  'use strict';
  if (window.CalexGuia || /CalexTV|CalexAuto/.test(navigator.userAgent)) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = null; // sesión de guía
  var puedeVer = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);

  var css = document.createElement('style');
  css.textContent = '#gtbtn{position:fixed;right:14px;bottom:104px;z-index:60;border:1px solid #ffffff2e;border-radius:999px;padding:11px 18px;background:linear-gradient(135deg,#5c76ff,#a05cff);color:#fff;font:600 14px system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 8px 28px #0007;cursor:pointer;text-transform:none}'
    + '#gtp{position:fixed;right:14px;bottom:104px;z-index:61;width:min(380px,calc(100vw - 28px));max-height:70vh;overflow:auto;display:none;background:#12131cf2;color:#f2f3f8;border:1px solid #ffffff24;border-radius:22px;padding:16px;font:15px/1.45 system-ui,sans-serif;box-shadow:0 18px 60px #000a;box-sizing:border-box}'
    + '#gtp.on{display:block}#gtp *{box-sizing:border-box;text-transform:none;letter-spacing:normal}#gtp h3{margin:0 0 8px;font-size:16px;color:#fff}#gtp textarea{width:100%;min-height:62px;border-radius:12px;border:1px solid #ffffff26;background:#ffffff0d;color:#fff;padding:10px;font:inherit}'
    + '#gtp .f{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#gtp button{border:1px solid #ffffff26;background:#ffffff12;color:#fff;border-radius:12px;padding:9px 13px;font:600 13px system-ui,sans-serif;cursor:pointer}#gtp button.p{background:linear-gradient(135deg,#5c76ff,#a05cff);border-color:transparent}'
    + '#gtpaso{font-size:17px;margin:6px 0;white-space:pre-wrap}#gtp small{display:block;color:#b9bccb;font-size:12px;margin-top:8px}'
    + 'body.tv #gtbtn{display:none}';
  document.head.appendChild(css);

  var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'gtbtn'; btn.textContent = 'Guíame';
  btn.setAttribute('aria-label', 'Guíame en tiempo real');
  var p = document.createElement('div'); p.id = 'gtp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Guíame en tiempo real');
  document.body.appendChild(btn); document.body.appendChild(p);

  function el(sel) { return p.querySelector(sel) || (S && S.pip && S.pip.document.querySelector(sel)); }
  function inicio(texto) {
    p.innerHTML = '<h3>Guíame en tiempo real</h3><textarea id="gtq" maxlength="300" placeholder="¿Qué quiere hacer? Por ejemplo: publicar una bici en Marketplace"></textarea>'
      + '<div class="f"><button type="button" class="p" id="gtgo">' + (puedeVer ? 'Compartir pantalla y empezar' : 'Empezar') + '</button><button type="button" id="gtx">Cerrar</button></div>'
      + '<small>' + (puedeVer ? 'Se enviará a Calex una captura de lo que comparta, solo mientras la guía esté abierta. Use Pausa antes de mostrar contraseñas o datos del banco.' : 'En este equipo no se puede compartir la pantalla: envíe una captura en cada paso.') + '</small>';
    p.classList.add('on'); btn.style.display = 'none';
    $('gtq').value = texto || ''; $('gtq').focus();
    $('gtx').onclick = cerrar;
    $('gtgo').onclick = empezar;
  }
  function empezar() {
    var meta = $('gtq').value.trim(); if (!meta) { $('gtq').focus(); return; }
    var s = { meta: meta, pasos: [], chat: null, video: null, pistas: null, pausa: false, ocupado: false, voz: true, n: 0, antes: null, cambio: false, ultimo: 0, ctl: null, pip: null, foto: null };
    var pedir = puedeVer ? navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false }) : Promise.resolve(null);
    pedir.then(function (st) {
      S = s; pantalla();
      if (!st) { paso(); return; }
      s.pistas = st; var v = s.video = document.createElement('video'); v.muted = true; v.srcObject = st;
      st.getVideoTracks()[0].onended = function () { if (S === s) cerrar(); };
      return v.play().then(function () { s.reloj = setInterval(vigilar, 1500); setTimeout(paso, 700); });
    }).catch(function () { var sm = p.querySelector('small'); if (sm) sm.textContent = 'No se compartió la pantalla. Toque el botón y elija qué pantalla mostrar.'; });
  }
  function pantalla() {
    p.innerHTML = '<div id="gtcaja"><h3 id="gtmeta"></h3><div id="gtpaso" aria-live="polite">Mirando…</div>'
      + '<div class="f">' + (S && puedeVer ? '' : '<button type="button" class="p" id="gtfoto">Enviar captura</button>')
      + '<button type="button" class="p" id="gtsig">Listo, siguiente</button><button type="button" id="gtrep">Repetir</button><button type="button" id="gtvoz">Voz: sí</button>'
      + (puedeVer ? '<button type="button" id="gtpau">Pausa</button>' : '') + (window.documentPictureInPicture ? '<button type="button" id="gtfl">Ventana flotante</button>' : '')
      + '<button type="button" id="gtfin">Terminar</button></div><input type="file" id="gtarch" accept="image/*" hidden><small id="gtn">No pulso nada por usted: usted toca y yo le indico.</small></div>';
    el('#gtmeta').textContent = S.meta;
    el('#gtsig').onclick = function () { paso('Ya hice el paso anterior.'); };
    el('#gtrep').onclick = function () { decir(S.pasos[S.pasos.length - 1]); };
    el('#gtvoz').onclick = function (e) { S.voz = !S.voz; e.target.textContent = 'Voz: ' + (S.voz ? 'sí' : 'no'); if (!S.voz) callar(); };
    el('#gtfin').onclick = cerrar;
    var pa = el('#gtpau'); if (pa) pa.onclick = function () { S.pausa = !S.pausa; pa.textContent = S.pausa ? 'Seguir' : 'Pausa'; el('#gtn').textContent = S.pausa ? 'En pausa: no se envía nada.' : 'Mirando de nuevo.'; if (S.pausa) { callar(); if (S.ctl) S.ctl.abort(); } };
    var fl = el('#gtfl'); if (fl) fl.onclick = flotar;
    var f = el('#gtfoto'); if (f) { var a = el('#gtarch'); f.onclick = function () { a.click(); }; a.onchange = function () { var x = a.files[0]; if (!x) return; leer(x).then(function (d) { S.foto = d; paso('Le envío cómo se ve ahora.'); }); a.value = ''; }; }
  }
  function leer(file) {
    return new Promise(function (ok) { var img = new Image(), u = URL.createObjectURL(file); img.onload = function () { ok(lienzo(img, img.width, img.height)); URL.revokeObjectURL(u); }; img.src = u; });
  }
  function lienzo(src, w, h) {
    var k = Math.min(1, 1440 / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.72);
  }
  function captura() {
    if (S.video && S.video.videoWidth) return lienzo(S.video, S.video.videoWidth, S.video.videoHeight);
    var f = S.foto; S.foto = null; return f;
  }
  // cuando la pantalla cambia y después se queda quieta, se pide el paso siguiente
  function vigilar() {
    if (!S || S.pausa || S.ocupado || !S.video || !S.video.videoWidth) return;
    var c = document.createElement('canvas'); c.width = 48; c.height = 27; var x = c.getContext('2d'); x.drawImage(S.video, 0, 0, 48, 27);
    var d = x.getImageData(0, 0, 48, 27).data, a = S.antes, n = 0, i; S.antes = d; if (!a) return;
    for (i = 0; i < d.length; i += 4) if (Math.abs(d[i] - a[i]) + Math.abs(d[i + 1] - a[i + 1]) + Math.abs(d[i + 2] - a[i + 2]) > 60) n++;
    if (n > 90) S.cambio = true;
    else if (n < 20 && S.cambio && Date.now() - S.ultimo > 8000 && S.n < 40) { S.cambio = false; paso('La pantalla cambió.'); }
  }
  function paso(nota) {
    var s = S; if (!s || s.ocupado || s.pausa) return;
    var img = captura();
    if (!img && !puedeVer && s.pasos.length && !nota) return;
    s.ocupado = true; s.n++; s.ultimo = Date.now(); el('#gtn').textContent = 'Mirando…';
    var msg = 'GUÍA EN VIVO. Objetivo del usuario: «' + s.meta + '». ' + (s.pasos.length ? 'Indicaciones ya dadas: ' + s.pasos.slice(-4).join(' | ') + '. ' : '') + (nota || '')
      + (img ? ' Mire la imagen de su pantalla actual.' : '') + ' Responda SOLO con el siguiente paso, en una o dos frases cortas, nombrando el botón o campo exacto y dónde está. Si el paso anterior no se completó, explíquelo de otra forma. Si el objetivo ya está logrado, empiece con «Listo». No pida contraseñas ni códigos.';
    s.ctl = new AbortController(); var reloj = setTimeout(function () { s.ctl.abort(); }, 60000);
    fetch('/chat', { method: 'POST', signal: s.ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg, chatId: s.chat || undefined, images: img ? [img] : [], soloTexto: true, level: 25, effort: 'fast', model: ($('sm') || {}).value }) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) { var m = ''; try { m = JSON.parse(t).error; } catch (e) {} throw new Error(m || 'error ' + r.status); } return t; }); })
      .then(function (t) {
        var out = '', err = '';
        t.split('\n').forEach(function (l) { if (l.indexOf('data:')) return; try { var e = JSON.parse(l.slice(5)); if (e.type === 'chat') s.chat = e.id; else if (e.type === 'token') out += e.text || ''; else if (e.type === 'error') err = e.text || e.error; } catch (x) {} });
        out = out.replace(/\*\*/g, '').trim(); if (!out) throw new Error(err || 'sin respuesta');
        if (S !== s || s.pausa) return;
        s.pasos.push(out.slice(0, 300)); el('#gtpaso').textContent = out; el('#gtn').textContent = 'Paso ' + s.pasos.length + (s.video ? '. Cuando la pantalla cambie, miro de nuevo.' : '.'); decir(out);
      })
      .catch(function (e) { if (S === s && !s.pausa) el('#gtn').textContent = 'No pude mirar (' + e.message + '). Toque «Listo, siguiente» para reintentar.'; })
      .then(function () { clearTimeout(reloj); s.ocupado = false; s.antes = null; s.cambio = false; });
  }
  function decir(t) { if (!S || !S.voz || !t || !window.speechSynthesis) return; callar(); var u = new SpeechSynthesisUtterance(t); u.lang = 'es-AR'; var v = speechSynthesis.getVoices().filter(function (x) { return /^es/i.test(x.lang); }); var h = v.filter(function (x) { return /tom[aá]s|jorge|pablo|alvaro|álvaro|male|diego/i.test(x.name); })[0] || v[0]; if (h) u.voice = h; speechSynthesis.speak(u); }
  function callar() { try { speechSynthesis.cancel(); } catch (e) {} }
  // ventanita que queda por encima de los demás programas
  function flotar() {
    window.documentPictureInPicture.requestWindow({ width: 380, height: 300 }).then(function (w) {
      if (!S) { w.close(); return; } S.pip = w; w.document.head.appendChild(css.cloneNode(true)); w.document.body.style.cssText = 'margin:0;background:#12131c';
      var caja = $('gtcaja'), marco = w.document.createElement('div'); marco.id = 'gtp'; marco.className = 'on'; marco.style.cssText = 'position:static;width:100%;max-height:none;border:0;border-radius:0;box-shadow:none';
      marco.appendChild(caja); w.document.body.appendChild(marco); p.classList.remove('on');
      w.addEventListener('pagehide', function () { if (S && S.pip === w) { S.pip = null; p.appendChild(caja); p.classList.add('on'); } });
    }).catch(function () {});
  }
  function cerrar() {
    var s = S; S = null; callar();
    if (s) { clearInterval(s.reloj); if (s.ctl) s.ctl.abort(); if (s.pistas) s.pistas.getTracks().forEach(function (t) { t.stop(); }); if (s.pip) try { s.pip.close(); } catch (e) {} if (s.chat) fetch('/chats/' + encodeURIComponent(s.chat), { method: 'DELETE' }).catch(function () {}); }
    p.classList.remove('on'); p.innerHTML = ''; btn.style.display = '';
  }
  btn.onclick = function () { inicio(''); };
  // escribir «guíame para…» en la charla abre la guía con ese objetivo
  window.addEventListener('submit', function (e) {
    var q = $('q'); if (!q || !e.target || e.target.id !== 'row') return;
    var m = /^\s*gu[ií](?:a|e)me(?:\s+en tiempo real)?(?:\s+(?:para|a|en)\s+|\s*[:,]\s*|\s*$)(.*)$/i.exec(q.value); if (!m) return;
    e.preventDefault(); e.stopImmediatePropagation(); q.value = ''; if (!S) inicio(m[1].trim());
  }, true);
  window.CalexGuia = { abrir: inicio, cerrar: cerrar };
})();
