'use strict';
/* Calex OS · identidad propia: barra de tareas con menú Inicio, bandeja del sistema, controles de ventana a la derecha,
   espacios de trabajo, pantalla de inicio/iconos de escritorio y barra de navegación en el móvil. Opciones de energía. */
(()=>{
const isMob=()=>innerWidth<=640;
if(S.layout==null||!store.get('v5',false)){S.layout=Math.max(innerWidth,screen.width||0)<=640?'dock':'panel';store.set('v5',true);store.set('settings',S)}   // v5: panel estilo Linux por defecto
if(S.deskIcons==null)S.deskIcons=false;
if(!S.user)S.user='Usuario';
const NWS=4;let curWS=0;

const I={ // iconos de la bandeja (trazo)
  net:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor"/></svg>',
  vol:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  bat:'<svg viewBox="0 0 24 24" width="20" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3"/><rect id="bl" x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/></svg>',
  bell:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
  search:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'
};
const GLY={
  m:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 6.5h8' stroke='white' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E\")",
  x:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Crect x='2.2' y='2.2' width='7.6' height='7.6' rx='1.6' fill='none' stroke='white' stroke-width='1.3'/%3E%3C/svg%3E\")",
  c:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.6 2.6l6.8 6.8M9.4 2.6l-6.8 6.8' stroke='white' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E\")"
};

const css=el('style');css.textContent=`
/* ---- ventanas: controles a la derecha, estilo propio ---- */
.win .tb{flex-direction:row;padding:0 4px 0 12px;gap:8px;height:40px}
.win .tb .lights{order:3;margin-left:auto;gap:2px}
.win .tb .t{order:2;flex:1;text-align:left;margin:0;font-size:13px;color:var(--text);opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.win .tb .wicon{order:1;width:20px;height:20px;border-radius:5px;display:grid;place-items:center;overflow:hidden;flex:none;font-size:11px;font-weight:700;color:#fff}
.win .tb .wicon svg{width:70%!important;height:70%!important}
.win .lights button{width:42px!important;height:32px!important;border-radius:8px!important;background:center/12px no-repeat!important;box-shadow:none!important;transition:background-color .15s!important}
:root[data-theme=light] .win .lights button{filter:invert(1)}
.win .lights .m{order:1;background-image:${GLY.m}!important}.win .lights .x{order:2;background-image:${GLY.x}!important}.win .lights .c{order:3;background-image:${GLY.c}!important}
.win .lights button:hover{background-color:rgba(255,255,255,.16)!important;transform:none!important}.win .lights .c:hover{background-color:#e5484d!important}
.win.ws-off{display:none!important}
/* barra superior: sin menús falsos */
#menubar .m.h{display:none!important}
#ws{display:flex;gap:4px;align-items:center;margin-left:4px}
#ws i{width:22px;height:20px;border-radius:6px;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;cursor:pointer;opacity:.7;transition:.25s var(--spring)}
#ws i.on{background:var(--accent);color:#fff;opacity:1}#ws i:hover{opacity:1}
body.lay-bar #menubar #bat,body.lay-bar #mclock,body.lay-bar #menubar .mb-b:not(:first-child){display:none!important}
#pchip{margin-left:auto;display:flex;align-items:center;gap:6px;padding:3px 10px;border-radius:12px;background:var(--glass-strong);font-size:11px;font-weight:700;cursor:pointer}
#pchip i{width:7px;height:7px;border-radius:50%;background:#30d158;display:inline-block}
#pchip.warn i{background:#ff9f0a}#pchip.bad i{background:#ff453a}
#start{background:var(--win)!important}#start .sb input::placeholder{color:var(--text-dim);opacity:1}
.calc button{border-radius:999px!important}
/* ---- barra de tareas (PC) ---- */
body.lay-bar #dock{left:10px;right:10px;bottom:10px;transform:none;max-width:none;width:auto;border-radius:20px;padding:6px 10px;gap:4px;align-items:center;justify-content:flex-start}
body.lay-bar #dock.hide{transform:translateY(140%)}
body.lay-bar #dock .di{width:44px;height:44px;transform:none!important}
body.lay-bar #dock .di .ic{border-radius:22.5%}
body.lay-bar #dock .di .run{bottom:-5px;width:14px;height:3px;border-radius:2px}
body.lay-bar #dock .di.on{background:var(--glass);border-radius:12px}
body.lay-bar #dock .di:hover{background:var(--glass-strong);border-radius:12px}
body.lay-bar #dock .di .tip{bottom:calc(100% + 16px)}
body.lay-bar #dock .sep{display:none}
.startb{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none;transition:transform .25s var(--spring),background .2s}
.startb:hover{background:var(--glass-strong)}.startb:active{transform:scale(.9)}.startb img{width:30px;height:30px;filter:none}
.srch{height:38px;border-radius:19px;padding:0 14px;display:flex;align-items:center;gap:8px;background:var(--glass-strong);border:1px solid var(--stroke);font-size:13px;color:var(--text-dim);margin:0 6px;min-width:170px;flex:none}
.srch:hover{background:var(--glass)}
#tray2{margin-left:auto;display:flex;align-items:center;gap:2px;flex:none}
#tray2 button{height:38px;min-width:38px;padding:0 9px;border-radius:10px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;position:relative}
#tray2 button:hover{background:var(--glass-strong)}
#tray2 .clk{flex-direction:column;gap:0;line-height:1.15;align-items:flex-end;padding:0 10px}#tray2 .clk small{font-size:10px;font-weight:500;color:var(--text-dim)}
#tray2 .bb{position:absolute;top:3px;right:3px;min-width:15px;height:15px;border-radius:8px;background:#ff3b30;color:#fff;font-size:10px;display:grid;place-items:center;padding:0 3px}
#tray2 .sd{width:8px;height:30px;border-left:1px solid var(--stroke);margin-left:4px;padding:0;min-width:8px}
body.lay-bar #cc,body.lay-bar #nc{top:auto;bottom:74px;right:10px;transform-origin:bottom right}
body.lay-bar #lp{padding-bottom:70px}
/* ---- menú Inicio ---- */
#start{left:10px;bottom:74px;width:min(660px,calc(100vw - 20px));padding:0;transform-origin:bottom left;display:flex;flex-direction:column;max-height:min(640px,calc(100vh - 100px))}
#start .sb{padding:16px 18px 6px}#start .sb input{width:100%;height:42px;border-radius:21px;border:1px solid var(--stroke);background:var(--glass-strong);padding:0 18px;outline:0;font-size:14px;user-select:text}
#start .bd{overflow:auto;padding:6px 18px 10px;flex:1;min-height:0}
#start h4{font-size:12px;color:var(--text-dim);margin:12px 0 8px;display:flex;justify-content:space-between;text-transform:none;letter-spacing:0}
#start .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}
#start .a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border-radius:12px;font-size:12px;font-weight:600;text-align:center;transition:background .15s,transform .2s var(--spring)}
#start .a:hover{background:var(--glass-strong)}#start .a:active{transform:scale(.94)}
#start .a .ic{width:46px;height:46px;border-radius:22.5%;display:grid;place-items:center;aspect-ratio:1}
#start .rc{display:grid;grid-template-columns:1fr 1fr;gap:4px}
#start .r{display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;font-size:13px;text-align:left}#start .r:hover{background:var(--glass-strong)}
#start .r .ic{width:30px;height:30px;border-radius:22.5%;display:grid;place-items:center;flex:none}
#start .ft{display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid var(--stroke);background:rgba(0,0,0,.12)}
#start .us{display:flex;align-items:center;gap:10px;font-weight:600;font-size:13px;padding:6px 10px;border-radius:10px}#start .us:hover{background:var(--glass-strong)}
#start .av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#fff;font-weight:700}
#start .pw{margin-left:auto;display:flex;gap:4px}#start .pw button{width:38px;height:38px;border-radius:10px;display:grid;place-items:center}#start .pw button:hover{background:var(--glass-strong)}
#start .pw svg{width:19px;height:19px}
/* ---- apagado / suspensión ---- */
#off{position:fixed;inset:0;z-index:4000;background:#000;display:none;place-items:center;color:#fff;text-align:center;opacity:0;transition:opacity .6s}
#off.on{display:grid}#off.vis{opacity:1}#off .m{opacity:.75;font-size:14px}#off img{width:72px;opacity:.9;margin-bottom:14px;filter:grayscale(1) brightness(.8)}
/* ---- iconos de escritorio / pantalla de inicio ---- */
#home{position:absolute;left:210px;right:20px;top:18px;bottom:90px;display:none;grid-template-columns:repeat(auto-fill,92px);grid-auto-rows:104px;gap:6px 10px;align-content:start;justify-content:start;z-index:2;overflow:hidden;opacity:0;transition:opacity .3s}
body.deskicons #home{display:grid}#home.show{opacity:1}#home:not(.show){pointer-events:none}
#home .hi{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 2px;border-radius:12px;font-size:12px;font-weight:600;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6);text-align:center;line-height:1.15;transition:background .15s,transform .2s var(--spring)}
#home .hi:hover{background:rgba(255,255,255,.14)}#home .hi:active{transform:scale(.94)}
#home .hi .ic{width:58px;height:58px;border-radius:22.5%;display:grid;place-items:center;aspect-ratio:1;box-shadow:0 4px 14px rgba(0,0,0,.35)}
/* ---- móvil (estilo Android: inicio + barra de navegación) ---- */
#nav{display:none}
@media (max-width:640px){
  body.lay-mob #nav{position:fixed;left:0;right:0;bottom:0;height:46px;z-index:955;display:flex;justify-content:space-evenly;align-items:center;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
  body.lay-mob #nav button{width:76px;height:34px;border-radius:17px;display:grid;place-items:center;color:#fff;transition:background .2s,transform .2s var(--spring)}
  body.lay-mob #nav button:active{background:rgba(255,255,255,.22);transform:scale(.9)}
  body.lay-mob #nav svg{width:20px;height:20px}
  body.lay-mob #dock{bottom:56px}
  body.lay-mob #home{display:grid;left:12px;right:12px;top:14px;bottom:150px;grid-template-columns:repeat(4,1fr);grid-auto-rows:98px;justify-content:stretch;overflow:auto;pointer-events:auto}
  body.lay-mob #home:not(.show){pointer-events:none}
  body.lay-mob #home .hi{padding:6px 0}
  body.lay-mob #widgets{display:none}
  #start{left:8px;right:8px;width:auto;bottom:112px}
  #ws,#pchip{display:none!important}
  body.lay-mob #cc,body.lay-mob #nc{top:36px;right:8px;left:8px;width:auto;bottom:auto}
}
`;document.head.appendChild(css);

/* ---------- decorar ventanas (icono en la barra de título) y espacios de trabajo ---------- */
function decorate(w){const tb=$('.tb',w.el);if(tb&&!$('.wicon',tb)){const a=APPS[w.app];const i=el('span','wicon',a.icon);i.style.background=a.bg;tb.insertBefore(i,tb.firstChild)}}
function applyWS(){wins.forEach(w=>w.el.classList.toggle('ws-off',(w.ws||0)!==curWS));$$('#ws i').forEach((n,k)=>n.classList.toggle('on',k===curWS));
  if(active&&(active.ws||0)!==curWS){const v=[...wins.values()].filter(x=>(x.ws||0)===curWS&&!x.min).pop();v?focus(v):(active=null)}
  refreshDock();updateHome()}
function setWS(n){curWS=(n+NWS)%NWS;applyWS()}
window.__ws={cur:()=>curWS,set:setWS,NWS};
const _open=openApp;
openApp=function(id,arg){const before=new Set(wins.keys());_open(id,arg);
  wins.forEach((w,e)=>{if(!before.has(e)){w.ws=curWS;decorate(w)}});
  if(APPS[id]&&!APPS[id].native){const r=store.get('recent',[]).filter(x=>x!==id);r.unshift(id);store.set('recent',r.slice(0,8))}
  updateHome()};
const _restore=restore;restore=function(w){if(w.ws!=null&&w.ws!==curWS)setWS(w.ws);_restore(w)};
const _close=closeWin;closeWin=function(w){_close(w);setTimeout(updateHome,400)};
const _min=minimize;minimize=function(w){_min(w);setTimeout(updateHome,450)};
addEventListener('keydown',e=>{if(!(e.ctrlKey&&e.altKey))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;
    if(e.shiftKey&&active){active.ws=(curWS+d+NWS)%NWS}setWS(curWS+d)}});
(()=>{const mb=$('#menubar');const ws=el('span','','');ws.id='ws';for(let k=0;k<NWS;k++){const i=el('i','',String(k+1));i.title='Espacio '+(k+1)+' (Ctrl+Alt+←/→)';i.onclick=()=>setWS(k);ws.appendChild(i)}
  mb.insertBefore(ws,$('#appname').nextSibling)})();

/* ---------- indicador de Hz / rendimiento en la barra superior ---------- */
(()=>{const mb=$('#menubar'),sp=mb.querySelector('.sp');const c=el('span','','<i></i><b></b>');c.id='pchip';c.title='Rendimiento y Hz (clic para ajustes)';
  mb.insertBefore(c,sp);sp.style.flex='0';c.onclick=()=>openApp('settings','pantalla');
  const up=P=>{c.querySelector('b').textContent=P.hz+' Hz · '+P.fps+' fps';c.className=P.fps>=P.hz*.85?'':P.fps>=P.hz*.55?'warn':'bad'};
  const wait=setInterval(()=>{if(window.PERF){clearInterval(wait);PERF.listeners.push(up);up(PERF)}},300)})();
/* ---------- inicio / iconos ---------- */
const home=el('div');home.id='home';$('#desk').appendChild(home);
function drawHome(){
  home.innerHTML='';
  const ids=[...new Set([...pinned,...installed])].filter(id=>APPS[id]&&!/^ext:/.test(id)&&id!=='installer'||id==='installer'&&APPS.installer).slice(0,isMob()?32:24);
  ids.forEach(id=>{const a=APPS[id];const b=el('button','hi',`<div class="ic" style="background:${a.bg}">${a.icon}</div>${esc(a.name)}`);b.onclick=()=>openApp(id);home.appendChild(b)});
}
function updateHome(){
  const vis=[...wins.values()].some(w=>!w.min&&(w.ws||0)===curWS);
  home.classList.toggle('show',!vis);
  if(isMob()){const d=$('#dock');if(d)d.classList.toggle('hide',vis)}
}
setInterval(updateHome,700);

/* ---------- barra de navegación móvil ---------- */
const nav=el('div','',`<button data-n="b" aria-label="Atrás"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button data-n="h" aria-label="Inicio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="6"/></svg></button><button data-n="r" aria-label="Recientes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="5.5" y="5.5" width="13" height="13" rx="3"/></svg></button>`);nav.id='nav';document.body.appendChild(nav);
nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.n;
  if(k==='b'){if(active)closeWin(active);else window.__calex&&window.__calex.closePanels()}
  else if(k==='h'){window.__calex&&window.__calex.closePanels();closeLP();closeStart();[...wins.values()].forEach(w=>{if(!w.min)minimize(w)});updateHome()}
  else{$('.mb-b[title^="Selector"]').click()}};

