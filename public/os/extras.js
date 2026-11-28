'use strict';
/* Calex OS · extras: bloqueo, Centro de control, Centro de notificaciones y widgets, Spotlight,
   selector de ventanas, menú contextual, ajuste a bordes y apps (Calendario, Tiempo, Cámara, Fotos, Monitor, Cronómetro). */
(()=>{
const css=el('style');css.textContent=`
#boot{position:fixed;inset:0;z-index:3000;background:#000;display:grid;place-items:center;transition:opacity .7s var(--smooth)}
#boot.off{opacity:0;pointer-events:none}
#boot .lg{width:92px;height:92px;border-radius:26px;display:grid;place-items:center;font-size:46px;background:linear-gradient(145deg,#7a5cff,#ff4fa3);box-shadow:0 0 80px rgba(122,92,255,.6);animation:bpulse 1.6s ease-in-out infinite alternate}
#boot .nm{margin-top:22px;text-align:center;font-weight:600;letter-spacing:.2em;font-size:13px;color:#fff;opacity:.85}
#boot .pb{width:150px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);margin:18px auto 0;overflow:hidden}
#boot .pb i{display:block;height:100%;width:0;background:#fff;border-radius:2px;transition:width 1.3s cubic-bezier(.3,.7,.2,1)}
@keyframes bpulse{to{transform:scale(1.06)}}
#lock{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;padding-top:13vh;background:rgba(0,0,0,.28);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);transition:transform .7s var(--spring),opacity .5s;touch-action:none;color:#fff;cursor:pointer}
#lock.up{transform:translateY(-105%);opacity:.4;pointer-events:none}
#lock .d{font-size:20px;font-weight:600;opacity:.9}
#lock .t{font-size:min(30vw,128px);font-weight:700;line-height:1.05;letter-spacing:-.03em;text-shadow:0 8px 40px rgba(0,0,0,.3)}
#lock .h{position:absolute;bottom:7vh;font-size:14px;opacity:.8;animation:hint 2.2s ease-in-out infinite}
@keyframes hint{50%{transform:translateY(-8px);opacity:1}}
#lock .pin{display:none;margin-top:30px;text-align:center}#lock.haspin .pin{display:block}#lock.haspin .h{display:none}
#lock .pin .dots{display:flex;gap:14px;justify-content:center;margin-bottom:20px}
#lock .pin .dots i{width:13px;height:13px;border-radius:50%;border:1.5px solid #fff}#lock .pin .dots i.f{background:#fff}
#lock .pin .pad{display:grid;grid-template-columns:repeat(3,72px);gap:14px}
#lock .pin button{height:72px;border-radius:50%;background:rgba(255,255,255,.16);font-size:26px;color:#fff;font-weight:500}
#lock .pin.shake{animation:shk .4s}@keyframes shk{25%{transform:translateX(-12px)}75%{transform:translateX(12px)}}
.mb-b{cursor:pointer;padding:2px 6px;border-radius:7px;transition:background .2s}.mb-b:hover{background:rgba(255,255,255,.18)}
.panel{position:fixed;z-index:970;border-radius:26px;padding:16px;opacity:0;pointer-events:none;transform:translateY(-10px) scale(.96);transform-origin:top right;transition:opacity .25s,transform .5s var(--spring);box-shadow:var(--shadow);max-height:calc(100vh - 50px);overflow:auto}
.panel.on{opacity:1;pointer-events:auto;transform:none}
#cc{top:38px;right:12px;width:330px}
.cg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.tile{height:84px;border-radius:20px;background:var(--glass-strong);display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:12px;font-size:12px;font-weight:600;text-align:left;transition:transform .25s var(--spring),background .25s}
.tile:active{transform:scale(.94)}.tile i{font-style:normal;font-size:22px}.tile.on{background:var(--accent);color:#fff}
.sl{margin-top:12px;border-radius:20px;background:var(--glass-strong);padding:12px 14px;display:flex;align-items:center;gap:12px;font-size:13px;font-weight:600}
.sl input{flex:1;accent-color:var(--accent)}
#nc{top:38px;right:12px;width:360px}
#nc h3{font-size:34px;font-weight:700;margin-bottom:2px}#nc .sub{margin-bottom:10px}
.card{border-radius:20px;background:var(--glass-strong);padding:14px;margin-bottom:10px}
.card h4{font-size:12px;color:var(--text-dim);text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center;font-size:12px}
.cal b{color:var(--text-dim);font-weight:600;font-size:10px;padding:3px 0}
.cal span{padding:6px 0;border-radius:50%;aspect-ratio:1;display:grid;place-items:center;position:relative}
.cal span.t{background:var(--accent);color:#fff;font-weight:700}.cal span.e::after{content:'';position:absolute;bottom:2px;width:4px;height:4px;border-radius:50%;background:#ff9f0a}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chips button{padding:7px 12px;border-radius:16px;background:var(--glass);border:1px solid var(--stroke);font-size:12px;font-weight:600;transition:transform .2s var(--spring)}.chips button:active{transform:scale(.94)}
.hist{font-size:12px;padding:7px 0;border-bottom:1px solid var(--stroke)}.hist:last-child{border:0}.hist span{color:var(--text-dim)}
#spot{position:fixed;inset:0;z-index:1500;display:none;justify-content:center;padding-top:16vh;background:rgba(0,0,0,.25)}
#spot.on{display:flex;animation:fi .2s}@keyframes fi{from{opacity:0}}
#spot .box{width:min(620px,94vw);align-self:flex-start;border-radius:24px;overflow:hidden;animation:pop .45s var(--spring);box-shadow:var(--shadow)}
@keyframes pop{from{transform:scale(.94) translateY(-10px);opacity:0}}
#spot input{width:100%;height:58px;border:0;outline:0;background:transparent;font-size:20px;padding:0 22px;user-select:text}
#spot .res{max-height:50vh;overflow:auto;border-top:1px solid var(--stroke)}
#spot .r{display:flex;align-items:center;gap:12px;padding:10px 18px;font-size:14px;cursor:pointer}#spot .r.on{background:var(--accent);color:#fff}
#spot .r .ic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font-size:16px;flex:none}#spot .r small{margin-left:auto;opacity:.65}
#mc{position:fixed;inset:0;z-index:1400;display:none;flex-wrap:wrap;gap:22px;align-content:center;justify-content:center;padding:60px 40px 120px;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(30px);backdrop-filter:blur(30px)}
#mc.on{display:flex;animation:fi .25s}
#mc .c{width:260px;height:170px;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px;cursor:pointer;transition:transform .35s var(--spring);animation:pop .5s var(--spring) backwards}
#mc .c:hover{transform:scale(1.06)}#mc .c .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:22px}#mc .c b{font-size:14px}#mc .c span{font-size:12px;color:var(--text-dim)}
#mc .none{font-size:18px;opacity:.8;align-self:center}
#ctx{position:fixed;z-index:1600;min-width:210px;border-radius:14px;padding:6px;display:none;box-shadow:var(--shadow);font-size:13px;animation:pop .3s var(--spring)}
#ctx.on{display:block}#ctx button{display:block;width:100%;text-align:left;padding:8px 12px;border-radius:8px}#ctx button:hover{background:var(--accent);color:#fff}#ctx hr{border:0;border-top:1px solid var(--stroke);margin:5px 6px}
#bright{position:fixed;inset:0;z-index:3500;background:#000;pointer-events:none;opacity:0}
#widgets{position:absolute;left:22px;top:18px;display:flex;flex-direction:column;gap:14px;z-index:1;width:170px}
.wg{border-radius:24px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);cursor:default}
.wg.clock{display:grid;place-items:center;aspect-ratio:1}.wg svg{width:100%;height:100%}
.wg h5{font-size:11px;color:var(--text-dim);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.wg .big{font-size:34px;font-weight:700;line-height:1}.wg p{font-size:12px;color:var(--text-dim);margin-top:4px}
.wg .ev{font-size:12px;padding:3px 0}
@media (max-width:1000px){#widgets{display:none}}
.snap{transition:all .4s var(--spring)!important}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;cursor:pointer;transition:transform .3s var(--spring)}.gal img:hover{transform:scale(1.04)}
.shutter{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);width:62px;height:62px;border-radius:50%;background:#fff;border:5px solid rgba(255,255,255,.5);box-shadow:0 0 0 2px rgba(0,0,0,.2);transition:transform .15s var(--spring)}.shutter:active{transform:translateX(-50%) scale(.88)}
.flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.flash.go{animation:fl .4s}@keyframes fl{from{opacity:.9}}
.bar2{height:8px;border-radius:4px;background:var(--glass-strong);overflow:hidden;margin:6px 0 12px}.bar2 i{display:block;height:100%;background:var(--accent);border-radius:4px;transition:width .4s}
`;document.head.appendChild(css);

/* ===== ajustes extra ===== */
if(S.dnd==null)S.dnd=false;
if(S.bright==null)S.bright=1;if(S.vol==null)S.vol=.5;

/* ===== arranque + bloqueo ===== */
const boot=el('div','',`<div><div class="lg">&#10024;</div><div class="nm">CALEX OS</div><div class="pb"><i></i></div></div>`);boot.id='boot';document.body.appendChild(boot);
requestAnimationFrame(()=>requestAnimationFrame(()=>$('.pb i',boot).style.width='100%'));
const lock=el('div','',`<div class="d" id="lkd"></div><div class="t" id="lkt"></div>
  <div class="h">&#8679; Desliza hacia arriba o pulsa para entrar</div>
  <div class="pin"><div class="dots"><i></i><i></i><i></i><i></i></div><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'&#9003;'].map(k=>`<button data-k="${k}" ${k===''?'style="visibility:hidden"':''}>${k}</button>`).join('')}</div></div>`);
lock.id='lock';document.body.appendChild(lock);
let typed='';
function lockTick(){const d=new Date();$('#lkt').textContent=d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});$('#lkd').textContent=d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})}
setInterval(lockTick,1000);lockTick();
function doLock(){typed='';lock.classList.remove('up');lock.classList.toggle('haspin',!!S.pin);$$('.dots i',lock).forEach(i=>i.classList.remove('f'));closePanels();}
function unlock(){lock.classList.add('up');try{sessionStorage.setItem('cx.unlocked','1')}catch(e){}}
function tryUnlock(){if(!S.pin)return unlock();/* con código: se usa el teclado */}
lock.addEventListener('pointerdown',e=>{lock._y=e.clientY});
lock.addEventListener('pointerup',e=>{if(e.target.closest('.pin'))return;if(!S.pin&&(lock._y-e.clientY>40||Math.abs(lock._y-e.clientY)<8))unlock()});
$$('.pin button',lock).forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.k;
  if(k==='⌫'||b.textContent==='⌫')typed=typed.slice(0,-1);else if(/\d/.test(k))typed+=k;
  $$('.dots i',lock).forEach((i,n)=>i.classList.toggle('f',n<typed.length));
  if(typed.length===4){if(typed===S.pin)unlock();else{const p=$('.pin',lock);p.classList.remove('shake');void p.offsetWidth;p.classList.add('shake');typed='';setTimeout(()=>$$('.dots i',lock).forEach(i=>i.classList.remove('f')),300)}}});
