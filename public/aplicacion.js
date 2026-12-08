/* Calex · capa de aplicación: bienvenida de primer uso, paleta de comandos, avisos,
   estado del servicio, instalación como app y atajos. Se apoya en la interfaz existente. */
(function () {
  "use strict";
  var byId = function (id) { return document.getElementById(id); };
  var toArr = function (n) { return [].slice.call(n); };

  var LOCAL = false;
  try {
    LOCAL = /^(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
    if (typeof IS_LOCAL !== "undefined" && IS_LOCAL) LOCAL = true;
  } catch (e) {}

  var brandEl = document.querySelector("header .brand .name");
  var persona = (brandEl && brandEl.textContent || "").trim();
  persona = persona ? persona.charAt(0).toUpperCase() + persona.slice(1).toLowerCase() : "Calex";
  var BASE_TITLE = document.title || persona;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var PATHS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2.1-1 1.5-2.1-.7-1.2-.2-2.4 1.2-2.4h2.4A3.9 3.9 0 0 0 21 12.6 9 9 0 0 0 12 3z"/><circle cx="7.5" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="8" r=".9" fill="currentColor" stroke="none"/>',
    link: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    install: '<path d="M12 3v10M8 9l4 4 4-4M4 16v3h16v-3"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7 14h10"/>',
    sparkle: '<path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    bolt: '<path d="M13 2L4.5 13H11l-1 9 8.5-11H12z"/>',
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>'
  };
  function ico(n, s) {
    return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PATHS[n] || "") + "</svg>";
  }
  function norm(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s;
  }

  /* ---------------- avisos (toasts) ---------------- */
  var toBox = null;
  function toast(msg, tipo) {
    tipo = tipo === "bad" || tipo === "info" ? tipo : "ok";
    if (!toBox) { toBox = document.createElement("div"); toBox.id = "cxto"; document.body.appendChild(toBox); }
    var d = document.createElement("div");
    d.className = "cxt " + tipo;
    d.setAttribute("role", "status");
    d.innerHTML = ico(tipo === "ok" ? "check" : tipo === "bad" ? "alert" : "info");
    var s = document.createElement("span");
    s.textContent = msg;
    d.appendChild(s);
    toBox.appendChild(d);
    while (toBox.children.length > 3) toBox.removeChild(toBox.firstChild);
    setTimeout(function () {
      d.classList.add("out");
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 240);
    }, 3800);
  }

  /* ---------------- estado del servicio ---------------- */
  var EST = { el: null, last: "" };
  function pintarEstado(clase, txt, title) {
    if (!EST.el) return;
    EST.el.className = "stat " + clase;
    var b = EST.el.querySelector("b");
    if (b) b.textContent = txt;
    EST.el.title = title;
    EST.last = clase;
  }
  function ping() {
    if (!EST.el) return;
    if (!LOCAL && !navigator.onLine) {
      pintarEstado("warn", "Sin conexión", "No hay conexión a internet. Puede seguir leyendo sus charlas.");
      return;
    }
    var c = null, t = 0;
    try { c = new AbortController(); t = setTimeout(function () { try { c.abort(); } catch (e) {} }, 4500); } catch (e) {}
    fetch("/models", { cache: "no-store", signal: c ? c.signal : undefined })
      .then(function (r) {
        clearTimeout(t);
        if (r.ok) pintarEstado("ok", LOCAL ? "IA local" : "En línea", LOCAL ? "Su inteligencia artificial corre en este equipo: funciona sin internet. Haga clic para revisar la configuración." : "Servicio disponible. Haga clic para revisar la configuración.");
        else pintarEstado("bad", LOCAL ? "Sin servicio" : "Sin conexión", "El servicio no respondió. Haga clic para revisar la configuración.");
      })
      .catch(function () {
        clearTimeout(t);
        pintarEstado(LOCAL ? "bad" : "warn", LOCAL ? "Sin servicio" : "Sin conexión", "No se pudo contactar al servicio. Haga clic para revisar la configuración.");
      });
  }
  function crearEstado() {
    if (document.body.classList.contains("tv") || document.body.classList.contains("assist")) return;
    var brand = document.querySelector("header .brand");
    if (!brand || byId("stat")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "stat";
    b.className = "stat";
    b.setAttribute("aria-live", "polite");
    b.innerHTML = "<i></i><b>Comprobando</b>";
    b.onclick = function () { var bs = byId("bs"); if (bs) bs.click(); };
    brand.insertAdjacentElement("afterend", b);
    EST.el = b;
    ping();
    setInterval(function () { if (document.visibilityState === "visible") ping(); }, 90000);
    addEventListener("online", function () {
      if (EST.last === "warn" || EST.last === "bad") toast("Conexión restablecida.", "ok");
      ping();
    });
    addEventListener("offline", function () { if (!LOCAL) pintarEstado("warn", "Sin conexión", "No hay conexión a internet. Puede seguir leyendo sus charlas."); });
  }

  /* ---------------- paleta de comandos ---------------- */
  var PAL = { root: null, q: null, list: null, prev: null }, palItems = [], palSel = 0;

  function abrirCode() {
    if (typeof window.abrirCode === "function") { window.abrirCode(); return; }
    var x = toArr(document.querySelectorAll("button,a,div,span")).filter(function (n) { return (n.textContent || "").trim() === "Code" && n.offsetParent; });
    if (x.length) { x[0].click(); return; }
    toast("Code no está disponible en esta pantalla.", "info");
  }
  function irAjustes() { var bs = byId("bs"); if (bs) bs.click(); }
  function irApariencia() {
    irAjustes();
    var n = 0;
    (function esperar() {
      var ov = byId("ov"), t = byId("thset");
      if (ov && ov.classList.contains("on") && t) { t.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      if (n++ < 30) setTimeout(esperar, 120);
    })();
  }
  function irConectores() { var b = byId("bcn"); if (b) b.click(); }
  function irFunciones() { var b = byId("bfn"); if (b) b.click(); }
  function irBuscar() {
    var side = byId("side");
    if (side && side.classList.contains("hide")) { var bt = byId("bt"); if (bt) bt.click(); }
    setTimeout(function () { var hs = byId("hs"); if (hs) hs.focus(); }, 120);
  }
  function exportar() { var b = byId("exp"); if (b) b.click(); }

  function acciones() {
    return [
      { t: "Nueva charla", s: "Empiece con una página en blanco", k: "nueva charla chat conversacion", ic: "plus", run: function () { var b = byId("bn"); if (b) b.click(); } },
      { t: "Abrir Code", s: "Su espacio de código con archivos", k: "code codigo programar", ic: "code", run: abrirCode },
      { t: "Configuración", s: "Cuenta, apariencia, modelo y privacidad", k: "ajustes configuracion settings", ic: "gear", key: "Ctrl ,", run: irAjustes },
      { t: "Apariencia y temas", s: "24 estilos, tamaño del texto y cristal", k: "tema color apariencia estilo", ic: "palette", run: irApariencia },
      { t: "Conectores", s: "Correo, calendario y servicios vinculados", k: "conectores cuentas vincular", ic: "link", run: irConectores },
      { t: "Funciones", s: "Todas las herramientas de " + persona, k: "funciones herramientas utilidades", ic: "grid", run: irFunciones },
      { t: "Buscar en el historial", s: "Filtre sus charlas guardadas", k: "buscar historial charlas", ic: "search", run: irBuscar },
      { t: "Exportar esta charla", s: "Descargar en Markdown", k: "exportar descargar markdown", ic: "download", run: exportar },
      { t: "Instalar la aplicación", s: "Ventana propia e icono en el inicio", k: "instalar app aplicacion pwa", ic: "install", run: instalarApp },
      { t: "Atajos de teclado", s: "Todo lo que puede hacer sin el ratón", k: "atajos teclado shortcuts", ic: "keyboard", run: abrirAtajos },
      { t: "Ver la bienvenida", s: "La pantalla de presentación otra vez", k: "bienvenida intro presentacion", ic: "sparkle", run: function () { abrirIntro(true); } }
    ];
  }
  function chatsPal() {
    var arr = [];
    try { if (typeof HIST !== "undefined" && HIST && HIST.length) arr = HIST; } catch (e) {}
    return arr.map(function (c) { return { id: c.id, title: (c.title || "Charla sin título").trim() }; });
  }
  function matchPal(txt, q) {
    if (!q) return true;
    var t = norm(txt);
    return q.split(/\s+/).every(function (w) { return t.indexOf(w) >= 0; });
  }
  function ensurePal() {
    if (PAL.root) return;
    var o = document.createElement("div");
    o.id = "cxp";
    o.innerHTML = '<div class="cxb" role="dialog" aria-modal="true" aria-label="Comandos y búsqueda">' +
      '<div class="cxi">' + ico("search", 20) + '<input id="cxsearch" type="text" placeholder="Busque un comando o una charla…" aria-label="Buscar comandos y charlas" autocomplete="off" spellcheck="false"></div>' +
      '<div class="cxl" id="cxl" role="listbox" aria-label="Resultados"></div>' +
      '<div class="cxf2"><span><kbd class="k">↑</kbd><kbd class="k">↓</kbd> moverse</span><span><kbd class="k">↵</kbd> abrir</span><span><kbd class="k">Esc</kbd> cerrar</span></div></div>';
    document.body.appendChild(o);
    PAL.root = o;
    PAL.q = o.querySelector("#cxsearch");
    PAL.list = o.querySelector("#cxl");
    PAL.q.addEventListener("input", renderPal);
    PAL.q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!palItems.length) return;
        palSel = (palSel + (e.key === "ArrowDown" ? 1 : -1) + palItems.length) % palItems.length;
        pintarPal();
      } else if (e.key === "Enter") {
        e.preventDefault();
        corriendo(palSel);
      } else if (e.key === "Escape") {
        e.preventDefault();
        cerrarPal(true);
      }
    });
    o.addEventListener("mousedown", function (e) { if (e.target === o) cerrarPal(true); });
  }
  function seccion(txt) {
    var d = document.createElement("div");
    d.className = "cxs";
    d.textContent = txt;
    PAL.list.appendChild(d);
  }
  function fila(item, kind) {
    var i = palItems.length;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "cxo";
    b.setAttribute("role", "option");
    b.dataset.i = i;
    b.innerHTML = '<span class="ci">' + ico(item.ic, 17) + '</span><span class="ct"><b></b><small></small></span>' + (item.key ? '<kbd class="k ck">' + item.key + "</kbd>" : "");
    b.querySelector("b").textContent = item.t;
    b.querySelector("small").textContent = kind === "chat" ? "Charla guardada" : item.s;
    b.addEventListener("mouseenter", function () { palSel = i; pintarPal(); });
    b.addEventListener("click", function () { corriendo(i); });
    PAL.list.appendChild(b);
    palItems.push(item);
  }
  function renderPal() {
    var q = norm(PAL.q.value).trim();
    palItems = [];
    PAL.list.innerHTML = "";
    var acts = acciones().filter(function (a) { return matchPal(a.t + " " + a.s + " " + a.k + (a.key || ""), q); });
    var chats = chatsPal().filter(function (c) { return matchPal(c.title, q); });
    if (q) chats = chats.slice(0, 6); else chats = chats.slice(0, 4);
    if (acts.length) { seccion("Acciones"); acts.forEach(function (a) { fila(a, "act"); }); }
    if (chats.length) {
      seccion(q ? "Charlas" : "Recientes");
      chats.forEach(function (c) {
        fila({ t: c.title, ic: "chat", run: function () { if (typeof window.openChat === "function") window.openChat(c.id); } }, "chat");
      });
    }
    if (!palItems.length) {
      var e = document.createElement("div");
      e.className = "cxe";
      e.textContent = "Sin resultados para «" + PAL.q.value.trim() + "».";
      PAL.list.appendChild(e);
    }
    palSel = 0;
    pintarPal();
  }
  function pintarPal() {
    var rows = toArr(PAL.list.querySelectorAll(".cxo"));
    rows.forEach(function (b) {
      var on = +b.dataset.i === palSel;
      b.classList.toggle("sel", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      if (on && b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
    });
  }
  function corriendo(i) {
    var it = palItems[i];
    if (!it) return;
    cerrarPal(false);
    setTimeout(it.run, 60);
  }
  function abrirPal() {
    if (document.body.classList.contains("tv") || document.body.classList.contains("assist")) return false;
    var lg = byId("lg");
    if (lg && lg.classList.contains("on")) return false;
    ensurePal();
    PAL.prev = document.activeElement;
    PAL.root.classList.add("on");
    PAL.q.value = "";
    renderPal();
    setTimeout(function () { try { PAL.q.focus(); } catch (e) {} }, 30);
    return true;
  }
  function cerrarPal(foco) {
    if (!PAL.root) return;
    PAL.root.classList.remove("on");
    if (foco && PAL.prev && PAL.prev.focus) { try { PAL.prev.focus(); } catch (e) {} }
  }
  function palette() {
    if (PAL.root && PAL.root.classList.contains("on")) { cerrarPal(true); return true; }
    return abrirPal();
  }

  /* ---------------- hoja genérica (atajos e instrucciones) ---------------- */
  var HOJA = { root: null, body: null, title: null, prev: null };
  function ensureHoja() {
    if (HOJA.root) return;
    var o = document.createElement("div");
    o.id = "cxk";
    o.innerHTML = '<div class="cxkb" role="dialog" aria-modal="true" aria-label="Ayuda" tabindex="-1"><div class="cxkh"><b></b><button type="button" class="x" aria-label="Cerrar">×</button></div><div class="cxkl"></div></div>';
    document.body.appendChild(o);
    HOJA.root = o;
    HOJA.title = o.querySelector(".cxkh b");
    HOJA.body = o.querySelector(".cxkl");
    o.querySelector(".x").onclick = function () { cerrarHoja(); };
    o.addEventListener("mousedown", function (e) { if (e.target === o) cerrarHoja(); });
  }
  function hoja(titulo, html) {
    ensureHoja();
    HOJA.prev = document.activeElement;
    HOJA.title.textContent = titulo;
    HOJA.body.innerHTML = html;
    HOJA.root.classList.add("on");
    setTimeout(function () { var b = HOJA.root.querySelector(".cxkb"); if (b) try { b.focus(); } catch (e) {} }, 30);
  }
  function cerrarHoja() {
    if (!HOJA.root) return;
    HOJA.root.classList.remove("on");
    if (HOJA.prev && HOJA.prev.focus) { try { HOJA.prev.focus(); } catch (e) {} }
  }
  function abrirAtajos() {
    var mac = /Mac|iPhone|iPad/.test((navigator.platform || "") + " " + navigator.userAgent);
    var mod = mac ? "⌘" : "Ctrl";
    var filas = [
      [mod + " K", "Comandos y búsqueda"],
      [mod + " /", "Escribir un mensaje"],
      [mod + " ,", "Configuración"],
      ["Ctrl Alt C", "Asistente de voz"],
      ["Enter", "Enviar el mensaje"],
      ["Shift Enter", "Nueva línea"],
      ["Esc", "Cerrar ventanas"]
    ];
    var h = filas.map(function (f) {
      var ks = f[0].split(" ").map(function (k) { return '<kbd class="k">' + k + "</kbd>"; }).join("");
      return '<div class="cxkr"><span>' + f[1] + '</span><span class="ks">' + ks + "</span></div>";
    }).join("");
    hoja("Atajos de teclado", h);
  }

  /* ---------------- instalación ---------------- */
  var INST = null, bannerProg = false;
  function estaInstalada() {
    try {
      if (window.matchMedia && matchMedia("(display-mode: standalone)").matches) return true;
      if (navigator.standalone === true) return true;
      if (window.CalexApp && CalexApp.on) return true;
    } catch (e) {}
    return false;
  }
  function bannerVisible() { return !!(byId("cxin") && byId("cxin").classList.contains("on")); }
  function ocultarBanner() { var b = byId("cxin"); if (b) b.classList.remove("on"); }
  function ubicarBanner() {
    var b = byId("cxin");
    if (!b) return;
    var hd = document.querySelector("header");
    if (hd) {
      var hr = hd.getBoundingClientRect();
      if (hr.height > 0 && hr.bottom > 0) b.style.top = Math.round(hr.bottom + 12) + "px";
    }
    if (innerWidth <= 760) { b.style.left = ""; return; }
    var izq = 16, side = byId("side");
    if (side) {
      var r = side.getBoundingClientRect();
      var enFlujo = r.width > 0 && r.right > 0 && getComputedStyle(side).position !== "fixed" && !side.classList.contains("hide");
      if (enFlujo) izq = Math.max(16, Math.round(r.right + 16));
    }
    b.style.left = izq + "px";
  }
  addEventListener("resize", function () { if (bannerVisible()) ubicarBanner(); });
  function descartarBanner() { ocultarBanner(); lsSet("calex-inoff", String(Date.now())); }
  function ensureBanner() {
    if (byId("cxin")) return;
    var d = document.createElement("div");
    d.id = "cxin";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Instalar la aplicación");
    d.innerHTML = '<button type="button" class="x" aria-label="Ahora no">×</button><img src="/icon-192.png" alt=""><div class="t"><b></b><small>Ábrala como una app: su propia ventana, icono en el inicio y arranque inmediato.</small><div class="b"><button type="button" class="pri">Instalar</button><button type="button">Ahora no</button></div></div>';
    document.body.appendChild(d);
    d.querySelector("b").textContent = "Instale " + persona;
    d.querySelector(".x").onclick = descartarBanner;
    d.querySelectorAll(".b button")[1].onclick = descartarBanner;
    d.querySelector(".b .pri").onclick = instalarApp;
  }
  function programarBanner(espera, intentos) {
    if (bannerProg) return;
    bannerProg = true;
    setTimeout(function () {
      bannerProg = false;
      if (!INST || estaInstalada() || bannerVisible()) return;
      if (document.body.classList.contains("tv") || document.body.classList.contains("assist")) return;
      var inof = +lsGet("calex-inoff") || 0;
      if (inof && Date.now() - inof < 20 * 86400000) return;
      var ocupado = ["lg", "wb", "ov", "cxwelcome"].some(function (id) { var n = byId(id); return n && n.classList.contains("on"); });
      if (ocupado) { if ((intentos || 0) < 6) programarBanner(12000, (intentos || 0) + 1); return; }
      ensureBanner();
      byId("cxin").classList.add("on");
      ubicarBanner();
    }, espera || 7000);
  }
  function instalarApp() {
    if (estaInstalada()) { toast("Ya la está usando como aplicación.", "info"); return; }
    if (INST) {
      var ev = INST;
      try {
        ev.prompt();
        ev.userChoice.then(function (r) {
          if (r && r.outcome === "accepted") toast("Instalando. En unos segundos aparecerá su icono.", "ok");
          else toast("Puede instalarla cuando quiera desde Configuración.", "info");
          INST = null;
          descartarBanner();
        }).catch(function () { INST = null; });
      } catch (e) { INST = null; abrirInstrucciones(); }
      return;
    }
    abrirInstrucciones();
  }
  function abrirInstrucciones() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    var h = '<p class="cxkn">' + (ios
      ? "Para tenerla como una app en este iPhone o iPad:"
      : "Este navegador no ofreció el instalador automático. Puede instalarla a mano:") + "</p><ol>" +
      (ios
        ? "<li>Toque el botón <b>Compartir</b> (el cuadrado con la flecha, abajo).</li><li>Elija <b>Añadir a pantalla de inicio</b>.</li><li>Confirme con <b>Añadir</b>. El icono quedará junto a sus otras apps.</li>"
        : "<li>Abra el menú del navegador (los tres puntos <b>⋮</b>, arriba a la derecha).</li><li>Elija <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li><li>Confirme. La app se abrirá en su propia ventana.</li>") +
      "</ol><p class=\"cxkn\">Si no aparece la opción, abra la app en Chrome o Edge actualizados.</p>";
    hoja("Instalar " + persona, h);
  }
  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    INST = e;
    programarBanner();
  });
  addEventListener("appinstalled", function () {
    INST = null;
    descartarBanner();
    toast("Instalada. Ya puede abrirla como una app.", "ok");
  });

  /* ---------------- bienvenida de primer uso ---------------- */
  var INTRO = { root: null };
  var INTRO_IDS = ["i-oscuro", "i-claro", "a-papel", "ocean", "violet", "sunset"];
  function debeIntro() { return lsGet("calex-intro") !== "1"; }
  function libreParaIntro() {
    if (document.body.classList.contains("tv") || document.body.classList.contains("assist")) return false;
    var ids = ["lg", "wb", "ov", "ob", "lv"];
    for (var i = 0; i < ids.length; i++) {
      var n = byId(ids[i]);
      if (n && n.classList.contains("on")) return false;
    }
    return true;
  }
  function themeInfo(id) {
    try {
      if (typeof THEMES !== "undefined") {
        for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
      }
    } catch (e) {}
    return null;
  }
  function ensureIntro() {
    if (INTRO.root) return;
    var o = document.createElement("div");
    o.id = "cxwelcome";
    var filas = [
      ["shield", "Privado de verdad", LOCAL ? "Sus charlas y su memoria quedan en este equipo. Nada sale sin usted pedirlo." : "Sus charlas y su perfil quedan en su cuenta. Nada se vende ni se usa para publicidad."],
      ["bolt", "Funciona sin conexión", LOCAL ? "La inteligencia artificial corre aquí mismo, en su equipo." : "La aplicación abre al instante y guarda sus charlas aunque falle la conexión."],
      ["sparkle", "Pensada al detalle", "Atajos de teclado, 24 temas y una interfaz que se adapta a su pantalla."]
    ];
    o.innerHTML = '<div class="cxw" role="dialog" aria-modal="true" aria-label="Bienvenida">' +
      '<div class="cxwl"><img src="/icon-192.png" alt=""></div>' +
      "<h2>Bienvenido a <b></b></h2>" +
      '<p class="s">Su asistente personal, ahora con la solidez de una aplicación. Rápido, privado y siempre a mano.</p>' +
      filas.map(function (f) {
        return '<div class="cxr"><span class="ii">' + ico(f[0], 18) + '</span><span><b></b><small></small></span></div>';
      }).join("") +
      '<div class="cxthl">Elija su estilo</div><div class="cxth"></div>' +
      '<button type="button" class="cxgo"></button>' +
      '<button type="button" class="cxskip">Prefiero explorar</button>' +
      '<div class="foot">Podrá cambiar el tema y todo lo demás en Configuración.</div></div>';
    document.body.appendChild(o);
    INTRO.root = o;
    o.querySelector("h2 b").textContent = persona;
    var rs = o.querySelectorAll(".cxr");
    filas.forEach(function (f, i) {
      rs[i].querySelector("b").textContent = f[1];
      rs[i].querySelector("small").textContent = f[2];
    });
    var sw = o.querySelector(".cxth");
    var cur = null;
    try { cur = window.curTheme || null; } catch (e) {}
    var ids = INTRO_IDS.slice();
    if (cur && ids.indexOf(cur) < 0) ids.unshift(cur);
    ids.forEach(function (id) {
      var t = themeInfo(id);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cxsw";
      b.title = t ? t.n : id;
      b.dataset.t = id;
      if (t) b.style.setProperty("background", "linear-gradient(135deg," + t.bg + " 55%," + t.acc + " 55%)", "important");
      b.addEventListener("click", function () {
        try { if (typeof applyTheme === "function") applyTheme(id, true); } catch (e) {}
        toArr(sw.querySelectorAll(".cxsw")).forEach(function (x) { x.classList.toggle("on", x.dataset.t === id); });
      });
      sw.appendChild(b);
    });
    toArr(sw.querySelectorAll(".cxsw")).forEach(function (x) { x.classList.toggle("on", x.dataset.t === cur); });
    o.querySelector(".cxgo").textContent = "Empezar a usar " + persona;
    o.querySelector(".cxgo").onclick = function () { cerrarIntro(); };
    o.querySelector(".cxskip").onclick = function () { cerrarIntro(); };
  }
  function abrirIntro(force) {
    if (!force && !debeIntro()) return;
    if (!libreParaIntro() && !force) return;
    ensureIntro();
    INTRO.root.classList.add("on");
  }
  function cerrarIntro() {
    if (!INTRO.root) return;
    INTRO.root.classList.remove("on");
    lsSet("calex-intro", "1");
    var q = byId("q");
    if (q) { try { q.focus(); } catch (e) {} }
  }
  function iniciarIntroduccion() {
    if (!debeIntro()) return;
    var n = 0;
    (function esperar() {
      if (!debeIntro()) return;
      if (libreParaIntro()) { abrirIntro(false); return; }
      if (n++ < 45) setTimeout(esperar, 700);
    })();
  }

  /* ---------------- ajustes: sección Aplicación ---------------- */
  function filaAjuste(label, small, btnTxt, btnId, fn) {
    var d = document.createElement("div");
    d.className = "r";
    var l = document.createElement("label");
    l.textContent = label;
    var s = document.createElement("small");
    s.textContent = small;
    l.appendChild(s);
    var b = document.createElement("button");
    b.type = "button";
    b.id = btnId;
    b.textContent = btnTxt;
    b.onclick = fn;
    d.appendChild(l);
    d.appendChild(b);
    return d;
  }
  function inyectarAjustes() {
    var set = byId("set");
    if (!set || byId("cxinst")) return;
    var h4s = set.querySelectorAll("h4"), target = null;
    for (var i = 0; i < h4s.length; i++) if ((h4s[i].textContent || "").trim() === "Actualizaciones") { target = h4s[i]; break; }
    if (!target) return;
    var h = document.createElement("h4");
    h.textContent = "Aplicación";
    set.insertBefore(h, target);
    set.insertBefore(filaAjuste("Instalar en este dispositivo", "Ábrala como una app: ventana propia, icono en el inicio y arranque inmediato.", "Instalar", "cxinst", instalarApp), target);
    set.insertBefore(filaAjuste("Atajos de teclado", "Todo lo que puede hacer sin el ratón.", "Ver atajos", "cxkeys", abrirAtajos), target);
  }

  /* ---------------- título de la ventana según la charla ---------------- */
  function observarTitulo() {
    var hist = byId("hist");
    if (!hist) return;
    var t = 0;
    var upd = function () {
      if (t) return;
      t = setTimeout(function () {
        t = 0;
        var on = hist.querySelector(".h.on span");
        var tt = on ? (on.textContent || "").trim() : "";
        document.title = tt ? tt + " · " + BASE_TITLE : BASE_TITLE;
      }, 120);
    };
    try { new MutationObserver(upd).observe(hist, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  }

  /* ---------------- esqueletos de carga ---------------- */
  function esqueletos() {
    var hist = byId("hist");
    if (!hist || hist.children.length) return;
    for (var i = 0; i < 6; i++) {
      var d = document.createElement("div");
      d.className = "sk";
      hist.appendChild(d);
    }
  }

  /* ---------------- botón Atrás del sistema ---------------- */
  function envolverAtras() {
    var prev = window.calexBack;
    window.calexBack = function () {
      if (PAL.root && PAL.root.classList.contains("on")) { cerrarPal(true); return true; }
      if (HOJA.root && HOJA.root.classList.contains("on")) { cerrarHoja(); return true; }
      if (INTRO.root && INTRO.root.classList.contains("on")) return true;
      return typeof prev === "function" ? prev() : false;
    };
  }

  /* ---------------- teclado ---------------- */
  addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (PAL.root && PAL.root.classList.contains("on")) cerrarPal(true);
    else if (HOJA.root && HOJA.root.classList.contains("on")) cerrarHoja();
  }, true);

  /* ---------------- arranque ---------------- */
  function init() {
    crearEstado();
    inyectarAjustes();
    observarTitulo();
    esqueletos();
    envolverAtras();
    iniciarIntroduccion();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.CalexUI = {
    palette: palette,
    toast: toast,
    intro: function () { abrirIntro(true); },
    atajos: abrirAtajos,
    instalar: instalarApp,
    estado: ping
  };
})();

/* ---------------- versión instalada visible ---------------- */
(function () {
  function ver() {
    var m = /CalexApp\/([0-9.]+)/.exec(navigator.userAgent);
    if (m) return m[1];
    try {
      var p = new URLSearchParams(location.search).get("v");
      if (p && /^[0-9.]+$/.test(p)) return p;
      return localStorage.getItem("calex-win") || null;
    } catch (e) { return null; }
  }
  var v = ver(), vc = document.getElementById("vc");
  if (!vc || !v) return;
  var ua = navigator.userAgent;
  var equipo = /CalexTV/.test(ua) ? "Google TV" : /CalexAuto/.test(ua) ? "Android Auto" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  vc.textContent = "v" + v;
  vc.title = "Versión instalada de Calex";
  vc.hidden = false;
  var st = document.getElementById("updt");
  if (st) st.textContent = "Tiene Calex " + v + (equipo ? " (" + equipo + ")" : "") + ". Busque si hay una versión más nueva.";
})();
