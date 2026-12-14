/* Calex · modo aplicación. Cuando Calex está instalado (pantalla de inicio de iPhone o Android, o la app nativa), la interfaz cambia respecto de la web:
   barra de pestañas inferior como una app nativa, pantalla de inicio con el logo, sin rebote de página ni selección accidental de texto y márgenes seguros.
   En el navegador normal se mantiene la interfaz web. */
(function () {
  if (window.CalexApp) return;
  var ua = navigator.userAgent, standalone = false;
  try { standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true || /CalexApp/.test(ua) || /[?&]app=1/.test(location.search); } catch (e) { }
  if (!standalone || /CalexTV/.test(ua) || /[?&](tv|assist|auto)=/.test(location.search)) { window.CalexApp = { on: false }; return; }
  var root = document.documentElement; root.classList.add('app');
  var svg = function (inner) { return "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'>" + inner + "</svg>\")"; };
  var IC = {
    chat: svg("<path d='M4 5.5h16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1H10l-4.5 3.5V17H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1z'/>"),
    arch: svg("<rect x='3' y='4.5' width='18' height='15' rx='3.5'/><path d='M9.5 4.5v15'/>"),
    fun: svg("<rect x='4' y='4' width='7' height='7' rx='2'/><rect x='13' y='4' width='7' height='7' rx='2'/><rect x='4' y='13' width='7' height='7' rx='2'/><rect x='13' y='13' width='7' height='7' rx='2'/>"),
    code: svg("<path d='M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9'/>"),
    agent: svg("<path d='M5 3l14 7-6 2-2.5 6z'/>"),
    set: svg("<path d='M4 7h9M17 7h3M4 17h3M11 17h9'/><circle cx='15' cy='7' r='2'/><circle cx='9' cy='17' r='2'/>")
  };
  var TB = 52, SAFE = 'env(safe-area-inset-top,0px)', N = 'html.app body:not(.assist):not(.tv)';
  var CSS = [
    'html.app,html.app body{overscroll-behavior:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}',
    'html.app .m,html.app .m *,html.app textarea,html.app input,html.app pre,html.app .srcp{-webkit-user-select:text;user-select:text}',
    N + '{padding-top:calc(' + TB + 'px + ' + SAFE + ')!important}',
    '#tabbar{display:none}',
    N + ' #tabbar{display:flex;position:fixed;left:0;right:0;top:0;z-index:25;justify-content:center;align-items:center;gap:2px;height:calc(' + TB + 'px + ' + SAFE + ');padding:' + SAFE + ' max(10px,env(safe-area-inset-right,0px)) 0 max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;background:color-mix(in srgb,var(--bg) 86%,transparent);-webkit-backdrop-filter:saturate(180%) blur(24px);backdrop-filter:saturate(180%) blur(24px);box-shadow:0 .5px 0 color-mix(in srgb,var(--txt) 12%,transparent)}',
    '@media(max-width:760px){' + N + ' #side{top:calc(' + TB + 'px + ' + SAFE + ')!important;height:calc(100dvh - ' + TB + 'px - ' + SAFE + ')!important}' + N + ' #main{height:calc(100dvh - ' + TB + 'px - ' + SAFE + ')!important}}',
    '#tabbar button{flex:0 1 auto;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;height:36px;border:0!important;background:transparent!important;box-shadow:none!important;border-radius:10px!important;padding:0 14px!important;color:var(--mut)!important;font-size:13px!important;font-weight:500;letter-spacing:0!important;font-variant-caps:normal!important;text-transform:none;transition:color .18s,background-color .18s!important;overflow:visible!important}',
    '#tabbar button i{display:block;width:19px;height:19px;background:currentColor;-webkit-mask:var(--ti) center/contain no-repeat;mask:var(--ti) center/contain no-repeat;transition:transform .18s ease}',
    '#tabbar button:hover{color:var(--txt)!important;background:color-mix(in srgb,var(--txt) 6%,transparent)!important}',
    '#tabbar button.on{color:var(--txt)!important;background:color-mix(in srgb,var(--txt) 9%,transparent)!important}',
    '#tabbar button.on i{color:var(--acc);transform:scale(1)}#tabbar button:active i{transform:scale(.9)}',
    '#tabbar button[data-t="chat"]{--ti:' + IC.chat + '}#tabbar button[data-t="arch"]{--ti:' + IC.arch + '}#tabbar button[data-t="fun"]{--ti:' + IC.fun + '}#tabbar button[data-t="code"]{--ti:' + IC.code + '}#tabbar button[data-t="agent"]{--ti:' + IC.agent + '}#tabbar button[data-t="set"]{--ti:' + IC.set + '}',
    '#tabbar button span{white-space:nowrap}',
    '#tabbar .tbp{display:flex;align-items:center;gap:2px;height:40px;padding:3px;border-radius:12px;background:color-mix(in srgb,var(--txt) 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--txt) 10%,transparent);box-sizing:border-box}',
    '#tabbar .tbp button{height:34px!important;border-radius:9px!important;padding:0 13px!important}',
    '#tabbar .tbp button.on{background:var(--panel)!important;box-shadow:0 1px 4px rgba(0,0,0,.22),0 0 0 1px color-mix(in srgb,var(--txt) 16%,transparent)!important}',
    '#tabbar .tbd{flex:none;width:1px;height:20px;margin:0 6px;background:color-mix(in srgb,var(--txt) 12%,transparent)}',
    '@media(max-width:480px){#tabbar{gap:0}' + N + ' #tabbar button{padding:0 9px!important;font-size:12.5px!important;gap:0}' + N + ' #tabbar .tbp button{padding:0 10px!important}#tabbar button i{display:none}}',
    'html.app .cxc-pill,html.app .cxn-pill{display:none!important}',
    'html.app body:not(#_) .cxc-win{top:calc(52px + env(safe-area-inset-top,0px) + 12px)!important}',
    'html.app.code-on #tabbar{z-index:76;background:#1c1b19!important;box-shadow:0 .5px 0 #ffffff14!important}',
    'html.app.code-on #tabbar button{color:#d5cec5!important}',
    'html.app.code-on #tabbar button:hover{color:#ece7df!important;background:#ffffff0d!important}',
    'html.app.code-on #tabbar button.on{color:#fff7ee!important;background:#332f28!important}',
    'html.app.code-on #tabbar button.on i{color:#e0a28a!important}',
    'html.app.code-on #tabbar .tbp{background:#ffffff18;box-shadow:inset 0 0 0 1px #ffffff24}',
    'html.app.code-on #tabbar .tbp button.on{background:#2b2823!important;box-shadow:0 1px 4px rgba(0,0,0,.4),0 0 0 1px #ffffff1f!important}',
    'html.app.code-on #tabbar .tbd{background:#ffffff1f}',
    'html.app.agent-on #tabbar{z-index:76;background:#0e1620!important;box-shadow:0 .5px 0 #7fd4ff1f!important}',
    'html.app.agent-on #tabbar button{color:#a9c0d4!important}',
    'html.app.agent-on #tabbar button:hover{color:#eaf6ff!important;background:#ffffff0d!important}',
    'html.app.agent-on #tabbar button.on{color:#fff!important;background:#1b2b3a!important}',
    'html.app.agent-on #tabbar button.on i{color:#5cc8ff!important}',
    'html.app.agent-on #tabbar .tbp{background:#ffffff14;box-shadow:inset 0 0 0 1px #7fd4ff24}',
    'html.app.agent-on #tabbar .tbp button.on{background:#1b2b3a!important;box-shadow:0 1px 4px rgba(0,0,0,.4),0 0 0 1px #7fd4ff30!important}',
    'html.app.agent-on #tabbar .tbd{background:#ffffff1f}',
    '@media(max-width:760px){html.app body:not(#_) .cxc-win{top:calc(52px + env(safe-area-inset-top,0px))!important;left:0!important;right:0!important;bottom:0!important;border:0!important;border-radius:0!important}}',
    'html[data-ui="material"].app body #tabbar{background:var(--m-s2,var(--panel));-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}',
    'html[data-ui="material"].app #tabbar button{font-size:13.5px!important}',
    'html[data-ui="material"].app #tabbar button.on{color:var(--m-osc,var(--txt))!important;background:var(--m-sc,var(--panel))!important}',
    'html[data-ui="material"].app #tabbar .tbp{background:color-mix(in srgb,var(--m-on,var(--txt)) 10%,transparent);border-radius:8px}',
    'html[data-ui="material"].app #tabbar .tbp button{border-radius:6px!important}',
    'html[data-ui="atelier"].app body #tabbar{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:0 .5px 0 var(--hair)}',
    'html[data-ui="atelier"].app #tabbar button{font-family:var(--serif)!important;font-variant-caps:all-small-caps!important;letter-spacing:.14em!important;font-size:14px!important}',
    'html[data-ui="atelier"].app #tabbar button i{display:none}',
    N + ' #ov{z-index:80!important;padding:0!important}',
    '#appsplash{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:var(--bg,#000);transition:opacity .5s cubic-bezier(.32,.72,0,1),visibility .5s}#appsplash.out{opacity:0;visibility:hidden}',
    '#appsplash img{width:96px;height:96px;border-radius:24%;box-shadow:0 14px 44px rgba(60,110,255,.45);animation:splashpop .9s cubic-bezier(.34,1.56,.64,1) both}',
    '#appsplash b{font:600 15px/1 system-ui,sans-serif;letter-spacing:.38em;padding-left:.38em;color:var(--txt,#fff);opacity:.85}',
    '@keyframes splashpop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){#appsplash img{animation:none}}'
  ].join('\n');
  function boot() {
    var st = document.createElement('style'); st.id = 'calex-app'; st.textContent = CSS; document.head.appendChild(st);
    var vp = document.querySelector('meta[name=viewport]'); if (vp) vp.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no');
    var q = function (id) { return document.getElementById(id); };
    var tb = document.createElement('nav'); tb.id = 'tabbar'; tb.setAttribute('aria-label', 'Secciones');
    tb.innerHTML = '<span class="tbp"><button type="button" data-t="chat" class="on"><i></i><span>Chat</span></button><button type="button" data-t="code"><i></i><span>Code</span></button><button type="button" data-t="agent"><i></i><span>Agent</span></button></span><span class="tbd" aria-hidden="true"></span><button type="button" data-t="arch"><i></i><span>Archivo</span></button><button type="button" data-t="fun"><i></i><span>Funciones</span></button><button type="button" data-t="set"><i></i><span>Ajustes</span></button>';
    document.body.appendChild(tb);
    var cur = function () { var b = tb.querySelector('.on'); return b ? b.dataset.t : 'chat'; };
    var on = function (t) { tb.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); }); };
    var dlg = function () { return !!document.querySelector('.fn-ov.on,#fn-ov.on,[data-funciones].on,[role=dialog][aria-modal=true]'); };
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var t = b.dataset.t, side = q('side');
      if (t !== 'code' && window.cerrarCode) window.cerrarCode();
      if (t !== 'agent' && window.cerrarAgente) window.cerrarAgente();
      root.classList.toggle('code-on', t === 'code');
      if (t === 'chat') { if (side) side.classList.add('hide'); var ov = q('ov'); if (ov) ov.classList.remove('on'); var cn = q('cnov'); if (cn) cn.classList.remove('on'); if (window.closeFunciones) closeFunciones(); on('chat'); }
      else if (t === 'arch') { if (side) side.classList.toggle('hide'); on(side && !side.classList.contains('hide') ? 'arch' : 'chat'); }
      else if (t === 'fun') { if (side) side.classList.add('hide'); if (window.openFunciones) openFunciones(); on('fun'); }
      else if (t === 'code') { if (side) side.classList.add('hide'); var o2 = q('ov'); if (o2) o2.classList.remove('on'); if (window.closeFunciones) closeFunciones(); if (window.abrirCode) window.abrirCode(); on('code'); }
      else if (t === 'agent') { if (side) side.classList.add('hide'); var o3 = q('ov'); if (o3) o3.classList.remove('on'); if (window.closeFunciones) closeFunciones(); if (window.abrirAgente) window.abrirAgente(); on('agent'); }
      else if (t === 'set') { if (side) side.classList.add('hide'); var bs = q('bs'); if (bs) bs.click(); on('set'); }
    });
    setInterval(function () { var ov = q('ov'), side = q('side'), t = cur(), open = (ov && ov.classList.contains('on')) || dlg(), cw = document.querySelector('.cxc-win.on'), aw = document.querySelector('.cxn-win.on'); if (cw || aw) { root.classList.add('code-on'); root.classList.toggle('agent-on', !!aw && !cw); if (!open && t !== (aw && !cw ? 'agent' : 'code')) on(aw && !cw ? 'agent' : 'code'); return; } root.classList.remove('code-on', 'agent-on'); if (open) return; if (t === 'code' || t === 'agent') on('chat'); else if (t === 'set' || t === 'fun') on('chat'); else if (t === 'arch' && side && side.classList.contains('hide')) on('chat'); else if (t === 'chat' && side && !side.classList.contains('hide') && innerWidth < 900) on('arch'); }, 500);
    if (window.visualViewport) { var base = visualViewport.height; visualViewport.addEventListener('resize', function () { var kb = visualViewport.height < base * .75; root.classList.toggle('kb', kb); if (!kb) base = Math.max(base, visualViewport.height); }); }
    var sp = document.createElement('div'); sp.id = 'appsplash'; sp.innerHTML = '<img src="/icon-192.png" alt=""><b>CALEX</b>'; document.body.appendChild(sp);
    var hide = function () { sp.classList.add('out'); setTimeout(function () { sp.remove(); }, 700); };
    if (document.readyState === 'complete') setTimeout(hide, 700); else addEventListener('load', function () { setTimeout(hide, 700); });
    setTimeout(hide, 4000);
  }
  window.CalexApp = { on: true };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