addEventListener('keydown',e=>{if(!lock.classList.contains('up')){if(e.key==='Enter'&&!S.pin)unlock();else if(S.pin&&/^\d$/.test(e.key)){const b=$(`.pin button[data-k="${e.key}"]`,lock);b&&b.click()}e.stopPropagation()}},true);
let skip=false;try{skip=sessionStorage.getItem('cx.unlocked')==='1'}catch(e){}
lock.classList.toggle('haspin',!!S.pin);
if(skip)lock.classList.add('up');
setTimeout(()=>boot.classList.add('off'),skip?200:1700);setTimeout(()=>boot.remove(),2600);

/* ===== barra de menú: Centro de control y notificaciones ===== */
const mb=$('#menubar'),clk=$('#mclock');
const bCC=el('span','m mb-b','&#9881;&#65039; &#128246;');bCC.title='Centro de control';
const bMC=el('span','m mb-b','&#9638;');bMC.title='Selector de ventanas (Alt+Tab)';
const bSp=el('span','m mb-b','&#128269;');bSp.title='Spotlight (Ctrl+K)';
mb.insertBefore(bSp,$('#bat'));mb.insertBefore(bMC,$('#bat'));mb.insertBefore(bCC,$('#bat'));clk.classList.add('mb-b');
const logo=mb.firstElementChild;logo.classList.add('mb-b');logo.title='Menú de Calex OS';

