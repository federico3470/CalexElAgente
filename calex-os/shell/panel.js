'use strict';
/* Calex OS · panel estilo Linux (KDE/XFCE): menú de aplicaciones por categorías, lanzadores, botones de tarea con título y
   vista previa de la ventana, selector de escritorios, bandeja del sistema y reloj. */
(()=>{
const isMob=()=>innerWidth<=640;
if(S.panelPos==null)S.panelPos='bottom';
if(S.panelSize==null)S.panelSize=46;

const SV=(p,w=1.9)=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TI={
  net:SV('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor"/>'),
  off:SV('<path d="M3 3l18 18M2.5 9a14 14 0 0 1 5-3M9 4.5A14 14 0 0 1 21.5 9M5.5 12.5a9.5 9.5 0 0 1 3-2M12 9.5a9.5 9.5 0 0 1 6.5 3M8.7 16a5 5 0 0 1 2.3-1.2M14 14.8a5 5 0 0 1 1.3 1.2"/>'),
  vol:SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mute:SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),
  bat:SV('<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3"/><rect id="pbl" x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/>'),
  bell:SV('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4zM10 20.5a2.2 2.2 0 0 0 4 0"/>'),
  music:SV('<path d="M9.5 17.5V6.5l9-2v10.5"/><circle cx="7" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15" r="2.5" fill="currentColor"/>'),
  desk:SV('<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20.5h8M12 16.5v4"/>'),
  x:SV('<path d="M6 6l12 12M18 6L6 18"/>',2.2)
};
// iconos de categoría del menú
const CI={
  fav:SV('<path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z"/>'),
  all:SV('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>'),
  int:SV('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'),
  mul:SV('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor"/>'),
  ofi:SV('<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5M9 12h7M9 15.5h7"/>'),
  gra:SV('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.8 2-1.7 0-1.4-1.2-1.5-1.2-2.6 0-.9.7-1.5 1.7-1.5H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.7 16.7 3.5 12 3.5z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="11" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/>'),
  jue:SV('<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="17.8" cy="13.5" r=".9" fill="currentColor"/>'),
  dev:SV('<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>'),
  sys:SV('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
  calex:SV('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor"/>',1.2)
};
const CATS=[['fav','Favoritos'],['all','Todas las aplicaciones'],['calex','Calex AI'],['int','Internet'],['mul','Multimedia'],['ofi','Oficina'],['gra','Gráficos'],['jue','Juegos'],['dev','Desarrollo'],['sys','Sistema']];
const GRAF=/gimp|krita|inkscape|blender|pintura|paint|canva|figma/i;
function menuCat(a){
  if(a.id==='calex'||a.id==='cat:calexai')return 'calex';
  if(a.cats&&a.cats.length){const c=a.cats.join(';');if(/Game/.test(c))return 'jue';if(/Network|WebBrowser|Email|Chat/.test(c))return 'int';if(/AudioVideo|Audio|Video|Music|Player/.test(c))return 'mul';if(/Office|Spreadsheet|WordProcessor/.test(c))return 'ofi';if(/Graphics/.test(c))return 'gra';if(/Development|IDE/.test(c))return 'dev';return 'sys'}
  const c=a.cat||'';
  if(/Juegos/.test(c)||a.id==='snake')return 'jue';
  if(/Internet|Mensajes|Redes|Compras|Navegadores/.test(c)||/^(browser|weather)$/.test(a.id))return 'int';
  if(/Multimedia|Vídeo y música/.test(c)||/^(music|videos|camera|photos)$/.test(a.id))return 'mul';
  if(GRAF.test(a.name))return 'gra';
  if(/desarrollo/i.test(c)||a.id==='terminal')return 'dev';
  if(/Productividad|Oficina/.test(c)||/^(notes|calendar|calc|timer|stopwatch|clockw)$/.test(a.id))return 'ofi';
  return 'sys';
}

const css=el('style');css.textContent=`
body.lay-panel #dock,body.lay-panel #menubar{display:none!important}
body.lay-panel #desk{top:0}
body.lay-panel.panel-top #desk{top:var(--ph)}
body.lay-panel #wgrid{top:calc(14px + var(--pt,0px))}
#panel{--ph:46px;position:fixed;left:0;right:0;bottom:0;height:var(--ph);z-index:955;display:none;align-items:stretch;gap:2px;padding:0 6px;color:var(--text);
  background:${'rgba(22,24,32,.84)'};-webkit-backdrop-filter:blur(var(--blur)) saturate(1.7);backdrop-filter:blur(var(--blur)) saturate(1.7);border-top:1px solid rgba(255,255,255,.14);box-shadow:0 -8px 28px rgba(0,0,0,.3);transform:translateY(0);transition:transform .5s var(--spring)}
:root[data-theme=light] #panel{background:rgba(246,247,251,.88);border-top-color:rgba(0,0,0,.1)}
body.lay-panel #panel{display:flex;animation:pin .55s var(--spring)}
@keyframes pin{from{transform:translateY(100%)}}
body.panel-top #panel{top:0;bottom:auto;border-top:0;border-bottom:1px solid rgba(255,255,255,.14);box-shadow:0 8px 28px rgba(0,0,0,.3)}
body.panel-top.lay-panel #panel{animation-name:pint}@keyframes pint{from{transform:translateY(-100%)}}
#panel .pbtn,#panel .ptask{position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;height:calc(100% - 8px);margin:4px 0;padding:0 10px;border-radius:9px;font-size:13px;font-weight:600;white-space:nowrap;transition:background .18s,transform .2s var(--spring)}
#panel .pbtn:hover,#panel .ptask:hover{background:rgba(255,255,255,.13)}:root[data-theme=light] #panel .pbtn:hover,:root[data-theme=light] #panel .ptask:hover{background:rgba(0,0,0,.07)}
#panel .pbtn:active,#panel .ptask:active{transform:scale(.95)}
#pmenu{padding:0 14px 0 10px!important;font-size:14px!important;background:rgba(255,255,255,.08)}
#pmenu img{width:26px;height:26px;filter:none}
#pmenu.on{background:rgba(255,255,255,.18)}
.psep{width:1px;margin:9px 4px;background:rgba(255,255,255,.16);flex:none}
#pq{display:flex;gap:2px}#pq .pbtn{padding:0 6px}#pq .pi{width:30px;height:30px}
.ptask{min-width:46px;max-width:190px;flex:0 1 190px}
.ptask .pi{width:26px;height:26px;flex:none;display:block}.ptask .pt{overflow:hidden;text-overflow:ellipsis;flex:1;text-align:left}
.ptask::after{content:'';position:absolute;left:50%;bottom:0;height:3px;width:0;border-radius:2px;background:var(--accent);transform:translateX(-50%);transition:width .3s var(--spring)}
.ptask.open::after{width:38%}.ptask.act{background:rgba(255,255,255,.14)}.ptask.act::after{width:78%}
:root[data-theme=light] #panel .ptask.act{background:rgba(0,0,0,.09)}
.ptask.min{opacity:.62}.ptask.min .pt{font-style:italic}
.ptask.pop{animation:tpop .5s var(--spring)}@keyframes tpop{from{transform:scale(.4);opacity:0}}
.ptask.launch .pi{animation:tb .7s var(--smooth) 2}@keyframes tb{40%{transform:translateY(-9px)}70%{transform:translateY(-2px)}}
.ptask.gone{animation:tgone .3s var(--smooth) forwards}@keyframes tgone{to{transform:scale(.5);opacity:0;max-width:0;min-width:0;padding:0}}
#ptasks{display:flex;gap:2px;min-width:0;overflow:hidden;flex:0 1 auto;padding-left:4px}
.pfill{flex:1}
#ppager{display:flex;align-items:center;gap:4px;padding:0 8px}
#ppager i{width:26px;height:18px;border-radius:5px;border:1.5px solid rgba(255,255,255,.4);position:relative;cursor:pointer;transition:.25s var(--spring);font-style:normal;font-size:9px;font-weight:700;display:grid;place-items:center;opacity:.8}
:root[data-theme=light] #ppager i{border-color:rgba(0,0,0,.35)}
#ppager i.on{background:var(--accent);border-color:var(--accent);color:#fff;opacity:1;transform:scale(1.08)}#ppager i:hover{opacity:1}
#ptray{display:flex;align-items:center;gap:0}
#ptray .pbtn{padding:0 9px}#ptray .clk{flex-direction:column;gap:0;line-height:1.12;align-items:flex-end;padding:0 10px}#ptray .clk small{font-size:10px;font-weight:500;opacity:.7}
#ptray .bb{position:absolute;top:5px;right:4px;min-width:15px;height:15px;border-radius:8px;background:#ff3b30;color:#fff;font-size:10px;display:grid;place-items:center;padding:0 3px;animation:tpop .4s var(--spring)}
#ptray .hz{font-size:11px;padding:0 9px;gap:6px}#ptray .hz i{width:7px;height:7px;border-radius:50%;background:#30d158;display:inline-block}#ptray .hz.warn i{background:#ff9f0a}#ptray .hz.bad i{background:#ff453a}
#ptray .sd{width:10px;min-width:10px;padding:0;margin-left:4px;border-left:1px solid rgba(255,255,255,.2);border-radius:0}
.ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.35);transform:scale(0);animation:rp .55s ease-out forwards;pointer-events:none}@keyframes rp{to{transform:scale(1);opacity:0}}
/* vista previa */
#pprev{position:fixed;z-index:990;width:250px;border-radius:16px;padding:10px;opacity:0;pointer-events:none;transform:translateY(8px) scale(.96);transition:opacity .2s,transform .35s var(--spring);box-shadow:var(--shadow)}
#pprev.on{opacity:1;pointer-events:auto;transform:none}
#pprev .ph{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;margin-bottom:8px}#pprev .ph .pi{width:22px;height:22px;flex:none}#pprev .ph span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pprev .ph button{width:24px;height:24px;border-radius:7px;display:grid;place-items:center}#pprev .ph button:hover{background:#e5484d;color:#fff}
#pprev .pv{position:relative;height:140px;border-radius:10px;overflow:hidden;background:var(--win-solid);border:1px solid var(--stroke)}
/* menú de aplicaciones */
#am{position:fixed;left:8px;bottom:calc(var(--ph,46px) + 8px);width:min(720px,calc(100vw - 16px));height:min(580px,calc(100vh - var(--ph,46px) - 24px));z-index:975;display:grid;grid-template-rows:auto 1fr auto;border-radius:22px;overflow:hidden;opacity:0;pointer-events:none;transform:translateY(18px) scale(.94);transform-origin:bottom left;transition:opacity .22s,transform .45s var(--spring);box-shadow:var(--shadow);background:var(--win)!important}
body.panel-top #am{bottom:auto;top:calc(var(--ph,46px) + 8px);transform-origin:top left;transform:translateY(-18px) scale(.94)}
#am.on{opacity:1;pointer-events:auto;transform:none}
#am .as{padding:14px 16px 8px;display:flex;gap:10px;align-items:center}#am .as input{flex:1;height:40px;border-radius:20px;border:1px solid var(--stroke);background:var(--glass-strong);padding:0 16px;outline:0;font-size:14px;user-select:text;color:inherit}
#am .as input::placeholder{color:var(--text-dim);opacity:1}
#am .ab{display:grid;grid-template-columns:210px 1fr;min-height:0}
#am .ac{padding:6px 8px;overflow:auto;border-right:1px solid var(--stroke)}
#am .ac button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:600;text-align:left;transition:background .15s,transform .2s var(--spring)}
#am .ac button:hover{background:var(--glass-strong)}#am .ac button.on{background:var(--accent);color:#fff}#am .ac button:active{transform:scale(.97)}
#am .ac button em{margin-left:auto;font-style:normal;font-size:11px;opacity:.6;font-weight:500}
#am .al{overflow:auto;padding:6px 10px}
#am .ai{display:none}
#am .ar{display:flex;align-items:center;gap:12px;width:100%;padding:8px 10px;border-radius:12px;text-align:left;transition:background .15s,transform .2s var(--spring);animation:arin .35s var(--smooth) backwards}
@keyframes arin{from{opacity:0;transform:translateX(10px)}}
#am .ar:hover{background:var(--glass-strong)}#am .ar:active{transform:scale(.98)}
#am .ar .ic{width:40px;height:40px;flex:none;border-radius:22.5%;display:grid;place-items:center;aspect-ratio:1}
#am .ar b{display:block;font-size:14px}#am .ar span{font-size:12px;color:var(--text-dim);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#am .ar .tx{min-width:0;flex:1}
#am .af{display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--stroke);background:rgba(0,0,0,.14)}
#am .us{display:flex;align-items:center;gap:10px;font-weight:600;font-size:13px;padding:5px 10px;border-radius:10px}#am .us:hover{background:var(--glass-strong)}
#am .av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#fff;font-weight:700}
#am .pw{margin-left:auto;display:flex;gap:4px}#am .pw button{width:38px;height:38px;border-radius:10px;display:grid;place-items:center}#am .pw button:hover{background:var(--glass-strong)}
@media (max-width:640px){#panel{display:none!important}}
`;document.head.appendChild(css);

const panel=el('div');panel.id='panel';document.body.appendChild(panel);
const prev=el('div','glass');prev.id='pprev';document.body.appendChild(prev);
const am=el('div','glass');am.id='am';document.body.appendChild(am);

/* ---------- estructura fija del panel ---------- */
panel.innerHTML=`<button class="pbtn" id="pmenu" title="Menú de aplicaciones (Super)"><img src="logo.svg" alt=""><span>Aplicaciones</span></button><div class="psep"></div><div id="pq"></div><div class="psep"></div><div id="ptasks"></div><div class="pfill"></div><div id="ppager"></div><div class="psep"></div><div id="ptray"></div>`;
function ripple(e,btn){const r=btn.getBoundingClientRect(),d=Math.max(r.width,r.height)*1.6,s=el('span','ripple');s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;btn.appendChild(s);setTimeout(()=>s.remove(),600)}
panel.addEventListener('pointerdown',e=>{const b=e.target.closest('.pbtn,.ptask');if(b)ripple(e,b)});

/* ---------- lanzadores rápidos ---------- */
function drawQuick(){
  const q=$('#pq',panel);q.innerHTML='';
  pinned.filter(id=>APPS[id]&&installed.has(id)).slice(0,7).forEach(id=>{
    const a=APPS[id],b=el('button','pbtn',`<span class="pi" style="width:30px;height:30px;display:block">${a.icon}</span>`);b.title=a.name;b.dataset.id=id;
    b.onclick=()=>openApp(id);b.oncontextmenu=e=>{e.preventDefault();window.__popMenu&&__popMenu(e.clientX,e.clientY-90,[['Abrir',()=>openApp(id)],'-',['Quitar del panel',()=>{pinned=pinned.filter(x=>x!==id);saveApps();drawQuick()}]])};
    q.appendChild(b)});
}

/* ---------- botones de tarea ---------- */
const nodes=new Map();let uidc=0;
function tasks(){
  const cw=window.__ws?__ws.cur():0,list=[];
  wins.forEach(w=>{if(!w.el.dataset.k)w.el.dataset.k='w'+(++uidc);if((w.ws||0)!==cw)return;const a=APPS[w.app]||{name:'?',icon:''};
    list.push({k:w.el.dataset.k,id:w.app,w,title:(w.el.querySelector('.tb .t')||{}).textContent||a.name,min:!!w.min,act:active===w&&!w.min,icon:a.icon})});
  (window.__ext||[]).forEach(id=>{const a=APPS[id];if(a)list.push({k:'e'+id,id,ext:true,title:a.name,icon:a.icon,act:false,min:false})});
  return list;
}
function drawTasks(){
  const t=$('#ptasks',panel),L=tasks(),keys=new Set(L.map(x=>x.k));
  nodes.forEach((n,k)=>{if(!keys.has(k)){nodes.delete(k);n.classList.add('gone');setTimeout(()=>n.remove(),320)}});
  L.forEach((x,i)=>{
    let n=nodes.get(x.k);
    if(!n){n=el('button','ptask pop launch',`<span class="pi">${x.icon}</span><span class="pt"></span>`);n.dataset.id=x.id;nodes.set(x.k,n);wireTask(n,x);setTimeout(()=>n.classList.remove('pop','launch'),1500)}
    n._x=x;n.querySelector('.pt').textContent=x.title;n.classList.toggle('open',true);n.classList.toggle('act',x.act);n.classList.toggle('min',x.min);n.title=x.title;
    if(t.children[i]!==n)t.insertBefore(n,t.children[i]||null);
  });
}
function wireTask(n){
  n.onclick=()=>{const x=n._x;if(x.ext){openApp(x.id);return}const w=x.w;if(x.act)minimize(w);else restore(w)};
  n.onauxclick=e=>{if(e.button===1){const x=n._x;x.w&&closeWin(x.w)}};
  n.oncontextmenu=e=>{e.preventDefault();hidePrev();const x=n._x;if(!x.w){return window.__popMenu&&__popMenu(e.clientX,e.clientY-120,[['Abrir',()=>openApp(x.id)]])}
    const w=x.w,NWS=window.__ws?__ws.NWS:4,items=[[x.min?'Restaurar':'Minimizar',()=>x.min?restore(w):minimize(w)],[w.max?'Restaurar tamaño':'Maximizar',()=>toggleMax(w)],'-'];
    for(let i=0;i<NWS;i++)if(i!==(w.ws||0))items.push(['Mover al escritorio '+(i+1),()=>{w.ws=i;window.__ws&&__ws.set(__ws.cur())}]);
    items.push('-',['Cerrar',()=>closeWin(w),true]);window.__popMenu&&__popMenu(e.clientX,e.clientY-210,items)};
  let hv;n.onmouseenter=()=>{clearTimeout(hv);hv=setTimeout(()=>showPrev(n),380)};n.onmouseleave=()=>{clearTimeout(hv);hidePrev(true)};
}
/* vista previa: miniatura real de la ventana (clon escalado) */
let pvT;
function showPrev(n){
  const x=n._x;if(!x||!x.w){return}const w=x.w,e=w.el;clearTimeout(pvT);
  const a=APPS[x.id];prev.innerHTML=`<div class="ph"><span class="pi">${a.icon}</span><span>${esc(x.title)}</span><button title="Cerrar">${TI.x}</button></div><div class="pv"></div>`;
  $('.ph .pi',prev).style.cssText='width:22px;height:22px;display:block;flex:none';
  $('.ph button',prev).onclick=()=>{closeWin(w);hidePrev()};
  const pv=$('.pv',prev),W=e.offsetWidth||600,H=e.offsetHeight||400,k=Math.min(228/W,140/H);
  try{const c=e.cloneNode(true);c.removeAttribute('id');$$('[id]',c).forEach(i=>i.removeAttribute('id'));c.className='win open';c.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform:scale(${k});transform-origin:0 0;opacity:1;pointer-events:none;animation:none;transition:none;display:flex`;pv.appendChild(c);
    $$('iframe',c).forEach(f=>{const d=el('div');d.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:var(--win-solid);font-size:40px';d.innerHTML=`<span style="width:90px;height:90px;display:block">${a.icon}</span>`;f.replaceWith(d)})}catch(err){}
  const r=n.getBoundingClientRect(),top=S.panelPos==='top';prev.style.left=Math.max(8,Math.min(innerWidth-258,r.left+r.width/2-125))+'px';
  prev.style[top?'top':'bottom']=(top?r.bottom+10:innerHeight-r.top+10)+'px';prev.style[top?'bottom':'top']='auto';prev.classList.add('on');
}
function hidePrev(delay){clearTimeout(pvT);if(delay){pvT=setTimeout(()=>{if(!prev.matches(':hover'))prev.classList.remove('on')},180)}else prev.classList.remove('on')}
prev.onmouseleave=()=>hidePrev(true);prev.onmouseenter=()=>clearTimeout(pvT);

/* ---------- selector de escritorios ---------- */
function drawPager(){
  const p=$('#ppager',panel),NWS=window.__ws?__ws.NWS:4,cw=window.__ws?__ws.cur():0;
  if(p.children.length!==NWS){p.innerHTML='';for(let i=0;i<NWS;i++){const b=el('i');b.onclick=()=>window.__ws&&__ws.set(i);p.appendChild(b)}p.onwheel=e=>{e.preventDefault();window.__ws&&__ws.set(__ws.cur()+(e.deltaY>0?1:-1))}}
  [...p.children].forEach((b,i)=>{const n=[...wins.values()].filter(w=>(w.ws||0)===i).length;b.className=i===cw?'on':'';b.textContent=n?String(n):'';b.title='Escritorio '+(i+1)+(n?` · ${n} ventana${n>1?'s':''}`:'')+'  (Ctrl+Alt+←/→)'});
}

/* ---------- bandeja ---------- */
const tray=$('#ptray',panel);
tray.innerHTML=`<button class="pbtn hz mb-b" id="thz" title="Hz y rendimiento"><i></i><b></b></button><button class="pbtn mb-b" id="tmu" style="display:none" title="Música">${TI.music}</button><button class="pbtn mb-b" data-t="cc" id="tnet" title="Red">${TI.net}</button><button class="pbtn mb-b" data-t="cc" id="tvol" title="Volumen (rueda para cambiar)">${TI.vol}</button><button class="pbtn mb-b" data-t="cc" id="tbat" title="Batería">${TI.bat}<span id="tbp">100%</span></button><button class="pbtn mb-b" data-t="nc" id="tnc" title="Notificaciones">${TI.bell}<span class="bb" id="tbb" style="display:none"></span></button><button class="pbtn clk mb-b" data-t="nc" id="tclk"><b>--:--</b><small>--</small></button><button class="pbtn sd mb-b" data-t="sd" title="Mostrar escritorio"></button>`;
tray.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='thz')return openApp('settings','pantalla');if(b.id==='tmu')return openApp('music');
  const k=b.dataset.t;if(k==='cc'){closeAM();$('#menubar .mb-b[title="Centro de control"]').click()}else if(k==='nc'){closeAM();$('#mclock').click()}
  else if(k==='sd'){const any=[...wins.values()].some(w=>!w.min&&(w.ws||0)===(window.__ws?__ws.cur():0));[...wins.values()].forEach(w=>{any?(!w.min&&minimize(w)):restore(w)})}};
$('#tvol',panel).onwheel=e=>{e.preventDefault();S.vol=Math.max(0,Math.min(1,(S.vol==null?.5:S.vol)+(e.deltaY>0?-.05:.05)));store.set('settings',S);tickTray();island.flash('\u{1F50A} '+Math.round(S.vol*100)+'%')};
function tickTray(){
  const d=new Date(),c=$('#tclk',panel);c.innerHTML=`<b>${d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}</b><small>${d.toLocaleDateString('es',{weekday:'short',day:'numeric',month:'short'})}</small>`;c.title=d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const b=window.PERF&&PERF.batt;if(b){$('#tbp',panel).textContent=Math.round(b.level*100)+'%';const bl=$('#pbl',panel);bl&&bl.setAttribute('width',String(Math.max(1,12*b.level)))}else{$('#tbat',panel).style.display='none'}
  const v=$('#tvol',panel);v.innerHTML=(S.vol===0?TI.mute:TI.vol);
  $('#tnet',panel).innerHTML=navigator.onLine?TI.net:TI.off;
  const m=typeof mus!=='undefined'&&mus.playing;$('#tmu',panel).style.display=m?'flex':'none';
  const n=(window.PK&&PK.ups&&PK.ups.total)||0,bb=$('#tbb',panel);bb.style.display=n?'grid':'none';bb.textContent=n;
  const h=window.PERF,z=$('#thz',panel);if(h){z.querySelector('b').textContent=h.hz+' Hz · '+h.fps+' fps';z.className='pbtn hz mb-b '+(h.fps>=h.hz*.85?'':h.fps>=h.hz*.55?'warn':'bad')}
}

/* ---------- menú de aplicaciones ---------- */
let cat='fav',amq='';
function allApps(){return [...new Set([...installed])].map(i=>APPS[i]).filter(a=>a&&!/^ext:/.test(a.id)&&a.id!=='installer'||a&&a.id==='installer').sort((a,b)=>a.name.localeCompare(b.name,'es'))}
function drawAM(){
  const apps=allApps(),counts={all:apps.length,fav:pinned.filter(i=>APPS[i]).length};apps.forEach(a=>{const c=menuCat(a);counts[c]=(counts[c]||0)+1});
  am.innerHTML=`<div class="as"><input id="amq" placeholder="Buscar aplicaciones, o escribe para preguntar a Calex…" value="${esc(amq)}" autocomplete="off"></div>
    <div class="ab"><div class="ac">${CATS.filter(c=>counts[c[0]]||c[0]==='fav').map(c=>`<button data-c="${c[0]}" class="${!amq&&cat===c[0]?'on':''}">${CI[c[0]]}${c[1]}<em>${counts[c[0]]||0}</em></button>`).join('')}</div><div class="al" id="aml"></div></div>
    <div class="af"><button class="us" id="amu"><span class="av">${esc((S.user||'U')[0].toUpperCase())}</span>${esc(S.user||'Usuario')}</button><div class="pw"><button title="Ajustes" data-p="set">${CI.sys}</button><button title="Bloquear" data-p="lock">${SV('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>')}</button><button title="Suspender" data-p="sleep">${SV('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>')}</button><button title="Reiniciar" data-p="re">${SV('<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 4.5v4.5H15"/>')}</button><button title="Apagar" data-p="off">${SV('<path d="M12 3v8.5M6.8 6.4a8 8 0 1 0 10.4 0"/>',2.2)}</button></div></div>`;
  const L=amq.trim().toLowerCase();
  let list=L?apps.filter(a=>(a.name+' '+(a.desc||'')).toLowerCase().includes(L)):cat==='fav'?pinned.map(i=>APPS[i]).filter(Boolean):cat==='all'?apps:apps.filter(a=>menuCat(a)===cat);
  const al=$('#aml',am);if(!list.length)al.innerHTML='<p class="sub" style="padding:18px">Nada por aquí.</p>';
  list.slice(0,200).forEach((a,i)=>{const r=el('button','ar',`<span class="ic" style="background:transparent">${a.icon}</span><span class="tx"><b>${esc(a.name)}</b><span>${esc(a.desc||'')}</span></span>`);r.style.animationDelay=Math.min(i,14)*18+'ms';r.dataset.id=a.id;
    r.onclick=()=>{closeAM();openApp(a.id)};
    r.oncontextmenu=e=>{e.preventDefault();const fixed=pinned.includes(a.id);window.__popMenu&&__popMenu(e.clientX,e.clientY,[['Abrir',()=>{closeAM();openApp(a.id)}],[fixed?'Quitar del panel':'Fijar al panel',()=>{fixed?pinned=pinned.filter(x=>x!==a.id):pinned.push(a.id);saveApps();drawQuick();drawAM()}]])};
    al.appendChild(r)});
  if(L){const r=el('button','ar',`<span class="ic" style="background:transparent">${(APPS.calex||{}).icon||''}</span><span class="tx"><b>Preguntar a Calex</b><span>“${esc(amq)}”</span></span>`);r.onclick=()=>{closeAM();openApp('calex',amq)};al.appendChild(r)}
  $$('.ac button',am).forEach(b=>b.onclick=()=>{cat=b.dataset.c;amq='';drawAM()});
  const q=$('#amq',am);q.oninput=()=>{amq=q.value;drawAM();const n=$('#amq',am);n.focus();n.setSelectionRange(n.value.length,n.value.length)};
  q.onkeydown=e=>{if(e.key==='Enter'){const f=$('.ar',am);f&&f.click()}else if(e.key==='Escape')closeAM()};
  $('#amu',am).onclick=()=>{closeAM();openApp('settings','perfil')};
  $$('.pw button',am).forEach(b=>b.onclick=()=>{closeAM();window.__power&&__power(b.dataset.p)});
}
function openAM(){window.__calex&&__calex.closePanels();closeLP&&closeLP();amq='';if(!pinned.length)cat='all';drawAM();am.classList.add('on');$('#pmenu',panel).classList.add('on');setTimeout(()=>{const q=$('#amq',am);q&&q.focus()},160)}
function closeAM(){am.classList.remove('on');$('#pmenu',panel).classList.remove('on')}
$('#pmenu',panel).onclick=e=>{e.stopPropagation();am.classList.contains('on')?closeAM():openAM()};
document.addEventListener('pointerdown',e=>{if(am.classList.contains('on')&&!e.target.closest('#am,#pmenu'))closeAM()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')closeAM();if(e.ctrlKey&&e.shiftKey&&e.key==='Escape'){e.preventDefault();openApp('monitor')}if(e.altKey&&e.key==='F2'){e.preventDefault();document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))}});
addEventListener('keyup',e=>{if(e.key==='Meta'&&document.body.classList.contains('lay-panel')){am.classList.contains('on')?closeAM():openAM()}});

/* menú contextual del panel */
panel.addEventListener('contextmenu',e=>{if(e.target.closest('.ptask,#pq .pbtn'))return;e.preventDefault();window.__popMenu&&__popMenu(e.clientX,e.clientY-170,[['Panel arriba',()=>setPanel({panelPos:'top'})],['Panel abajo',()=>setPanel({panelPos:'bottom'})],'-',['Compacto',()=>setPanel({panelSize:40})],['Normal',()=>setPanel({panelSize:46})],['Grande',()=>setPanel({panelSize:54})],'-',['Ajustes del sistema',()=>openApp('settings','apariencia')]])});
function setPanel(o){Object.assign(S,o);store.set('settings',S);applyPanel()}
function applyPanel(){
  const b=document.body,on=b.classList.contains('lay-panel');b.classList.toggle('panel-top',S.panelPos==='top');
  document.documentElement.style.setProperty('--ph',S.panelSize+'px');document.documentElement.style.setProperty('--pt',(S.panelPos==='top'&&on?S.panelSize:0)+'px');panel.style.setProperty('--ph',S.panelSize+'px');
  [...document.querySelectorAll('#panel .ptask .pi')].forEach(i=>{i.style.width=i.style.height=Math.round(S.panelSize*.56)+'px'});
}
window.__applyPanel=applyPanel;

/* ---------- ciclo ---------- */
function refresh(){if(!document.body.classList.contains('lay-panel'))return;drawTasks();drawPager();tickTray()}
setInterval(refresh,350);
const _al=window.__applyLayout;
window.__applyLayout=function(){_al&&_al();setTimeout(()=>{applyPanel();drawQuick();refresh()},30)};
new MutationObserver(()=>{applyPanel()}).observe(document.body,{attributes:true,attributeFilter:['class']});
let qs='';setInterval(()=>{const s=pinned.join(',')+installed.size;if(s!==qs){qs=s;drawQuick()}},800);
applyPanel();drawQuick();refresh();
})();
