'use strict';
/* Calex OS · widgets en cuadrícula con 5 estilos (iOS, One UI, Material You/Pixel, Nothing, HyperOS), modo de edición y galería.
   Esquinas redondeadas ajustables en todo el sistema. */
(()=>{
const STYLES={ios:'iOS',oneui:'One UI',my:'Material You (Pixel)',nothing:'Nothing',hyper:'HyperOS'};
const ROUND={normal:{r:18,w:22,p:26,i:'22.5%'},alto:{r:24,w:28,p:32,i:'26%'},max:{r:32,w:38,p:44,i:'32%'}};
if(!STYLES[S.wstyle])S.wstyle='ios';
if(!ROUND[S.round])S.round='alto';
const isMob=()=>innerWidth<=640;

/* ---------- tipos de widget: tamaños permitidos (columnas x filas) ---------- */
const TYPES={
  clock:{name:'Reloj',sizes:[[2,2],[4,2],[4,1]]},
  weather:{name:'Tiempo',sizes:[[2,2],[4,2],[2,1]]},
  calendar:{name:'Calendario',sizes:[[2,2],[4,2]]},
  music:{name:'Música',sizes:[[4,2],[2,2],[4,1]]},
  calex:{name:'Calex AI',sizes:[[4,1],[2,2],[4,2]]},
  system:{name:'Sistema',sizes:[[2,1],[2,2],[4,1]]},
  notes:{name:'Notas',sizes:[[2,2],[2,1],[4,2]]},
  battery:{name:'Batería',sizes:[[2,1],[2,2]]}
};
const DEF_PC=[{t:'clock',w:2,h:2,c:0,r:0},{t:'weather',w:2,h:1,c:0,r:2},{t:'calendar',w:2,h:2,c:0,r:3},{t:'calex',w:2,h:2,c:0,r:5}];
const DEF_MOB=[{t:'clock',w:4,h:2,c:0,r:0},{t:'weather',w:2,h:2,c:0,r:2},{t:'calendar',w:2,h:2,c:2,r:2},{t:'calex',w:4,h:1,c:0,r:4}];
let W=store.get('wlist',null)||(isMob()?DEF_MOB:DEF_PC);
const saveW=()=>store.set('wlist',W);

/* ---------- estilos ---------- */
const css=el('style');css.id='wcss';document.head.appendChild(css);
function hue(hex){const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 220;let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return Math.round((h*60+360)%360)}
function buildCSS(){
  const R=ROUND[S.round],h=hue(S.accent||'#0a84ff'),dark=S.theme!=='light';
  return `
:root{--rr:${R.r}px;--rw:${R.w}px;--rp:${R.p}px;--ric:${R.i}}
/* esquinas más redondeadas en todo el sistema */
.win{border-radius:var(--rw)!important}.panel{border-radius:var(--rp)!important}
#dock{border-radius:calc(var(--rr) + 8px)!important}body.lay-bar #dock{border-radius:calc(var(--rr) + 6px)!important}
.card,.opt,.toast{border-radius:var(--rr)!important}.btn{border-radius:999px!important}
#start{border-radius:var(--rp)!important}.tb{border-radius:var(--rw) var(--rw) 0 0}
.di .ic,#lp .it .ic,.row .ic,#mc .c .ic,#spot .r .ic,.pic,#start .a .ic,#home .hi .ic{border-radius:var(--ric)!important}
#spot .box,#ctx,.popm{border-radius:var(--rr)!important}
/* contenedor de widgets */
#wgrid{position:absolute;left:14px;top:14px;z-index:1;pointer-events:none}
#wgrid .wd{position:absolute;pointer-events:auto;overflow:hidden;transition:transform .35s var(--spring),box-shadow .25s,opacity .25s,left .3s var(--smooth),top .3s var(--smooth);cursor:default;color:var(--wfg)}
#wgrid .wd *{user-select:none}
#wgrid.edit .wd{outline:2px dashed rgba(255,255,255,.7);outline-offset:-2px;cursor:grab;animation:wig .5s ease-in-out infinite alternate}
@keyframes wig{from{transform:rotate(-.35deg)}to{transform:rotate(.35deg)}}
#wgrid .wd.drag{animation:none;z-index:50;box-shadow:0 22px 50px rgba(0,0,0,.5);transition:none;cursor:grabbing}
#wgrid .wd .ed{display:none;position:absolute;top:6px;right:6px;gap:4px;z-index:3}
#wgrid.edit .wd .ed{display:flex}
#wgrid .ed button{width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.62);color:#fff;font-size:13px;display:grid;place-items:center}
#wbar{visibility:hidden;pointer-events:none;position:fixed;left:50%;bottom:90px;transform:translate(-50%,160%);z-index:965;display:flex;gap:8px;padding:10px 14px;border-radius:999px;align-items:center;transition:transform .5s var(--spring);max-width:96vw;overflow-x:auto}
#wbar.on{transform:translate(-50%,0);visibility:visible;pointer-events:auto}#wbar button{white-space:nowrap}
.wd small{font-size:11px;opacity:.75;font-weight:600}.wd b{font-weight:700}
.wd .big{line-height:1;letter-spacing:-.02em}
.wd .row2{display:flex;align-items:center;gap:8px}
.wd .fill{flex:1}
.wd button.wb{height:34px;min-width:34px;border-radius:999px;display:inline-grid;place-items:center;font-size:14px;background:var(--wchip);color:var(--wfg)}
.wd input.wi::placeholder{color:inherit;opacity:.6}
.wd input.wi{width:100%;height:100%;font-size:13px;background:transparent;border:0;outline:0;color:inherit;font:inherit;user-select:text}
.wd .evl{font-size:12px;padding:2px 0;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wd .cg{display:grid;grid-template-columns:repeat(7,1fr);gap:1px;text-align:center;font-size:10px}.wd .cg span{padding:2px 0;border-radius:50%;aspect-ratio:1;display:grid;place-items:center}
.wd .cg span.t{background:var(--wacc);color:var(--wacct)}.wd .cg b{opacity:.55;font-size:9px;font-weight:700}
.wd .bar{height:6px;border-radius:3px;background:var(--wchip);overflow:hidden}.wd .bar i{display:block;height:100%;background:var(--wacc);border-radius:3px}
/* ---- iOS ---- */
#wgrid.ios{--wfg:#fff;--wchip:rgba(255,255,255,.2);--wacc:#ff9f0a;--wacct:#fff;font-family:-apple-system,"SF Pro Display",Inter,system-ui,sans-serif}
#wgrid.ios .wd{border-radius:calc(var(--rr) + 8px);background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.24);-webkit-backdrop-filter:blur(var(--blur)) saturate(1.8);backdrop-filter:blur(var(--blur)) saturate(1.8);box-shadow:0 10px 30px rgba(0,0,0,.18);padding:14px}
/* ---- One UI ---- */
#wgrid.oneui{--wfg:${dark?'#f4f6fa':'#14161a'};--wchip:${dark?'rgba(255,255,255,.12)':'rgba(0,0,0,.07)'};--wacc:${S.accent};--wacct:#fff;font-family:"SamsungOne","Samsung Sans",Roboto,Inter,system-ui,sans-serif}
#wgrid.oneui .wd{border-radius:calc(var(--rr) + 14px);background:${dark?'rgba(32,34,40,.92)':'rgba(246,247,250,.94)'};box-shadow:0 6px 22px rgba(0,0,0,.18);padding:16px}
#wgrid.oneui .wd.wbare{background:transparent;box-shadow:none;padding:6px}
#wgrid.oneui .wd.wbare{color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.45)}
/* ---- Material You (Pixel) ---- */
#wgrid.my{--wfg:${dark?`hsl(${h} 30% 92%)`:`hsl(${h} 40% 14%)`};--wchip:${dark?`hsl(${h} 25% 30%)`:`hsl(${h} 55% 84%)`};--wacc:${dark?`hsl(${h} 75% 78%)`:`hsl(${h} 70% 38%)`};--wacct:${dark?`hsl(${h} 50% 14%)`:'#fff'};font-family:"Google Sans","Product Sans",Roboto,Inter,system-ui,sans-serif}
#wgrid.my .wd{border-radius:calc(var(--rr) + 12px);background:${dark?`hsl(${h} 22% 20%)`:`hsl(${h} 60% 92%)`};padding:16px;box-shadow:0 2px 10px rgba(0,0,0,.18)}
#wgrid.my .wd.wpri{background:${dark?`hsl(${h} 40% 30%)`:`hsl(${h} 70% 82%)`}}
#wgrid.my .wd.wsec{background:${dark?`hsl(${(h+40)%360} 30% 26%)`:`hsl(${(h+40)%360} 55% 88%)`}}
/* ---- Nothing ---- */
#wgrid.nothing{--wfg:#fff;--wchip:#1d1d1d;--wacc:#ff2d2d;--wacct:#fff;font-family:"NDot","Share Tech Mono",ui-monospace,Menlo,Consolas,monospace;letter-spacing:.02em}
#wgrid.nothing .wd{border-radius:calc(var(--rr) + 4px);background:#0a0a0a;border:1px solid #2b2b2b;padding:14px;box-shadow:none;text-transform:uppercase}
#wgrid.nothing .wd small{letter-spacing:.14em;opacity:.6}
#wgrid.nothing .wd.wred{background:#d71921;border-color:#d71921}
/* ---- HyperOS ---- */
#wgrid.hyper{--wfg:#fff;--wchip:rgba(255,255,255,.22);--wacc:#ff6a00;--wacct:#fff;font-family:"MiSans","Mi Sans",Inter,system-ui,sans-serif}
#wgrid.hyper .wd{border-radius:calc(var(--rr) + 18px);background:linear-gradient(150deg,rgba(255,255,255,.26),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(calc(var(--blur) + 8px)) saturate(1.9);backdrop-filter:blur(calc(var(--blur) + 8px)) saturate(1.9);box-shadow:0 14px 40px rgba(0,0,0,.22);padding:18px}
body.noblur #wgrid.ios .wd,body.noblur #wgrid.hyper .wd{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(40,42,52,.92)}
body.p-save #wgrid .wd{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
/* los widgets viejos se retiran */
#widgets{display:none!important}
@media (max-width:640px){#wgrid{left:12px;top:12px}}
`}

/* ---------- cuadrícula ---------- */
const grid=el('div');grid.id='wgrid';$('#desk').appendChild(grid);
const metrics=()=>{const g=12;if(isMob()){const u=(innerWidth-24-3*g)/4;return{u,g,cols:4}}const u=Math.min(92,Math.max(76,(innerHeight-180)/6.3));return{u,g,cols:Math.max(2,Math.floor((innerWidth-28)/(u+g)))}};
const px=(n,m)=>n*(m.u+m.g);
const sz=(n,m)=>n*m.u+(n-1)*m.g;
function free(list,w,ign){return !list.some(o=>o!==ign&&o.c<w.c+w.w&&o.c+o.w>w.c&&o.r<w.r+w.h&&o.r+o.h>w.r)}
function autoplace(w,list,m){for(let r=0;r<40;r++)for(let c=0;c<=m.cols-w.w;c++){const t={...w,c,r};if(free(list,t,w)){w.c=c;w.r=r;return}}w.c=0;w.r=40}

/* ---------- datos ---------- */
const hm=()=>new Date().toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const evs=()=>{const e=store.get('events',{});return e[dkey(new Date())]||[]};
let WX=store.get('wx',null);
async function loadWx(){
  const c=store.get('wxcity',null);if(!c)return;
  if(WX&&Date.now()-WX.at<15*60e3)return;
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);const d=await r.json();if(d.error)return;
    WX={at:Date.now(),t:Math.round(d.current.temperature_2m),code:d.current.weather_code,max:Math.round(d.daily.temperature_2m_max[0]),min:Math.round(d.daily.temperature_2m_min[0]),city:c.name};store.set('wx',WX);draw()}catch(e){}
}
const WI=code=>code===0?'☀️':code<=2?'⛅':code===3?'☁️':code<=48?'🌫️':code<=57?'🌦️':code<=67?'🌧️':code<=77?'🌨️':code<=82?'🌦️':'⛈️';
const WN=code=>code===0?'Despejado':code<=2?'Parcialmente nublado':code===3?'Nublado':code<=48?'Niebla':code<=67?'Lluvia':code<=77?'Nieve':code<=82?'Chubascos':'Tormenta';