const cc=el('div','panel glass');cc.id='cc';document.body.appendChild(cc);
const nc=el('div','panel glass');nc.id='nc';document.body.appendChild(nc);
const bright=el('div');bright.id='bright';document.body.appendChild(bright);
const applyBright=()=>{bright.style.opacity=String((1-S.bright)*.75)};applyBright();
function closePanels(){cc.classList.remove('on');nc.classList.remove('on');ctx.classList.remove('on')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.panel,.mb-b,#ctx'))closePanels()},true);

function drawCC(){
  const online=navigator.onLine;
  cc.innerHTML=`<div class="cg">
   <button class="tile ${online?'on':''}" id="t-net"><i>&#128246;</i>Wi-Fi<br><small style="font-weight:500;opacity:.8">${online?'Conectado':'Sin red'}</small></button>
   <button class="tile ${S.theme==='dark'?'on':''}" id="t-dark"><i>&#127769;</i>Modo oscuro</button>
   <button class="tile ${S.dnd?'on':''}" id="t-dnd"><i>&#128277;</i>No molestar</button>
   <button class="tile ${S.noblur?'on':''}" id="t-perf"><i>&#9889;</i>Rendimiento</button>
   <button class="tile ${S.still?'on':''}" id="t-still"><i>&#127745;</i>Fondo estático</button>
   <button class="tile" id="t-full"><i>&#9974;</i>Pantalla completa</button></div>
   <div class="sl">&#9728;&#65039;<input type="range" id="s-b" min="30" max="100" value="${S.bright*100}"></div>
   <div class="sl">&#128266;<input type="range" id="s-v" min="0" max="100" value="${S.vol*100}"></div>
   <div class="sl" style="justify-content:space-between"><span>&#127925; ${TRACKS[mus.i][0]}</span><span><button id="m-p" style="font-size:18px;padding:0 8px">&#9198;</button><button id="m-pl" style="font-size:20px;padding:0 8px">${mus.playing?'&#10074;&#10074;':'&#9654;'}</button><button id="m-n" style="font-size:18px;padding:0 8px">&#9197;</button></span></div>
   <div class="cg" style="margin-top:12px"><button class="tile" id="t-lock"><i>&#128274;</i>Bloquear</button><button class="tile" id="t-calex"><i>&#10024;</i>Calex</button><button class="tile" id="t-set"><i>&#9881;&#65039;</i>Ajustes</button></div>`;
  const sv=()=>{store.set('settings',S)};const tg=(id,fn)=>$(id,cc).onclick=()=>{fn();applySettings();drawCC()};
  tg('#t-dark',()=>S.theme=S.theme==='dark'?'light':'dark');tg('#t-dnd',()=>S.dnd=!S.dnd);tg('#t-perf',()=>S.noblur=!S.noblur);tg('#t-still',()=>S.still=!S.still);
  $('#t-net',cc).onclick=()=>notify('Red',navigator.onLine?'Conectado a internet':'Sin conexión','&#128246;');
  $('#t-full',cc).onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})};
  $('#s-b',cc).oninput=e=>{S.bright=e.target.value/100;applyBright();sv()};$('#s-v',cc).oninput=e=>{S.vol=e.target.value/100;sv();if(mus.playing)musicTone()};
  $('#m-pl',cc).onclick=()=>{musicToggle();drawCC()};$('#m-n',cc).onclick=()=>{musicSkip(1);drawCC()};$('#m-p',cc).onclick=()=>{musicSkip(-1);drawCC()};
  $('#t-lock',cc).onclick=()=>{closePanels();doLock()};$('#t-calex',cc).onclick=()=>{closePanels();openApp('calex')};$('#t-set',cc).onclick=()=>{closePanels();openApp('settings')};
}
bCC.onclick=()=>{const on=!cc.classList.contains('on');closePanels();if(on){drawCC();cc.classList.add('on')}};

/* historial de notificaciones + No molestar */
const history=[];const _notify=notify;
notify=function(title,msg,icon){history.unshift({title,msg,icon:icon||'&#128276;',t:new Date()});history.length=Math.min(history.length,20);if(!S.dnd)_notify(title,msg,icon)};

