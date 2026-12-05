/* Calex · Presentaciones puras: cada una (iOS, Material You Expressive, Atelier y Clásica) con su idea limpia en todas las pantallas,
   y el selector a la vista, arriba de Configuración. */
(function () {
  'use strict';
  if (window.CalexPurezas) return; window.CalexPurezas = 1;
  var I = 'html[data-ui="ios"]', M = 'html[data-ui="material"]', A = 'html[data-ui="atelier"]', C = 'html:not([data-ui])';
  var SF = '-apple-system,"SF Pro Text","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif';
  var RO = '"Google Sans Flex","Google Sans","Roboto Flex",Roboto,"Segoe UI Variable Display",system-ui,sans-serif';
  var SE = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
  function p(ui, sel) { return sel.split(',').map(function (s) { return ui + ' body:not(#_):not(.assist):not(.tv) ' + s; }).join(','); }
  var css = [
    /* ---- selector ---- */
    '#cxprest{margin:18px 0 8px;font-size:15px}#cxpres{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 18px}@media(max-width:560px){#cxpres{grid-template-columns:repeat(2,1fr)}}',
    'html body #cxpres button{display:flex!important;flex-direction:column;align-items:center;gap:9px;padding:12px 6px!important;border:1px solid var(--line)!important;border-radius:16px!important;background:transparent!important;color:var(--txt)!important;font:500 12.5px ' + SF + '!important;font-variant-caps:normal!important;letter-spacing:0!important;text-transform:none!important;cursor:pointer}',
    'html body #cxpres button[aria-checked="true"]{border-color:var(--acc)!important;box-shadow:0 0 0 1px var(--acc)!important}',
    '#cxpres i{display:block;width:54px;height:38px;position:relative;background:var(--panel);border:1px solid var(--line);overflow:hidden}#cxpres i::before,#cxpres i::after{content:"";position:absolute;left:8px;right:8px}',
    '#cxpres [data-m=ios] i{border-radius:11px}#cxpres [data-m=ios] i::before{top:8px;height:9px;border-radius:5px;background:var(--line)}#cxpres [data-m=ios] i::after{bottom:7px;left:24px;height:10px;border-radius:6px;background:#0a84ff}',
    '#cxpres [data-m=material] i{border-radius:19px 7px 19px 7px}#cxpres [data-m=material] i::before{top:8px;right:20px;height:11px;border-radius:9px;background:color-mix(in srgb,var(--acc) 45%,var(--panel))}#cxpres [data-m=material] i::after{bottom:7px;left:28px;height:12px;border-radius:9px;background:var(--acc)}',
    '#cxpres [data-m=atelier] i{border-radius:0}#cxpres [data-m=atelier] i::before{top:11px;height:1px;background:var(--txt)}#cxpres [data-m=atelier] i::after{top:21px;right:20px;height:1px;background:var(--mut)}',
    '#cxpres [data-m=classic] i{border-radius:9px;background:linear-gradient(140deg,color-mix(in srgb,var(--acc) 40%,var(--panel)),var(--panel))}#cxpres [data-m=classic] i::before{bottom:7px;height:11px;border-radius:6px;background:rgba(255,255,255,.2)}',

    /* ---- Funciones: íconos sin colores sueltos, texto legible ---- */
    'html body .cxf-ico{box-shadow:none!important;background:color-mix(in srgb,var(--acc,#4f8bff) 13%,transparent)!important;color:var(--acc,#4f8bff)!important}',
    'html body .cxf-card,html body .cxf-card span,html body .cxf-chip,html body .cxf-title{font-variant-caps:normal!important;text-transform:none!important;letter-spacing:0!important}',
    'html body .cxf-ct{font-size:15px!important}html body .cxf-cd{font-size:13px!important;line-height:1.4!important}',

    /* iOS: lista agrupada, vidrio, azul del sistema */
    p(I, '.cxf-sheet') + '{border-radius:34px 34px 0 0!important;font-family:' + SF + '}@media(min-width:700px){' + p(I, '.cxf-sheet') + '{border-radius:34px!important}}',
    p(I, '.cxf-list') + '{gap:1px!important}',
    p(I, '.cxf-list .cxf-card,.cxf-list .cxf-card:hover') + '{color:var(--txt)!important;border:0!important;border-radius:6px!important;background:color-mix(in srgb,var(--txt) 7%,transparent)!important}',
    p(I, '.cxf-list .cxf-card:first-child') + '{border-radius:20px 20px 6px 6px!important}', p(I, '.cxf-list .cxf-card:last-child') + '{border-radius:6px 6px 20px 20px!important}',
    p(I, '.cxf-ico') + '{border:0!important;border-radius:11px!important;background:#0a84ff!important;color:#fff!important}',
    p(I, '.cxf-chip') + '{border:0!important;border-radius:99px!important;background:color-mix(in srgb,var(--txt) 8%,transparent)!important}' + p(I, '.cxf-chip[aria-pressed="true"]') + '{background:#0a84ff!important;color:#fff!important}',
    p(I, '#cx-aviso,#gdb') + '{border-radius:28px!important;font-family:' + SF + '!important}' + p(I, '#cx-aviso button:first-of-type') + '{background:#0a84ff!important}',

    /* Material You Expressive: superficies tonales y formas amplias */
    p(M, '.cxf-sheet') + '{border:0!important;border-radius:40px 40px 0 0!important;font-family:' + RO + '}@media(min-width:700px){' + p(M, '.cxf-sheet') + '{border-radius:40px!important}}',
    p(M, '.cxf-title') + '{font-size:26px!important;font-weight:700!important}',
    p(M, '.cxf-list .cxf-card,.cxf-list .cxf-card:hover') + '{color:var(--txt)!important;border:0!important;border-radius:26px!important;background:color-mix(in srgb,var(--acc) 8%,var(--panel))!important}' + p(M, '.cxf-list .cxf-card:active') + '{border-radius:14px!important}',
    p(M, '.cxf-ico') + '{border:0!important;width:44px!important;height:44px!important;border-radius:50% 28% 50% 28%!important;background:var(--acc)!important;color:var(--onacc,#fff)!important}',
    p(M, '.cxf-chip') + '{border-radius:12px!important}' + p(M, '.cxf-chip[aria-pressed="true"]') + '{border-radius:99px!important;background:var(--acc)!important;color:var(--onacc,#fff)!important}',
    p(M, '#cx-aviso,#gdb') + '{border:0!important;border-radius:32px!important;background:color-mix(in srgb,var(--acc) 14%,var(--panel))!important;color:var(--txt)!important}' + p(M, '#cx-aviso button:first-of-type') + '{background:var(--acc)!important;color:var(--onacc,#fff)!important}',

    /* Atelier: papel, tinta y una línea; sin grano, adornos ni cajas */
    A + ' body:not(.assist):not(.tv)::before{display:none!important}',
    p(A, '.cxf-sheet') + '{border-radius:2px!important;font-family:' + SE + ';box-shadow:none!important}',
    p(A, '.cxf-title') + '{font-weight:400!important;font-size:28px!important}',
    p(A, '.cxf-list') + '{gap:0!important;padding-left:22px!important;padding-right:22px!important}',
    p(A, '.cxf-list .cxf-card,.cxf-list .cxf-card:hover') + '{color:var(--txt)!important;border-width:0 0 1px!important;border-style:solid!important;border-color:color-mix(in srgb,var(--txt) 14%,transparent)!important;border-radius:0!important;background:transparent!important;padding:15px 0!important}',
    p(A, '.cxf-ico') + '{border:0!important;background:transparent!important;border-radius:0!important;width:28px!important;color:var(--mut)!important}',
    p(A, '.cxf-ct') + '{font-weight:400!important;font-size:17px!important}', p(A, '.cxf-cc') + '{display:none!important}',
    p(A, '.cxf-chips .cxf-chip') + '{border:0!important;border-bottom:1px solid transparent!important;border-radius:0!important;background:transparent!important;color:var(--mut)!important;padding-left:4px!important;padding-right:4px!important}' + p(A, '.cxf-chips .cxf-chip svg') + '{display:none}' + p(A, '.cxf-chips .cxf-chip[aria-pressed="true"]') + '{color:var(--txt)!important;border-bottom-color:var(--acc)!important}',
    p(A, '#cx-aviso,#gdb') + '{border-radius:2px!important;box-shadow:none!important;font-family:' + SE + '!important}',

    /* ---- asistente de la computadora: sigue la presentación elegida ---- */
    'html[data-ui] body.assist.pc #pccards i{background:color-mix(in srgb,var(--acc) 18%,transparent)!important;color:var(--acc)!important}',
    'html[data-ui] body.assist.pc #pcmic{background:var(--acc)!important;color:var(--onacc,#fff)!important;box-shadow:none!important}',
    'html[data-ui] body.assist.pc #pchola h1{background:none!important;-webkit-text-fill-color:currentColor!important;color:inherit!important}',
    'html[data-ui] body.assist.pc #lv::before{display:none!important}',
    'html[data-ui]:has(body.assist.pc),html[data-ui] body.assist.pc,html[data-ui] body.assist.pc #lv{background:var(--bg)!important;color:var(--txt)!important}',
    'html[data-ui] body.assist.pc #pccards button,html[data-ui] body.assist.pc #pcbar,html[data-ui] body.assist.pc #pcq{background:color-mix(in srgb,var(--txt) 6%,transparent)!important;border-color:color-mix(in srgb,var(--txt) 10%,transparent)!important;color:var(--txt)!important;box-shadow:none!important}',
    'html[data-ui] body.assist.pc #lvq,html[data-ui] body.assist.pc #lvs,html[data-ui] body.assist.pc #pctop button{color:var(--txt)!important}',
    I + ' body.assist.pc{font-family:' + SF + '!important}' + I + ' body.assist.pc #pcmic{background:#0a84ff!important}' + I + ' body.assist.pc #pccards button{border-radius:24px!important}' + I + ' body.assist.pc #pcbar{border-radius:30px!important}',
    M + ' body.assist.pc{font-family:' + RO + '!important}' + M + ' body.assist.pc #pccards button{border:0!important;border-radius:30px 14px 30px 14px!important;background:color-mix(in srgb,var(--acc) 11%,var(--panel))!important}' + M + ' body.assist.pc #pcbar{border-radius:99px!important}' + M + ' body.assist.pc #pcmic{border-radius:50%!important}',
    A + ' body.assist.pc,' + A + ' body.assist.pc #lvq{font-family:' + SE + '!important}' + A + ' body.assist.pc #lv::after{display:none!important}' + A + ' body.assist.pc #pccards button{border-width:0 0 1px!important;border-radius:0!important;background:transparent!important}' + A + ' body.assist.pc #pcbar{border-width:0 0 1px!important;border-radius:0!important;background:transparent!important}' + A + ' body.assist.pc #pcmic{background:transparent!important;color:var(--txt)!important;border:1px solid color-mix(in srgb,var(--txt) 25%,transparent)!important;border-radius:50%!important}'
    ,
    /* ---- menús al instante ---- */
    'html body .cxf-ov,html body .cxf-ov.cxf-on{transition:background-color .09s linear,visibility 0s!important}html body .cxf-ov:not(.cxf-on){transition:background-color .07s linear,visibility 0s linear .07s!important}',
    'html body .cxf-sheet{transition:transform .11s cubic-bezier(.2,.8,.2,1),opacity .09s!important}html body .cxf-card{animation:none!important}',
    'html body:not(.tv) #side,html body #ov,html body #set,html body #ep,html body #cnp,html body header.open nav,html body .pmb,html body #wbc{transition-duration:.1s!important;transition-delay:0s!important;animation-duration:.1s!important;animation-delay:0s!important}',
    /* ---- en reposo no se dibuja: las pantallas con frecuencia variable bajan solas ---- */
    'html.cx-reposo *,html.cx-reposo *::before,html.cx-reposo *::after{animation-play-state:paused!important}'
    ,
    /* ---- fluidez estilo iOS: respuesta inmediata al toque y resorte suave, solo moviendo transform y opacidad ---- */
    ':root{--iosx:cubic-bezier(.32,.72,0,1);--iosm:.28s}',
    'html body:not(.tv) button,html body:not(.tv) a,html body:not(.tv) .tile,html body:not(.tv) [role=button]{touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    'html body:not(.tv):not(#_) button:not(:disabled):active{transform:scale(.96)!important;transition:transform .06s linear!important}',
    'html body:not(.tv) #log,html body:not(.tv) #hist,html body:not(.tv) .cxf-list,html body:not(.tv) #cxb{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    'html body:not(.tv) #log>.m:not(:nth-last-child(-n+6)){content-visibility:auto;contain-intrinsic-size:auto 120px}',
    'html body:not(.tv):not(#_) .cxf-sheet{transition:transform var(--iosm) var(--iosx),opacity .16s linear!important}',
    'html body:not(.tv):not(#_) #side{transition:transform var(--iosm) var(--iosx),opacity .16s linear!important}',
    '@keyframes iosin{from{opacity:0;transform:translateY(14px) scale(.975)}to{opacity:1;transform:none}}',
    'html body:not(.tv):not(#_) #ov.on #set,html body:not(.tv):not(#_) .cxm>div,html body:not(.tv):not(#_) #cxmn{animation:iosin var(--iosm) var(--iosx) both!important}',
    '@media(prefers-reduced-motion:reduce){html body:not(#_) *{animation-duration:.01ms!important;transition-duration:.01ms!important}}'
  ].join('\n');

  /* Reposo adaptativo: sin tocar nada durante unos segundos (y sin respuestas, voz ni guía en curso) se detienen las animaciones.
     Al primer toque vuelve al instante a la frecuencia completa de la pantalla. */
  function reposo() {
    var ultimo = Date.now(), h = document.documentElement;
    function despertar() { ultimo = Date.now(); if (h.classList.contains('cx-reposo')) { h.classList.remove('cx-reposo'); window.CALEX_REPOSO = false; } }
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'input', 'focus'].forEach(function (n) { addEventListener(n, despertar, { capture: true, passive: true }); });
    document.addEventListener('visibilitychange', despertar);
    function ocupado() { try { if (typeof busy !== 'undefined' && busy) return true; if (typeof LV !== 'undefined' && LV && (LV.speaking || LV.think || LV.mic)) return true; } catch (e) {} return !!document.getElementById('gd'); }
    setInterval(function () { if (ocupado()) despertar(); else if (Date.now() - ultimo > 6000) { h.classList.add('cx-reposo'); window.CALEX_REPOSO = true; } }, 1000);
  }

  var NOMBRES = [['ios', 'iOS'], ['material', 'Material 3 Expressive'], ['atelier', 'Atelier'], ['classic', 'Clásica']];
  function selector() {
    var set = document.getElementById('set'), api = window.CalexAtelier; if (!set || !api) return;
    var g = document.getElementById('cxpres');
    if (!g) {
      var t = document.createElement('h3'); t.id = 'cxprest'; t.textContent = 'Presentación';
      g = document.createElement('div'); g.id = 'cxpres'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-labelledby', 'cxprest');
      g.innerHTML = NOMBRES.map(function (n) { return '<button type="button" role="radio" data-m="' + n[0] + '"><i></i><span>' + n[1] + '</span></button>'; }).join('');
      var primero = set.querySelector('h2,h3'), ref = primero && primero.parentNode === set ? primero.nextSibling : set.firstChild;
      set.insertBefore(t, ref); set.insertBefore(g, t.nextSibling);
      g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var old = document.getElementById('uisel'); if (old) { old.value = b.dataset.m; old.dispatchEvent(new Event('change')); } else api.setMode(b.dataset.m, true); marcar(); });
    }
    var fila = document.getElementById('uisel'); if (fila) fila.closest('.r').style.display = 'none';
    marcar();
  }
  function marcar() { var m = window.CalexAtelier.mode(), b = document.querySelectorAll('#cxpres button'), i; for (i = 0; i < b.length; i++) b[i].setAttribute('aria-checked', b[i].dataset.m === m ? 'true' : 'false'); }
  function iniciar() {
    reposo();
    var st = document.createElement('style'); st.id = 'calex-purezas'; st.textContent = css; document.head.appendChild(st);
    var ov = document.getElementById('ov');
    if (ov) new MutationObserver(function () { if (ov.classList.contains('on')) setTimeout(selector, 60); }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