/* ---------- reloj Nothing (matriz de puntos) ---------- */
const DOT={'0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'01110 10001 00001 00010 00100 01000 11111','3':'11110 00001 00001 01110 00001 00001 11110','4':'00010 00110 01010 10010 11111 00010 00010','5':'11111 10000 11110 00001 00001 10001 01110','6':'00110 01000 10000 11110 10001 10001 01110','7':'11111 00001 00010 00100 01000 01000 01000','8':'01110 10001 10001 01110 10001 10001 01110','9':'01110 10001 10001 01111 00001 00010 01100',':':'0 0 1 0 1 0 0'};
function dotText(str,dot,color,gap){
  const g=gap||dot*.35,cols=[];let w=0;
  for(const ch of str){const rows=(DOT[ch]||'00000 00000 00000 00000 00000 00000 00000').split(' ');const cw=ch===':'?1:5;cols.push({rows,cw,x:w});w+=cw+1}
  const W=Math.ceil(w*(dot+g)),H=Math.ceil(7*(dot+g));const c=el('canvas');c.width=W*2;c.height=H*2;c.style.cssText=`width:${W}px;height:${H}px;background:transparent`;
  const x=c.getContext('2d');x.scale(2,2);x.fillStyle=color;
  cols.forEach(o=>o.rows.forEach((row,ry)=>{if(o.cw===1){if(row==='1'){x.beginPath();x.arc(o.x*(dot+g)+dot/2,ry*(dot+g)+dot/2,dot/2,0,7);x.fill()}return}[...row].forEach((v,rx)=>{if(v==='1'){x.beginPath();x.arc((o.x+rx)*(dot+g)+dot/2,ry*(dot+g)+dot/2,dot/2,0,7);x.fill()}})}));
  return c;
}

/* ---------- render de cada widget según estilo ---------- */
const ST=()=>S.wstyle;
const R={
  clock(w,m){
    const d=new Date(),big=w.w*w.h>=4,s=ST(),t=hm(),dt=d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'});
    if(s==='nothing'){const box=el('div');box.style.cssText='display:flex;flex-direction:column;justify-content:space-between;height:100%';const dot=Math.max(3,Math.min(12,Math.floor(((sz(w.w,m)-30)/(t.length>4?26:22))/1.35*10)/10));box.append(dotText(t,dot,'#fff'));const sm=el('small');sm.textContent=dt;box.append(sm);return{cls:'',node:box}}
    if(s==='oneui'){return{cls:'wbare',html:`<div class="big" style="font-size:${big?54:46}px;font-weight:300;font-family:inherit">${t}</div><div style="font-size:14px;margin-top:6px;font-weight:500;text-transform:capitalize">${dt}</div>`}}
    if(s==='my'){return{cls:'wpri',html:`<small style="font-size:12px;text-transform:capitalize">${dt}</small><div class="big" style="font-size:${big?58:48}px;font-weight:500;margin-top:6px;color:var(--wacc)">${t}</div>`}}
    if(s==='hyper'){return{cls:'',html:`<div class="big" style="font-size:${big?64:52}px;font-weight:200;letter-spacing:-.04em">${t}</div><div style="margin-top:6px;font-size:13px;opacity:.85;text-transform:capitalize">${dt}</div>`}}
    // iOS
    return{cls:'',html:`<small style="text-transform:capitalize">${dt}</small><div class="big" style="font-size:${big?54:42}px;font-weight:700;margin-top:4px">${t}</div>`}
  },
  weather(w){
    const s=ST(),x=WX;
    if(!x)return{cls:s==='my'?'wsec':'',html:`<div class="row2"><span style="font-size:30px">⛅</span><div><b>Tiempo</b><br><small>Toca para elegir ciudad</small></div></div>`,go:'weather'};
    const t=`<div class="big" style="font-size:${w.h>=2?48:34}px;font-weight:${s==='hyper'?200:s==='my'?500:700}">${x.t}°</div>`;
    if(s==='nothing')return{cls:'',html:`<small>${x.city}</small><div style="display:flex;align-items:baseline;gap:8px">${t}</div><small>${WN(x.code)} · ${x.min}°/${x.max}°</small>`,go:'weather'};
    return{cls:s==='my'?'wsec':'',html:`<div class="row2"><div class="fill"><small>${x.city}</small>${t}</div><span style="font-size:${w.h>=2?44:30}px">${WI(x.code)}</span></div><small>${WN(x.code)} · Mín ${x.min}° Máx ${x.max}°</small>`,go:'weather'};
  },
  calendar(w){
    const d=new Date(),s=ST(),e=evs(),big=w.w*w.h>=4;
    const head=`<small style="text-transform:uppercase;letter-spacing:.06em;color:${s==='nothing'?'#ff2d2d':'var(--wacc)'};opacity:1">${d.toLocaleDateString('es',{weekday:'long'})}</small>`;
    let body=`<div class="big" style="font-size:${big?40:44}px;font-weight:${s==='hyper'?200:600}">${d.getDate()}</div>`;
    const list=e.slice(0,big?3:2).map(t=>`<div class="evl">• ${esc(t)}</div>`).join('')||`<div class="evl" style="opacity:.6">Sin eventos hoy</div>`;
    if(big&&w.w>=4){const y=d.getFullYear(),mo=d.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,n=new Date(y,mo+1,0).getDate();let g='';['L','M','X','J','V','S','D'].forEach(x=>g+=`<b>${x}</b>`);for(let i=0;i<first;i++)g+='<span></span>';for(let i=1;i<=n;i++)g+=`<span class="${i===d.getDate()?'t':''}">${i}</span>`;
      return{cls:s==='my'?'wsec':'',html:`<div style="display:flex;gap:16px;height:100%"><div style="width:42%">${head}${body}${list}</div><div class="cg fill" style="align-content:start">${g}</div></div>`,go:'calendar'}}
    return{cls:s==='my'?'wsec':'',html:head+body+list,go:'calendar'};
  },
  music(w){
    const T=(typeof TRACKS!=='undefined')?TRACKS:[['Pista','']],m=(typeof mus!=='undefined')?mus:{i:0,playing:false},s=ST(),tr=T[m.i]||T[0];
    return{cls:s==='my'?'wpri':s==='nothing'?'':'',html:`<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><div><small>${m.playing?'Reproduciendo':'Música'}</small><div style="font-size:${w.h>=2?20:16}px;font-weight:700;margin-top:2px">${esc(tr[0])}</div><small>${esc(tr[1]||'')}</small></div><div class="row2" style="justify-content:center;gap:10px"><button class="wb" data-a="p">⏮</button><button class="wb" data-a="pl" style="width:46px;height:46px;font-size:18px;background:var(--wacc);color:var(--wacct)">${m.playing?'❚❚':'▶'}</button><button class="wb" data-a="n">⏭</button></div></div>`,act:{p:()=>musicSkip(-1),pl:()=>musicToggle(),n:()=>musicSkip(1)}};
  },
  calex(w){
    const s=ST(),tall=w.h>=2;
    return{cls:s==='my'?'wpri':s==='nothing'?'wred':'',html:`<div style="display:flex;flex-direction:${tall?'column':'row'};align-items:${tall?'stretch':'center'};gap:10px;height:100%"><div class="row2"><span style="width:34px;height:34px;border-radius:50%;background:linear-gradient(145deg,#8a6bff,#ff4fa3);display:grid;place-items:center;font-size:16px;color:#fff;flex:none">✨</span>${tall?'<div><b>Calex AI</b><br><small>Tu asistente</small></div>':''}</div><div class="fill" style="${tall?'flex:none;':''}height:40px;display:flex;align-items:center;background:var(--wchip);border-radius:999px;padding:0 14px"><input class="wi" data-q placeholder="Pregúntale a Calex…" autocomplete="off"></div></div>`,q:true};
  },
  system(w){
    const P=window.PERF||{hz:60,fps:60},mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;
    return{cls:'',html:`<small>Pantalla</small><div class="big" style="font-size:26px;font-weight:700;margin-top:2px">${P.hz} Hz</div><small>${P.fps} fps${mem!=null?' · '+mem+' MB':''}</small>`,go:'monitor'};
  },
  notes(w){
    const n=(store.get('note','')||'').trim().split('\n').filter(Boolean).slice(0,w.h>=2?5:2);
    return{cls:ST()==='my'?'wsec':'',html:`<div class="row2"><b>Notas</b></div>${n.length?n.map(x=>`<div class="evl" style="margin-top:4px">${esc(x)}</div>`).join(''):'<div class="evl" style="opacity:.6;margin-top:6px">Toca para escribir una nota</div>'}`,go:'notes'};
  },
  battery(w){
    const b=window.PERF&&PERF.batt,p=b?Math.round(b.level*100):100;
    return{cls:'',html:`<div class="row2"><div class="fill"><small>${b&&b.charging?'Cargando':'Batería'}</small><div class="big" style="font-size:28px;font-weight:700;margin-top:2px">${p}%</div></div><span style="font-size:24px">${b&&b.charging?'⚡':'🔋'}</span></div><div class="bar" style="margin-top:10px"><i style="width:${p}%"></i></div>`};
  }
};

/* ---------- dibujar ---------- */
let editing=false,drag=null;
function draw(){
  css.textContent=buildCSS();
  grid.className=ST()+(editing?' edit':'');
  const m=metrics();const areaH=innerHeight-30-(isMob()?112:90)-24;
  grid.innerHTML='';
  W.forEach((w,idx)=>{
    if(w.c+w.w>m.cols){w.c=Math.max(0,m.cols-w.w)}
    const r=R[w.t](w,m);if(!r)return;
    const top=px(w.r,m);if(!editing&&top+sz(w.h,m)>areaH&&!isMob())return;   // lo que no cabe se oculta
    const d=el('div','wd '+(r.cls||''));d.dataset.i=idx;
    d.style.cssText=`left:${px(w.c,m)}px;top:${top}px;width:${sz(w.w,m)}px;height:${sz(w.h,m)}px`;
    if(r.node){d.appendChild(r.node)}else d.innerHTML=r.html;
    d.insertAdjacentHTML('beforeend',`<div class="ed"><button data-e="size" title="Cambiar tamaño">⤡</button><button data-e="del" title="Quitar">✕</button></div>`);
    d.addEventListener('click',ev=>{
      if(editing){const b=ev.target.closest('[data-e]');if(!b)return;if(b.dataset.e==='del'){W.splice(idx,1);saveW();draw()}else{const T=TYPES[w.t].sizes;const k=(T.findIndex(s=>s[0]===w.w&&s[1]===w.h)+1)%T.length;w.w=T[k][0];w.h=T[k][1];if(w.c+w.w>m.cols)w.c=m.cols-w.w;if(!free(W,w,w)){autoplace(w,W,m)}saveW();draw()}return}
      const a=ev.target.closest('[data-a]');if(a&&r.act){r.act[a.dataset.a]();setTimeout(draw,60);return}
      if(ev.target.closest('input'))return;if(r.go)openApp(r.go);
    });
    if(r.q){const inp=$('input',d);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.value.trim()){const q=inp.value.trim();inp.value='';openApp('calex',q)}e.stopPropagation()});['pointerdown','mousedown','click'].forEach(ev=>inp.addEventListener(ev,e=>e.stopPropagation()))}
    // arrastrar en modo edición
    d.addEventListener('pointerdown',e=>{
      if(!editing||e.target.closest('[data-e]'))return;e.preventDefault();d.setPointerCapture(e.pointerId);d.classList.add('drag');
      const sx=e.clientX,sy=e.clientY,ox=px(w.c,m),oy=px(w.r,m);
      const mv=q=>{d.style.left=(ox+q.clientX-sx)+'px';d.style.top=(oy+q.clientY-sy)+'px'};
      const up=q=>{d.removeEventListener('pointermove',mv);d.removeEventListener('pointerup',up);
        const nc=Math.max(0,Math.min(m.cols-w.w,Math.round((ox+q.clientX-sx)/(m.u+m.g)))),nr=Math.max(0,Math.round((oy+q.clientY-sy)/(m.u+m.g)));
        const t={...w,c:nc,r:nr};if(free(W,t,w)){w.c=nc;w.r=nr}else{notify('Widgets','Ese lugar está ocupado','\u{1F9E9}')}saveW();draw()};
      d.addEventListener('pointermove',mv);d.addEventListener('pointerup',up)});
    // mantener pulsado = editar (móvil)
    let lp;d.addEventListener('pointerdown',e=>{if(!editing&&e.pointerType==='touch')lp=setTimeout(()=>setEdit(true),650)});['pointerup','pointermove','pointercancel'].forEach(ev=>d.addEventListener(ev,()=>clearTimeout(lp)));
    grid.appendChild(d);
  });
  layoutHome(m);
}
// el listado de iconos del escritorio se desplaza para no pisar los widgets
function layoutHome(m){
  const h=$('#home');if(!h)return;
  const rows=W.reduce((a,w)=>Math.max(a,w.r+w.h),0);
  if(isMob()){h.style.top=(rows?px(rows,m)+18:14)+'px'}
  else{const cols=W.reduce((a,w)=>Math.max(a,w.c+w.w),0);h.style.left=(cols?px(cols,m)+34:20)+'px';h.style.top='18px'}
}