/* ---------- barra de tareas: arreglo del dock + bandeja ---------- */
const _bd=buildDock;
buildDock=function(){_bd();if(document.body.classList.contains('lay-bar'))barify();drawHome()};
function barify(){
  const d=$('#dock');if(!d)return;
  const sep=$('.sep',d);sep&&sep.remove();const lp=$('.di:not([data-id])',d);lp&&lp.remove();
  const old=d.lastElementChild;if(old&&old.querySelector&&old.querySelector('#tray'))old.remove();
  if(!$('.startb',d)){
    const s=el('button','startb mb-b','<img src="logo.svg" alt="Inicio">');s.title='Inicio';s.onclick=e=>{e.stopPropagation();toggleStart()};d.insertBefore(s,d.firstChild);
    const q=el('button','srch mb-b',`${I.search}<span>Buscar y preguntar</span>`);q.onclick=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}));d.insertBefore(q,s.nextSibling);
  }
  if(!$('#tray2',d)){
    const t=el('div','',`<button class="mb-b" data-t="cc" title="Red">${I.net}</button><button class="mb-b" data-t="cc" title="Volumen">${I.vol}</button><button class="mb-b" data-t="cc" title="Batería">${I.bat}<span id="bp">100%</span></button><button class="mb-b clk" data-t="nc" id="tclk"><b>--:--</b><small>--</small></button><button class="mb-b" data-t="nc" title="Notificaciones">${I.bell}<span class="bb" id="bb" style="display:none"></span></button><button class="mb-b sd" data-t="sd" title="Mostrar escritorio"></button>`);
    t.id='tray2';d.appendChild(t);
    t.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.t;
      if(k==='cc')$('#menubar .mb-b[title="Centro de control"]').click();else if(k==='nc')$('#mclock').click();
      else if(k==='sd'){const any=[...wins.values()].some(w=>!w.min);[...wins.values()].forEach(w=>{any?(!w.min&&minimize(w)):restore(w)})}};
    tickTray();
  }
  paintBadgeTray();
}
function tickTray(){
  const c=$('#tclk');if(!c)return;const d=new Date();
  c.innerHTML=`<b>${d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}</b><small>${d.toLocaleDateString('es',{day:'numeric',month:'short'})}</small>`;
  const b=window.PERF&&PERF.batt;if(b){const p=Math.round(b.level*100),bp=$('#bp');if(bp)bp.textContent=p+'%';const bl=$('#bl');if(bl)bl.setAttribute('width',String(Math.max(1,12*b.level)))}
}
setInterval(tickTray,5000);
function paintBadgeTray(){const n=(window.PK&&PK.ups&&PK.ups.total)||0;const b=$('#bb');if(b){b.style.display=n?'grid':'none';b.textContent=n}}
setInterval(paintBadgeTray,3000);