const events=()=>store.get('events',{});const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function calGrid(d,ev){
  const y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),today=dkey(new Date());
  let h=['L','M','X','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(first);
  for(let i=1;i<=n;i++){const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(i).padStart(2,'0');h+=`<span class="${k===today?'t':''} ${ev[k]?'e':''}" data-k="${k}">${i}</span>`}
  return h;
}
function drawNC(){
  const d=new Date(),ev=events(),te=ev[dkey(d)]||[],bat=window.__bat;
  nc.innerHTML=`<h3>${d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}</h3><p class="sub">${d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
   <div class="card"><h4>${d.toLocaleDateString('es',{month:'long',year:'numeric'})}</h4><div class="cal">${calGrid(d,ev)}</div></div>
   <div class="card"><h4>Hoy</h4>${te.length?te.map(t=>`<div class="ev">&#9679; ${esc(t)}</div>`).join(''):'<p class="sub" style="margin:0">Sin eventos</p>'}</div>
   <div class="card"><h4>Calex sugiere</h4><div class="chips">${['Resume mi día','Dame una idea de proyecto','Explícame algo nuevo','Ayúdame a escribir un correo'].map(q=>`<button>${q}</button>`).join('')}</div></div>
   <div class="card"><h4>Sistema</h4><div style="font-size:13px;display:grid;grid-template-columns:1fr 1fr;gap:6px"><span>Núcleos: <b>${navigator.hardwareConcurrency||'?'}</b></span><span>Memoria: <b>${navigator.deviceMemory?navigator.deviceMemory+' GB':'?'}</b></span><span>Ventanas: <b>${wins.size}</b></span><span>Apps: <b>${installed.size}</b></span></div></div>
   <div class="card"><h4>Notificaciones ${S.dnd?'(No molestar)':''}</h4>${history.length?history.slice(0,6).map(h=>`<div class="hist">${h.icon} <b>${esc(h.title)}</b> <span>${esc(h.msg)}</span></div>`).join(''):'<p class="sub" style="margin:0">Todo al día</p>'}</div>`;
  $$('.chips button',nc).forEach(b=>b.onclick=()=>{closePanels();openApp('calex',b.textContent)});
}
clk.onclick=()=>{const on=!nc.classList.contains('on');closePanels();if(on){drawNC();nc.classList.add('on')}};
if(navigator.getBattery)navigator.getBattery().then(b=>{window.__bat=b;b.addEventListener('chargingchange',()=>island.flash(b.charging?'⚡ Cargando '+Math.round(b.level*100)+'%':'🔋 Sin cargar'))});
logo.onclick=e=>{e.stopPropagation();showCtx(8,34,[['Acerca de Calex OS',()=>notify('Calex OS 1.0','Escritorio con isla dinámica, blur y Calex integrado','✨')],['Ajustes del sistema',()=>openApp('settings')],['Calex Store',()=>openApp('store')],'-',['Bloquear pantalla',doLock],['Spotlight',openSpot]])};

/* ===== menú contextual ===== */
const ctx=el('div','glass');ctx.id='ctx';document.body.appendChild(ctx);
function showCtx(x,y,items){
  ctx.innerHTML='';items.forEach(it=>{if(it==='-')return ctx.appendChild(el('hr'));const b=el('button','',it[0]);b.onclick=()=>{ctx.classList.remove('on');it[1]()};ctx.appendChild(b)});
  ctx.classList.add('on');const r=ctx.getBoundingClientRect();ctx.style.left=Math.min(x,innerWidth-r.width-8)+'px';ctx.style.top=Math.min(y,innerHeight-r.height-8)+'px';
}
$('#desk').addEventListener('contextmenu',e=>{
  if(e.target.closest('.win,.wg'))return;e.preventDefault();
  showCtx(e.clientX,e.clientY,[['Nueva nota',()=>openApp('notes')],['Abrir Terminal',()=>openApp('terminal')],'-',['Cambiar fondo',()=>{S.wall=(S.wall+1)%WALLS.length;applySettings()}],['Alternar modo oscuro',()=>{S.theme=S.theme==='dark'?'light':'dark';applySettings()}],['Ajustes',()=>openApp('settings')],'-',['Spotlight',openSpot],['Bloquear pantalla',doLock]]);
});

/* ===== Spotlight ===== */
const sp=el('div','',`<div class="box glass"><input placeholder="Buscar apps, archivos, calcular… o preguntar a Calex" autocomplete="off"><div class="res"></div></div>`);sp.id='spot';document.body.appendChild(sp);
const si=$('input',sp),sr=$('.res',sp);let sel=0,items=[];
function walk(o,p=[],out=[]){Object.keys(o).forEach(k=>{if(typeof o[k]==='object')walk(o[k],[...p,k],out);else out.push({n:k,p})});return out}
function spotSearch(q){
  const L=q.toLowerCase().trim();items=[];
  if(L){
    if(/^[\d\s+\-*/().%]+$/.test(L)&&/[+\-*/%]/.test(L)){try{const v=Function('"use strict";return ('+L.replace(/%/g,'/100')+')')();if(isFinite(v))items.push({ic:'∑',bg:BG.orange,t:String(+v.toPrecision(12)),s:'Resultado',run:()=>navigator.clipboard&&navigator.clipboard.writeText(String(v))})}catch(e){}}
    Object.values(APPS).filter(a=>a.name.toLowerCase().includes(L)||a.desc.toLowerCase().includes(L)).slice(0,6).forEach(a=>items.push({ic:a.icon,bg:a.bg,t:a.name,s:installed.has(a.id)?'App':'Obtener en la Store',run:()=>installed.has(a.id)?openApp(a.id):openApp('store')}));
    walk(fs).filter(f=>f.n.toLowerCase().includes(L)).slice(0,4).forEach(f=>items.push({ic:'📄',bg:BG.blue,t:f.n,s:'/'+f.p.join('/'),run:()=>openApp('notes',{name:f.n,path:f.p})}));
    items.push({ic:'✨',bg:grad('#7a5cff','#ff4fa3'),t:'Preguntar a Calex: '+q,s:'Calex',run:()=>openApp('calex',q)});
    items.push({ic:'🧭',bg:BG.blue,t:'Buscar en la web: '+q,s:'Navegador',run:()=>{openApp('browser');}});
  }else{[...installed].slice(0,6).forEach(id=>{const a=APPS[id];a&&items.push({ic:a.icon,bg:a.bg,t:a.name,s:'App',run:()=>openApp(id)})})}
  sel=0;sr.innerHTML='';items.forEach((it,i)=>{const r=el('div','r'+(i===0?' on':''),`<span class="ic" style="background:${it.bg}">${it.ic}</span>${esc(it.t)}<small>${esc(it.s)}</small>`);r.onclick=()=>{closeSpot();it.run()};r.onmousemove=()=>mark(i);sr.appendChild(r)});
}
function mark(i){sel=i;$$('.r',sr).forEach((r,n)=>r.classList.toggle('on',n===i))}
function openSpot(){closePanels();closeLP();sp.classList.add('on');si.value='';spotSearch('');setTimeout(()=>si.focus(),50)}
function closeSpot(){sp.classList.remove('on')}
si.oninput=()=>spotSearch(si.value);
si.onkeydown=e=>{if(e.key==='ArrowDown'){mark(Math.min(items.length-1,sel+1));e.preventDefault()}else if(e.key==='ArrowUp'){mark(Math.max(0,sel-1));e.preventDefault()}else if(e.key==='Enter'&&items[sel]){closeSpot();items[sel].run()}else if(e.key==='Escape')closeSpot()};
sp.addEventListener('pointerdown',e=>{if(e.target===sp)closeSpot()});bSp.onclick=openSpot;

/* ===== selector de ventanas (Alt+Tab / Mission Control) ===== */
const mc=el('div');mc.id='mc';document.body.appendChild(mc);
function openMC(){
  mc.innerHTML='';const list=[...wins.values()];
  if(!list.length)mc.appendChild(el('div','none','No hay ventanas abiertas'));
  list.forEach((w,i)=>{const a=APPS[w.app],c=el('div','c glass',`<span class="ic" style="background:${a.bg}">${a.icon}</span><b>${esc(a.name)}</b><span>${w.min?'Minimizada':'Abierta'} · clic para traer</span>`);c.style.animationDelay=i*40+'ms';c.onclick=()=>{closeMC();restore(w)};mc.appendChild(c)});
  mc.classList.add('on');
}
function closeMC(){mc.classList.remove('on')}
mc.addEventListener('pointerdown',e=>{if(e.target===mc)closeMC()});bMC.onclick=()=>mc.classList.contains('on')?closeMC():openMC();
let tabIdx=0;
addEventListener('keydown',e=>{
  if(!lock.classList.contains('up'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||(e.ctrlKey&&e.code==='Space')){e.preventDefault();sp.classList.contains('on')?closeSpot():openSpot()}
  else if(e.altKey&&e.key==='Tab'){e.preventDefault();const l=[...wins.values()];if(l.length){tabIdx=(tabIdx+1)%l.length;restore(l[tabIdx])}}
  else if(e.key==='F3'||(e.ctrlKey&&e.key==='ArrowUp')){e.preventDefault();mc.classList.contains('on')?closeMC():openMC()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='l'&&e.altKey){e.preventDefault();doLock()}
  else if(e.key==='Escape'){closeMC();closeSpot();closePanels()}
});

/* ===== ajuste a bordes (arrastra la ventana al borde) ===== */
let dragEl=null;
document.addEventListener('pointerdown',e=>{const tb=e.target.closest&&e.target.closest('.tb');dragEl=tb&&!e.target.closest('.lights')?tb.parentElement:null},true);
document.addEventListener('pointerup',e=>{
  if(!dragEl)return;const w=wins.get(dragEl);dragEl=null;if(!w||w.max)return;
  const W=innerWidth,H=innerHeight-30,x=e.clientX,y=e.clientY;let box=null;
  if(y<=4)return toggleMax(w);
  if(x<=4)box=[8,8,W/2-12,H-16];else if(x>=W-5)box=[W/2+4,8,W/2-12,H-16];
  if(box){w.el.classList.add('snap');w.el.style.left=box[0]+'px';w.el.style.top=box[1]+'px';w.el.style.width=box[2]+'px';w.el.style.height=box[3]+'px';setTimeout(()=>w.el.classList.remove('snap'),500)}
});

/* ===== widgets de escritorio ===== */
const wg=el('div','');wg.id='widgets';$('#desk').appendChild(wg);
function drawWidgets(){
  const d=new Date(),ev=(events()[dkey(d)]||[]).slice(0,2);
  const h=d.getHours()%12+d.getMinutes()/60,m=d.getMinutes()+d.getSeconds()/60,s=d.getSeconds();
  const hand=(a,l,w,c)=>`<line x1="50" y1="50" x2="${50+Math.sin(a)*l}" y2="${50-Math.cos(a)*l}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const ticks=[...Array(12)].map((_,i)=>`<line x1="${50+Math.sin(i*Math.PI/6)*41}" y1="${50-Math.cos(i*Math.PI/6)*41}" x2="${50+Math.sin(i*Math.PI/6)*45}" y2="${50-Math.cos(i*Math.PI/6)*45}" stroke="currentColor" stroke-width="${i%3?1:2}" opacity=".7"/>`).join('');
  wg.innerHTML=`<div class="wg glass clock"><svg viewBox="0 0 100 100" style="color:var(--text)">${ticks}${hand(h*Math.PI/6,26,3.4,'currentColor')}${hand(m*Math.PI/30,37,2.4,'currentColor')}${hand(s*Math.PI/30,40,1.2,'#ff9f0a')}<circle cx="50" cy="50" r="2.6" fill="#ff9f0a"/></svg></div>
   <div class="wg glass"><h5>${d.toLocaleDateString('es',{weekday:'long'})}</h5><div class="big">${d.getDate()}</div><p>${d.toLocaleDateString('es',{month:'long',year:'numeric'})}</p>${ev.map(t=>`<div class="ev">&#9679; ${esc(t)}</div>`).join('')}</div>
   <div class="wg glass" id="wg-calex" style="cursor:pointer"><h5>&#10024; Calex</h5><p style="color:var(--text);font-size:13px;margin:0">¿En qué te ayudo hoy?</p></div>`;
  $('#wg-calex',wg).onclick=islandAsk;
}
drawWidgets();
// optimizacion: el DOM del reloj se reconstruye 1 vez por minuto; cada segundo solo se mueven las agujas
function tickHands(){if(document.hidden)return;const L=$$('.clock svg line',wg);if(L.length<15)return;const d=new Date(),h=d.getHours()%12+d.getMinutes()/60,m=d.getMinutes()+d.getSeconds()/60,s=d.getSeconds();
  [[12,h*Math.PI/6,26],[13,m*Math.PI/30,37],[14,s*Math.PI/30,40]].forEach(([i,a,l])=>{L[i].setAttribute('x2',50+Math.sin(a)*l);L[i].setAttribute('y2',50-Math.cos(a)*l)})}