/* ---------- edición y galería ---------- */
const bar=el('div','glass');bar.id='wbar';document.body.appendChild(bar);
function setEdit(v){editing=v;bar.classList.toggle('on',v);
  bar.innerHTML=v?`<b style="padding:0 6px">Widgets</b>${Object.keys(TYPES).map(t=>`<button class="btn g" data-add="${t}">+ ${TYPES[t].name}</button>`).join('')}<button class="btn" id="wdone">Hecho</button>`:'';
  if(v){$$('[data-add]',bar).forEach(b=>b.onclick=()=>{const t=b.dataset.add,sz0=TYPES[t].sizes[0],m=metrics(),w={t,w:sz0[0],h:sz0[1],c:0,r:0};autoplace(w,W,m);W.push(w);saveW();draw()});$('#wdone',bar).onclick=()=>setEdit(false)}
  draw()}
window.__widgets={edit:setEdit,redraw:draw,styles:STYLES,rounds:ROUND,reset:()=>{W=isMob()?DEF_MOB.map(x=>({...x})):DEF_PC.map(x=>({...x}));saveW();draw()},
  setStyle:k=>{S.wstyle=k;store.set('settings',S);draw()},setRound:k=>{S.round=k;store.set('settings',S);draw()}};
// menú contextual del escritorio: añadir "Editar widgets"
$('#desk').addEventListener('contextmenu',e=>{if(e.target.closest('.win'))return;setTimeout(()=>{const c=$('#ctx');if(c&&c.classList.contains('on')&&!c.querySelector('[data-w]')){const b=el('button','','Editar widgets…');b.dataset.w=1;b.onclick=()=>{c.classList.remove('on');setEdit(true)};c.insertBefore(b,c.firstChild)}},30)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&editing)setEdit(false)});

/* ---------- ciclo ---------- */
setInterval(()=>{if(document.hidden||editing)return;if(!document.body.classList.contains('p-idle')||true)draw()},30000);
setInterval(()=>{if(!document.hidden&&!editing){const c=$('.wd .big');if(c)draw()}},60000);
if(window.PERF)PERF.listeners.push(()=>{});
addEventListener('resize',()=>{clearTimeout(window.__wrz);window.__wrz=setTimeout(draw,250)});
const _apply=applySettings;applySettings=function(){_apply();setTimeout(draw,20)};
draw();loadWx();setInterval(loadWx,15*60e3);
})();
