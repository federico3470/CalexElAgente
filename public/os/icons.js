'use strict';
/* Calex OS · iconos estilo One UI: squircle de esquinas muy suaves, color vivo y símbolo blanco de trazo redondeado. */
(()=>{
const S=(inner,fill)=>`<svg viewBox="0 0 24 24" width="58%" height="58%" fill="${fill||'none'}" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const W='fill="#fff" stroke="none"';
const ICONS={
  calex:['linear-gradient(145deg,#8a6bff,#ff4fa3)',S(`<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" ${W}/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" ${W}/>`)],
  store:['linear-gradient(145deg,#ff6f91,#ff3b6b)',S('<path d="M5.5 8.5h13l-1 11h-11z"/><path d="M9 8.5V7.2a3 3 0 0 1 6 0v1.3"/>')],
  files:['linear-gradient(145deg,#ffc233,#ff9100)',S('<path d="M3.5 7a2 2 0 0 1 2-2H10l2 2.2h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="rgba(255,255,255,.95)" stroke="none"/>')],
  browser:['linear-gradient(145deg,#7c6bff,#4f3fe0)',S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>')],
  settings:['linear-gradient(145deg,#7d8ea6,#4d5b70)',S('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-width="2.2"/><circle cx="12" cy="12" r="9.3" stroke-width="3.2" stroke-dasharray="2.3 4.2"/>')],
  notes:['linear-gradient(145deg,#ffd54a,#ffab00)',S('<rect x="5" y="3.5" width="14" height="17" rx="3" fill="rgba(255,255,255,.95)" stroke="none"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" stroke="#ffab00" stroke-width="1.8"/>')],
  calc:['linear-gradient(145deg,#4b6074,#27384a)',S('<path d="M6 8h5M8.5 5.5v5M13.5 8h5M6.5 15l4.5 4.5M11 15l-4.5 4.5M13.5 16h5M13.5 19h5"/>')],
  terminal:['linear-gradient(145deg,#2b3240,#0f131b)',S('<path d="M6.5 8.5l4.5 3.5-4.5 3.5"/><path d="M13 16.5h5"/>')],
  timer:['linear-gradient(145deg,#ff7a6b,#ff3d3d)',S('<circle cx="12" cy="13.5" r="7"/><path d="M12 9.5v4.2l2.8 1.6M9.5 3.5h5"/>')],
  music:['linear-gradient(145deg,#ff5c8a,#e91e63)',S('<path d="M9.5 17.5V6.5l9-2v10.5"/><circle cx="7" cy="17.5" r="2.5" fill="#fff"/><circle cx="16.5" cy="15" r="2.5" fill="#fff"/>')],
  paint:['linear-gradient(145deg,#b47bff,#7a3fe4)',S('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.8 2-1.7 0-1.4-1.2-1.5-1.2-2.6 0-.9.7-1.5 1.7-1.5H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.7 16.7 3.5 12 3.5z"/><circle cx="8" cy="11" r="1.1" fill="#fff"/><circle cx="11" cy="7.5" r="1.1" fill="#fff"/><circle cx="15.5" cy="8.5" r="1.1" fill="#fff"/>')],
  snake:['linear-gradient(145deg,#38d07a,#15a14f)',S('<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" fill="#fff"/><circle cx="17.8" cy="13.5" r=".9" fill="#fff"/>')],
  clockw:['linear-gradient(145deg,#2ad1e6,#0d8fb0)',S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>')],
  calendar:['linear-gradient(145deg,#4d9bff,#1f6bff)',S('<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><rect x="8" y="13" width="3" height="3" rx=".8" fill="#fff" stroke="none"/>')],
  weather:['linear-gradient(145deg,#52c7ff,#2196f3)',S('<circle cx="9" cy="9" r="3.2" fill="#ffe066" stroke="none"/><path d="M8.5 19.5h8.8a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.4 1.3 3 3 0 0 0 .2 5.9z" fill="#fff" stroke="none"/>')],
  camera:['linear-gradient(145deg,#646b7c,#2d323f)',S('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-1.8h5.6L16 6.5h2a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.4"/>')],
  photos:['linear-gradient(145deg,#ff8a5c,#ff4d8d)',S('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6" fill="#fff"/><path d="M4 17l5-4.5 3.5 3 3-2.5 5 4.5"/>')],
  monitor:['linear-gradient(145deg,#3ddc97,#13a86e)',S('<path d="M3 12.5h4l2-6.5 4 12.5 2.2-6H21"/>')],
  stopwatch:['linear-gradient(145deg,#ffa94d,#ff7a1a)',S('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5L15 10.5M9.5 3.5h5M12 3.5v3M18.3 6.5l1.3 1.3"/>')],
  videos:['linear-gradient(145deg,#ff5f5f,#c2185b)',S('<rect x="3.5" y="5.5" width="17" height="13" rx="3.5"/><path d="M10.2 9v6l5-3z" fill="#fff" stroke="none"/>')],
  updates:['linear-gradient(145deg,#4ae08c,#14a45a)',S('<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.5 4.5v4.5H15"/>')],
  installer:['linear-gradient(145deg,#4a8bff,#2457d6)',S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v8M8.7 12.3L12 15.6l3.3-3.3"/>')]
};
const GRID=S('<rect x="4.5" y="4.5" width="6" height="6" rx="1.8" fill="#fff" stroke="none"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.8" fill="#fff" stroke="none"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.8" fill="#fff" stroke="none"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.8" fill="#fff" stroke="none"/>');

const css=el('style');css.textContent=`
.di .ic,#lp .it .ic,.row .ic,#mc .c .ic,#spot .r .ic,.pic{border-radius:22.5%!important;aspect-ratio:1/1}
.di .ic{width:100%!important;height:auto!important;align-self:center}
.di{aspect-ratio:1/1;padding:0!important}
.di .ic,#lp .it .ic{box-shadow:0 4px 12px rgba(0,0,0,.28)!important}
.di .ic svg,#lp .it .ic svg,.row .ic svg,#mc .c .ic svg,#spot .r .ic svg{display:block}
.di .ic .ic-letter{font-weight:700}
`;document.head.appendChild(css);

function paint(id){const a=APPS[id],d=ICONS[id];if(a&&d){a.bg=d[0];a.icon=d[1]}}
Object.keys(ICONS).forEach(paint);
const _reg=reg;reg=function(a){_reg(a);paint(a.id)};   // por si se registra más tarde

// botón de Apps (Launchpad) del dock
const _bd=buildDock;
buildDock=function(){_bd();$$('.di:not([data-id]) .ic').forEach(e=>{if(!e.dataset.os){e.dataset.os=1;e.style.background='linear-gradient(145deg,#59627a,#2e3445)';e.innerHTML=GRID}})};
buildDock();
})();