setInterval(tickHands,1000);setInterval(()=>{if(!document.hidden)drawWidgets()},60000);

/* ===== apps nuevas ===== */
const ARG='background:var(--glass-strong);border:1px solid var(--stroke);border-radius:10px;padding:7px 10px;outline:0;user-select:text';

reg({id:'calendar',name:'Calendario',icon:'&#128197;',bg:grad('#ff6b6b','#ff3d6e'),cat:'Productividad',desc:'Calendario con eventos y recordatorios',size:'0,2 MB',w:520,h:520,
  build(w){
    const root=el('div','pad');w.body.appendChild(root);let cur=new Date(),sel=dkey(new Date());
    function draw(){
      const ev=events();root.innerHTML=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><h2 style="flex:1;text-transform:capitalize;margin:0">${cur.toLocaleDateString('es',{month:'long',year:'numeric'})}</h2><button class="btn g" id="pv">&#8249;</button><button class="btn g" id="td">Hoy</button><button class="btn g" id="nx">&#8250;</button></div>
        <div class="cal" style="font-size:14px">${calGrid(cur,ev)}</div>
        <h4 style="margin:16px 0 6px;color:var(--text-dim)">${sel}</h4>${(ev[sel]||[]).map((t,i)=>`<div class="fi"><span style="flex:1">&#9679; ${esc(t)}</span><button data-d="${i}" style="opacity:.5">&#10005;</button></div>`).join('')||'<p class="sub">Sin eventos este día</p>'}
        <div style="display:flex;gap:8px;margin-top:8px"><input id="ne" placeholder="Nuevo evento" style="flex:1;${ARG}"><button class="btn" id="ad">Añadir</button></div>`;
      $$('.cal span[data-k]',root).forEach(s=>{s.style.cursor='pointer';s.onclick=()=>{sel=s.dataset.k;draw()};if(s.dataset.k===sel)s.style.outline='2px solid var(--accent)'});
      $('#pv',root).onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);draw()};$('#nx',root).onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);draw()};$('#td',root).onclick=()=>{cur=new Date();sel=dkey(cur);draw()};
      const add=()=>{const v=$('#ne',root).value.trim();if(!v)return;const e=events();(e[sel]=e[sel]||[]).push(v);store.set('events',e);notify('Evento añadido',v,'&#128197;');draw()};
      $('#ad',root).onclick=add;$('#ne',root).onkeydown=e=>{if(e.key==='Enter')add()};
      $$('[data-d]',root).forEach(b=>b.onclick=()=>{const e=events();e[sel].splice(+b.dataset.d,1);if(!e[sel].length)delete e[sel];store.set('events',e);draw()});
    }
    draw();
  }});

const WX={0:['☀️','Despejado'],1:['🌤️','Casi despejado'],2:['⛅','Parcialmente nublado'],3:['☁️','Nublado'],45:['🌫️','Niebla'],48:['🌫️','Niebla'],51:['🌦️','Llovizna'],53:['🌦️','Llovizna'],55:['🌧️','Llovizna fuerte'],61:['🌧️','Lluvia'],63:['🌧️','Lluvia'],65:['🌧️','Lluvia fuerte'],71:['🌨️','Nieve'],73:['🌨️','Nieve'],75:['❄️','Nieve fuerte'],80:['🌦️','Chubascos'],81:['🌧️','Chubascos'],82:['⛈️','Chubascos fuertes'],95:['⛈️','Tormenta'],96:['⛈️','Tormenta'],99:['⛈️','Tormenta']};
reg({id:'weather',name:'Tiempo',icon:'&#127780;&#65039;',bg:grad('#4facfe','#00c6ff'),cat:'Internet',desc:'El tiempo de tu ciudad (Open-Meteo)',size:'0,2 MB',w:420,h:520,
  build(w){
    const root=el('div','pad');w.body.appendChild(root);
    const show=h=>root.innerHTML=h;
    async function load(lat,lon,name){
      show('<p class="sub">Cargando…</p>');
      try{
        const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
        const d=await r.json();if(d.error)throw new Error(d.reason||'Error del servicio');
        const c=d.current,wx=WX[c.weather_code]||['🌡️','—'];
        store.set('wxcity',{lat,lon,name});
        show(`<div style="text-align:center;padding:10px 0"><div style="font-size:15px;font-weight:600">${esc(name)}</div><div style="font-size:72px;font-weight:200;line-height:1.1">${Math.round(c.temperature_2m)}°</div><div style="font-size:48px">${wx[0]}</div><div class="sub">${wx[1]} · Viento ${Math.round(c.wind_speed_10m)} km/h · Humedad ${c.relative_humidity_2m}%</div></div>
          <div class="card">${d.daily.time.slice(0,5).map((t,i)=>`<div class="row" style="padding:8px 0"><div class="d"><b>${new Date(t+'T12:00').toLocaleDateString('es',{weekday:'long'})}</b></div><span style="font-size:20px">${(WX[d.daily.weather_code[i]]||['🌡️'])[0]}</span><span style="width:90px;text-align:right">${Math.round(d.daily.temperature_2m_min[i])}° / <b>${Math.round(d.daily.temperature_2m_max[i])}°</b></span></div>`).join('')}</div>${searchBox()}`);
        bind();
      }catch(e){show(`<h2>Sin datos del tiempo</h2><p class="sub">No se pudo consultar el servicio (${esc(e.message)}). Inténtalo más tarde.</p>${searchBox()}`);bind()}
    }
    const searchBox=()=>`<div style="display:flex;gap:8px;margin-top:10px"><input id="cty" placeholder="Buscar ciudad" style="flex:1;${ARG}"><button class="btn" id="go">Buscar</button><button class="btn g" id="loc" title="Usar mi ubicación">&#128205;</button></div><p class="sub" style="margin-top:8px;font-size:11px">Se envía solo la ciudad o coordenadas a open-meteo.com.</p>`;
    function bind(){
      const go=async()=>{const q=$('#cty',root).value.trim();if(!q)return;try{const r=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name='+encodeURIComponent(q))).json();const g=r.results&&r.results[0];if(!g)return notify('Tiempo','No encontré esa ciudad','&#127780;');load(g.latitude,g.longitude,g.name+(g.country?', '+g.country:''))}catch(e){notify('Tiempo','Sin conexión con el servicio','&#127780;')}};
      $('#go',root).onclick=go;$('#cty',root).onkeydown=e=>{if(e.key==='Enter')go()};
      $('#loc',root).onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>load(p.coords.latitude,p.coords.longitude,'Mi ubicación'),()=>notify('Ubicación','Permiso denegado','&#128205;')):0;
    }
    const last=store.get('wxcity',null);last?load(last.lat,last.lon,last.name):(show('<h2>Tiempo</h2><p class="sub">Busca una ciudad para ver el pronóstico.</p>'+searchBox()),bind());
  }});

reg({id:'camera',name:'Cámara',icon:'&#128247;',bg:grad('#5a5a66','#1c1c22'),cat:'Multimedia',desc:'Haz fotos; la isla avisa cuando la cámara está en uso',size:'0,2 MB',w:560,h:460,
  build(w){
    const v=el('video');v.autoplay=true;v.muted=true;v.playsInline=true;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000';
    const fl=el('div','flash'),sh=el('button','shutter'),msg=el('div','pad','<p class="sub">Pidiendo permiso de cámara…</p>');
    w.body.append(v,fl,sh,msg);let st;
    navigator.mediaDevices&&navigator.mediaDevices.getUserMedia?navigator.mediaDevices.getUserMedia({video:true}).then(s=>{st=s;v.srcObject=s;msg.remove();
      island.start('cam',{compact:()=>'<span class="dot" style="background:#30d158"></span><span class="lbl">Cámara en uso</span>',expand:()=>'<div class="lbl">&#128247; Cámara en uso</div><div class="dim">Calex Cámara está usando tu cámara</div>'})}).catch(e=>{msg.innerHTML='<h2>Sin cámara</h2><p class="sub">No hay cámara disponible o no diste permiso.</p>'}):msg.innerHTML='<h2>Sin cámara</h2>';
    sh.onclick=()=>{if(!v.videoWidth)return;const c=el('canvas');c.width=640;c.height=Math.round(640*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);
      fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');fs['Imágenes']=fs['Imágenes']||{};const n='Foto '+new Date().toLocaleString('es').replace(/[\/:, ]+/g,'-')+'.jpg';
      fs['Imágenes'][n]=c.toDataURL('image/jpeg',.7);try{saveFs()}catch(e){}notify('Foto guardada',n,'&#128247;')};
    w.onclose=()=>{st&&st.getTracks().forEach(t=>t.stop());island.stop('cam')};
  }});

reg({id:'photos',name:'Fotos',icon:'&#127748;',bg:grad('#ffd86f','#fc6262'),cat:'Multimedia',desc:'Galería de tus fotos',size:'0,2 MB',w:600,h:460,
  build(w){
    const root=el('div','pad');w.body.appendChild(root);
    function draw(){const imgs=Object.entries(fs['Imágenes']||{}).filter(([k,v])=>typeof v==='string'&&v.startsWith('data:image'));
      root.innerHTML=`<h2>Fotos</h2><p class="sub">${imgs.length} foto${imgs.length===1?'':'s'} · guardadas en este dispositivo</p><div class="gal"></div>${imgs.length?'':'<p class="sub">Haz tu primera foto con la app Cámara.</p>'}`;
      imgs.forEach(([k,v])=>{const i=el('img');i.src=v;i.title=k;i.onclick=()=>{const o=el('div','',`<img src="${v}" style="max-width:100%;max-height:100%;border-radius:14px"><button class="btn" style="position:absolute;bottom:16px">Eliminar</button>`);o.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.85);display:grid;place-items:center;z-index:5';
        o.onclick=e=>{if(e.target.tagName==='BUTTON'){delete fs['Imágenes'][k];saveFs();draw()}o.remove()};w.body.appendChild(o)};$('.gal',root).appendChild(i)})}
    draw();
  }});

reg({id:'monitor',name:'Monitor del sistema',icon:'&#128200;',bg:grad('#30d158','#0a8f3c'),cat:'Sistema',desc:'Procesos, memoria y rendimiento',size:'0,1 MB',w:480,h:460,
  build(w){
    const root=el('div','pad');w.body.appendChild(root);let fps=60,last=performance.now(),n=0,raf;
    const loop=t=>{n++;if(t-last>=1000){fps=Math.round(n*1000/(t-last));n=0;last=t;draw()}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
    function draw(){
      const m=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;
      root.innerHTML=`<h2>Monitor del sistema</h2><div class="card"><h4>Rendimiento</h4>FPS <b>${fps}</b><div class="bar2"><i style="width:${Math.min(100,fps/60*100)}%"></i></div>${m!=null?`Memoria JS <b>${m} MB</b><div class="bar2"><i style="width:${Math.min(100,m/4)}%"></i></div>`:''}Núcleos <b>${navigator.hardwareConcurrency||'?'}</b> · Memoria del equipo <b>${navigator.deviceMemory?navigator.deviceMemory+' GB':'?'}</b></div>
       <div class="card"><h4>Procesos (${wins.size})</h4>${[...wins.values()].map(x=>`<div class="row" style="padding:8px 0"><div class="d"><b>${esc(APPS[x.app].name)}</b><span>${x.min?'Minimizada':'En ejecución'}</span></div><button class="btn g" data-p="${[...wins.keys()].indexOf(x.el)}">Cerrar</button></div>`).join('')||'<p class="sub">Sin procesos</p>'}</div>`;
      $$('[data-p]',root).forEach(b=>b.onclick=()=>closeWin([...wins.values()][+b.dataset.p]));
    }
    draw();w.onclose=()=>cancelAnimationFrame(raf);
  }});

let swT=0,swS=0,swRun=false;
reg({id:'stopwatch',name:'Cronómetro',icon:'&#9202;&#65039;',bg:grad('#ff9f0a','#ff6a00'),cat:'Productividad',desc:'Cronómetro con vueltas; vive en la isla',size:'0,1 MB',w:340,h:360,
  build(w){
    const root=el('div','pad',`<div id="d" style="font-size:54px;font-weight:200;text-align:center;margin:16px 0;font-variant-numeric:tabular-nums">00:00.0</div><div style="display:flex;gap:10px;justify-content:center"><button class="btn" id="s">Iniciar</button><button class="btn g" id="l">Vuelta</button><button class="btn g" id="r">Reiniciar</button></div><div id="laps" style="margin-top:14px"></div>`);w.body.appendChild(root);
    const f=ms=>{const t=Math.floor(ms/100);return String(Math.floor(t/600)).padStart(2,'0')+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10};
    const cur=()=>swT+(swRun?performance.now()-swS:0);const upd=()=>{const d=$('#d',root);if(d)d.textContent=f(cur())};
    const iv=setInterval(upd,100);w.onclose=()=>clearInterval(iv);
    const sync=()=>{$('#s',root).textContent=swRun?'Pausar':'Iniciar';
      if(swRun)island.start('sw',{compact:()=>`<span>&#9202;&#65039;</span><span class="lbl" style="font-variant-numeric:tabular-nums">${f(cur())}</span>`,expand:()=>`<div class="lbl" style="font-size:32px;font-variant-numeric:tabular-nums">${f(cur())}</div>`});else island.stop('sw')};
    setInterval(()=>swRun&&island.update(),500);
    $('#s',root).onclick=()=>{if(swRun){swT+=performance.now()-swS;swRun=false}else{swS=performance.now();swRun=true}sync()};
    $('#r',root).onclick=()=>{swT=0;swRun=false;$('#laps',root).innerHTML='';sync();upd()};
    $('#l',root).onclick=()=>{$('#laps',root).prepend(el('div','hist',`Vuelta ${$('#laps',root).children.length+1} <span>${f(cur())}</span>`))};
    sync();
  }});

/* PIN de bloqueo en Ajustes (cortesía; no es seguridad real) */
const _set=APPS.settings.build;
APPS.settings.build=function(w){_set(w);const root=$('.set',w.body);
  const l=el('label','',`Código de bloqueo (4 dígitos) <span><input type="text" id="pin" maxlength="4" inputmode="numeric" placeholder="Sin código" value="${esc(S.pin||'')}" style="width:110px"></span>`);
  root.insertBefore(l,root.querySelector('label:last-of-type'));
  $('#pin',l).onchange=e=>{const v=e.target.value.trim();if(v&&!/^\d{4}$/.test(v)){e.target.value=S.pin||'';return notify('Código','Usa exactamente 4 dígitos','&#128274;')}S.pin=v||'';store.set('settings',S);notify('Código de bloqueo',v?'Activado':'Desactivado','&#128274;')};};

/* apps preinstaladas la primera vez */
if(!store.get('v2',false)){['calendar','weather','notes','calc','terminal','music','photos','camera','monitor','stopwatch','timer','paint'].forEach(i=>installed.add(i));
  pinned=['calex','store','files','browser','notes','calendar','weather','music','settings'];store.set('v2',true);saveApps()}
window.__calex={doLock,openSpot,closePanels,openMC,closeMC};
buildDock();
})();