/* ---------- menú Inicio ---------- */
const start=el('div','panel glass');start.id='start';document.body.appendChild(start);
function closeStart(){start.classList.remove('on')}
function toggleStart(){const on=!start.classList.contains('on');window.__calex&&window.__calex.closePanels();closeLP();if(on){drawStart('');start.classList.add('on');setTimeout(()=>$('#sq2',start)&&$('#sq2',start).focus(),120)}else closeStart()}
const PW={
  set:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  sleep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  re:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 4.5v4.5H15"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8.5M6.8 6.4a8 8 0 1 0 10.4 0"/></svg>'
};
function drawStart(q){
  const L=q.trim().toLowerCase();
  const apps=[...new Set([...pinned,...installed])].map(i=>APPS[i]).filter(a=>a&&!/^ext:/.test(a.id));
  const list=L?apps.filter(a=>(a.name+' '+(a.desc||'')).toLowerCase().includes(L)):apps.filter(a=>pinned.includes(a.id));
  const rec=store.get('recent',[]).map(i=>APPS[i]).filter(Boolean).slice(0,6);
  start.innerHTML=`<div class="sb"><input id="sq2" placeholder="Escribe para buscar apps o preguntar a Calex" value="${esc(q)}" autocomplete="off"></div><div class="bd">
    <h4><span>${L?'Resultados':'Fijadas'}</span>${L?'':'<button id="allapps" style="color:var(--accent);font-weight:600">Todas las apps ›</button>'}</h4><div class="g" id="sg2"></div>
    ${!L&&rec.length?`<h4><span>Recientes</span></h4><div class="rc" id="rc2"></div>`:''}</div>
    <div class="ft"><button class="us" id="usr"><span class="av">${esc((S.user||'U')[0].toUpperCase())}</span>${esc(S.user)}</button><div class="pw"><button title="Ajustes" data-p="set">${PW.set}</button><button title="Bloquear" data-p="lock">${PW.lock}</button><button title="Suspender" data-p="sleep">${PW.sleep}</button><button title="Reiniciar" data-p="re">${PW.re}</button><button title="Apagar" data-p="off">${PW.off}</button></div></div>`;
  const g=$('#sg2',start);list.slice(0,40).forEach(a=>{const b=el('button','a',`<div class="ic" style="background:${a.bg}">${a.icon}</div>${esc(a.name)}`);b.onclick=()=>{closeStart();openApp(a.id)};g.appendChild(b)});
  if(L){const b=el('button','a',`<div class="ic" style="background:linear-gradient(145deg,#8a6bff,#ff4fa3)">✨</div>Preguntar a Calex`);b.onclick=()=>{closeStart();openApp('calex',q)};g.appendChild(b)}
  const rc=$('#rc2',start);rec&&rc&&rec.forEach(a=>{const b=el('button','r',`<span class="ic" style="background:${a.bg}">${a.icon}</span>${esc(a.name)}`);b.onclick=()=>{closeStart();openApp(a.id)};rc.appendChild(b)});
  const sq=$('#sq2',start);sq.oninput=()=>{drawStart(sq.value);const n=$('#sq2',start);n.focus();n.setSelectionRange(n.value.length,n.value.length)};
  sq.onkeydown=e=>{if(e.key==='Enter'){const f=$('.a',start);f&&f.click()}else if(e.key==='Escape')closeStart()};
  const aa=$('#allapps',start);if(aa)aa.onclick=()=>{closeStart();openLP()};
  $('#usr',start).onclick=()=>{closeStart();openApp('settings','perfil')};
  $$('.pw button',start).forEach(b=>b.onclick=()=>{closeStart();power(b.dataset.p)});
}
document.addEventListener('pointerdown',e=>{if(start.classList.contains('on')&&!e.target.closest('#start,.startb'))closeStart()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')closeStart();if((e.key==='Meta'||e.key==='OS')&&!e.ctrlKey&&!e.altKey)setTimeout(()=>{},0)});
addEventListener('keyup',e=>{if(e.key==='Meta'&&document.body.classList.contains('lay-bar'))toggleStart()});

/* ---------- energía ---------- */
const off=el('div','',`<div><img src="logo.svg" alt=""><div class="m" id="offm"></div></div>`);off.id='off';document.body.appendChild(off);
function showOff(msg,onWake){
  $('#offm',off).textContent=msg;off.classList.add('on');requestAnimationFrame(()=>off.classList.add('vis'));
  const wake=()=>{off.removeEventListener('pointerdown',wake);removeEventListener('keydown',wake);off.classList.remove('vis');setTimeout(()=>off.classList.remove('on'),600);onWake&&onWake()};
  setTimeout(()=>{off.addEventListener('pointerdown',wake);addEventListener('keydown',wake)},700);
}
function power(a){
  const real=window.PK&&PK.ok&&window.PKAPI;
  if(a==='set')return openApp('settings');
  if(a==='lock')return window.__calex&&window.__calex.doLock();
  if(a==='sleep'){if(real&&false)return;document.body.classList.add('p-idle');return showOff('Suspendido · toca para despertar',()=>{document.body.classList.remove('p-idle');window.__calex&&window.__calex.doLock()})}
  if(a==='re'){if(real){if(confirm('¿Reiniciar el equipo?'))PKAPI.post('/api/power',{action:'reboot'}).catch(e=>notify('Energía',e.message,'⚠️'));return}
    wins.forEach(w=>closeWin(w));showOff('Reiniciando…');return setTimeout(()=>location.reload(),1500)}
  if(a==='off'){if(real){if(confirm('¿Apagar el equipo?'))PKAPI.post('/api/power',{action:'poweroff'}).catch(e=>notify('Energía',e.message,'⚠️'));return}
    wins.forEach(w=>closeWin(w));return showOff('Calex OS se apagó · toca o pulsa una tecla para encender',()=>location.reload())}
}
window.__power=power;

/* ---------- aplicar diseño ---------- */
function applyLayout(){
  const b=document.body;b.classList.toggle('lay-bar',S.layout==='bar'&&!isMob());b.classList.toggle('lay-panel',S.layout==='panel'&&!isMob());b.classList.toggle('lay-mob',isMob());
  b.classList.toggle('deskicons',!!S.deskIcons&&!isMob());
  drawHome();buildDock();updateHome();
}
window.__applyLayout=applyLayout;
addEventListener('resize',()=>{clearTimeout(window.__rl);window.__rl=setTimeout(applyLayout,200)});
applyLayout();
})();
