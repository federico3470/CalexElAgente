'use strict';
/* Calex OS · motor de rendimiento y adaptación de Hz.
   El navegador no puede cambiar los Hz físicos de la pantalla (los gestiona el sistema), pero Calex OS los MIDE y adapta
   su propio renderizado: efectos, animaciones de fondo y trabajo en segundo plano según los Hz, la batería, el uso y la fluidez real. */
(()=>{
const SNAP=[30,48,60,72,90,100,120,144,165,240];
const snap=h=>SNAP.reduce((a,b)=>Math.abs(b-h)<Math.abs(a-h)?b:a);
const MODES={auto:'Adaptativo (recomendado)',max:'Máxima fluidez',eq:'Equilibrado (60 Hz)',save:'Ahorro de energía'};
if(!MODES[S.perf])S.perf='auto';
if(S.hud==null)S.hud=false;
const P=window.PERF={hz:60,fps:60,frameMs:16.7,low1:60,long:0,idle:false,mode:S.perf,reason:'',batt:null,measured:false,listeners:[]};

/* --- medir los Hz reales de la pantalla --- */
function measureHz(){
  return new Promise(res=>{
    const d=[];let last=0,n=0;
    (function f(t){if(last)d.push(t-last);last=t;if(++n<46)requestAnimationFrame(f);else{
      d.sort((a,b)=>a-b);const m=d.slice(2,-2);const med=m[Math.floor(m.length/2)]||16.7;res(snap(1000/med))}})(performance.now());
    requestAnimationFrame(function f(t){});
  });
}
async function refreshHz(){if(document.hidden)return;const h=await measureHz();P.hz=h;P.measured=true;emit()}
function emit(){P.listeners.forEach(f=>{try{f(P)}catch(e){}})}

/* --- aplicar el modo --- */
const css=el('style');css.id='perf-css';css.textContent=`
body.p-save #wall i,body.p-idle #wall i{animation-play-state:paused!important}
body.p-save .glass{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:var(--win-solid)!important}
body.p-save *{transition-duration:.12s!important}
body.p-eq #wall i{animation-play-state:paused!important}
#hud{position:fixed;left:8px;top:34px;z-index:5000;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.72);color:#fff;font:600 11px/1.35 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;display:none;white-space:pre}
#hud.on{display:block}
`;document.head.appendChild(css);
const hud=el('div');hud.id='hud';document.body.appendChild(hud);
function apply(){
  const b=document.body;P.mode=S.perf;
  let save=S.perf==='save',eq=S.perf==='eq';
  if(S.perf==='auto'){
    const lowBatt=P.batt&&!P.batt.charging&&P.batt.level<.2;
    const saveData=navigator.connection&&navigator.connection.saveData;
    if(lowBatt||saveData){save=true;P.reason=lowBatt?'batería baja':'ahorro de datos'}
    else if(P.hz<=48){eq=true;P.reason='pantalla de '+P.hz+' Hz'}
    else P.reason=P.degraded?'fluidez baja: efectos reducidos':'';
    if(P.degraded)eq=true;
  }else P.reason='';
  b.classList.toggle('p-save',save);b.classList.toggle('p-eq',eq&&!save);
  b.classList.toggle('p-idle',P.idle&&S.perf!=='max');
  emit();
}
P.apply=apply;
P.setMode=m=>{S.perf=m;P.degraded=false;store.set('settings',S);apply()};
P.setHud=v=>{S.hud=v;store.set('settings',S);hud.classList.toggle('on',v)};
hud.classList.toggle('on',!!S.hud);

/* --- inactividad: pausa animaciones decorativas si nadie interactúa --- */
let idleT=0;
const wake=()=>{if(P.idle){P.idle=false;apply()}clearTimeout(idleT);idleT=setTimeout(()=>{if(!P.dragging){P.idle=true;apply()}},6000)};
['pointerdown','pointermove','keydown','touchstart','wheel'].forEach(e=>addEventListener(e,wake,{passive:true}));
wake();

/* --- batería --- */
if(navigator.getBattery)navigator.getBattery().then(b=>{P.batt=b;['levelchange','chargingchange'].forEach(e=>b.addEventListener(e,apply));apply()});

/* --- FPS real, peor 1 % y tareas largas (la base del modo adaptativo) --- */
let frames=0,t0=performance.now(),ft=[],last=0;
function loop(t){
  if(last){const d=t-last;if(d<500)ft.push(d)}last=t;frames++;
  if(t-t0>=1000){
    P.fps=Math.round(frames*1000/(t-t0));frames=0;t0=t;
    if(ft.length){const s=[...ft].sort((a,b)=>a-b);P.frameMs=+(s.reduce((a,b)=>a+b,0)/s.length).toFixed(1);P.low1=Math.round(1000/(s[Math.floor(s.length*.99)]||16.7))}
    ft=[];
    if(hud.classList.contains('on'))hud.textContent=`${P.hz} Hz · ${P.fps} fps\n${P.frameMs} ms/frame · 1% low ${P.low1}\ntareas largas: ${P.long}\nmodo: ${MODES[P.mode].split(' ')[0]}${P.reason?' ('+P.reason+')':''}`;
    // adaptativo: si la fluidez cae por debajo del 60 % de los Hz durante 4 s con ventanas abiertas, se reducen efectos
    if(S.perf==='auto'&&!navigator.webdriver&&!document.hidden&&!P.idle&&wins.size){
      P._low=(P.fps<P.hz*.6)?(P._low||0)+1:Math.max(0,(P._low||0)-1);
      if(P._low>=4&&!P.degraded){P.degraded=true;apply();notify('Rendimiento','Efectos reducidos para mantener la fluidez','⚡')}
      if(P.degraded&&P._low===0&&P.fps>=P.hz*.9){P._ok=(P._ok||0)+1;if(P._ok>20){P.degraded=false;P._ok=0;apply()}}
    }
    emit();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
try{new PerformanceObserver(l=>{P.long+=l.getEntries().length}).observe({entryTypes:['longtask']})}catch(e){}

/* --- prueba de fluidez de 3 s --- */
P.test=()=>new Promise(res=>{
  const box=el('div');box.style.cssText='position:fixed;left:0;top:50%;width:90px;height:90px;border-radius:22%;background:linear-gradient(145deg,#7a5cff,#ff4fa3);z-index:5100;will-change:transform;box-shadow:0 10px 40px rgba(122,92,255,.6)';
  document.body.appendChild(box);const t0=performance.now(),d=[];let last=t0;
  (function f(t){d.push(t-last);last=t;const k=(t-t0)/3000;box.style.transform=`translate3d(${(Math.sin(k*Math.PI*6)*.5+.5)*(innerWidth-90)}px,${Math.cos(k*Math.PI*4)*60}px,0) rotate(${k*720}deg)`;
    if(k<1)requestAnimationFrame(f);else{box.remove();d.shift();const s=[...d].sort((a,b)=>a-b);const avg=d.reduce((a,b)=>a+b,0)/d.length;
      res({fps:Math.round(1000/avg),low1:Math.round(1000/s[Math.floor(s.length*.99)]),dropped:d.filter(x=>x>1.5*(1000/P.hz)).length,frames:d.length,hz:P.hz})}})(performance.now());
});

document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(refreshHz,500)});
addEventListener('resize',()=>setTimeout(refreshHz,800));
refreshHz().then(apply);setInterval(()=>{if(!P.idle)refreshHz()},60000);
addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&e.key.toLowerCase()==='h'){e.preventDefault();P.setHud(!S.hud)}});
apply();
})();
