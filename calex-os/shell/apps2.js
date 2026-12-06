'use strict';
/* Calex OS · apps de sistema completas: Ajustes (con secciones), Archivos (con subida real a IndexedDB, papelera, vista previa),
   Terminal ampliada y Monitor del sistema con gráfica de fluidez. Más accesibilidad y fondos propios. */
(()=>{
const fmtB=b=>b>=1e9?(b/1e9).toFixed(2)+' GB':b>=1e6?(b/1e6).toFixed(1)+' MB':b>=1e3?Math.round(b/1e3)+' KB':b+' B';
const ls=()=>{let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(k.length+(localStorage.getItem(k)||'').length)*2}}catch(e){}return n};

/* ---------- accesibilidad, fondo propio, escala, tema automático ---------- */
const a11y=el('style');a11y.textContent=`
body.rm *{animation-duration:.01ms!important;transition-duration:.01ms!important}body.rm #wall i{animation:none!important}
body.hc{--glass:rgba(0,0,0,.82);--glass-strong:rgba(0,0,0,.92);--stroke:#fff;--win:#000;--win-solid:#000;--text:#fff;--text-dim:#e8e8e8}
body.hc .glass,body.hc .win{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
body.hc .btn.g{border:1px solid #fff}
#g,#gr{background:transparent!important}
#wall.img{background-size:cover;background-position:center}#wall.img i{display:none}
`;document.head.appendChild(a11y);
const FILTERS={none:'',gris:'grayscale(1)',deuteranopia:'sepia(.25) hue-rotate(-20deg) saturate(1.2)',protanopia:'sepia(.3) hue-rotate(15deg) saturate(1.15)',tritanopia:'hue-rotate(60deg) saturate(1.1)',invertir:'invert(1) hue-rotate(180deg)'};
function applyA11y(){
  const b=document.body,r=document.documentElement;
  b.classList.toggle('rm',!!S.reduceMotion);b.classList.toggle('hc',!!S.highContrast);
  b.style.zoom=S.scale&&S.scale!==1?S.scale:'';
  r.style.filter=FILTERS[S.cfilter||'none']||'';
  const wall=$('#wall');
  try{const img=localStorage.getItem('cx.wallimg');if(S.wallImg&&img){wall.classList.add('img');wall.style.backgroundImage=`url(${JSON.parse(img)})`}else{wall.classList.remove('img');wall.style.backgroundImage=''}}catch(e){}
}
const mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){if(S.themeMode==='auto'){S.theme=mq&&mq.matches?'dark':'light';applySettings()}}
mq&&mq.addEventListener&&mq.addEventListener('change',applyTheme);
applyTheme();applyA11y();

/* ---------- IndexedDB para archivos reales ---------- */
let DB=null;try{DB=new Promise((ok,no)=>{const r=indexedDB.open('calexos',1);r.onupgradeneeded=()=>r.result.createObjectStore('blobs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch(e){}
const tx=async(mode,fn)=>{const db=await DB;return new Promise((ok,no)=>{const t=db.transaction('blobs',mode),s=t.objectStore('blobs'),r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
const bput=(id,v)=>tx('readwrite',s=>s.put(v,id)),bget=id=>tx('readonly',s=>s.get(id)),bdel=id=>tx('readwrite',s=>s.delete(id));
async function blobsSize(){try{const db=await DB;return await new Promise(ok=>{let n=0;const c=db.transaction('blobs').objectStore('blobs').openCursor();c.onsuccess=()=>{const x=c.result;if(x){n+=(x.value.size||0);x.continue()}else ok(n)};c.onerror=()=>ok(0)})}catch(e){return 0}}
const rid=()=>'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- menú contextual propio ---------- */
function popMenu(x,y,items){
  $$('.popm').forEach(n=>n.remove());
  const m=el('div','popm glass');m.style.cssText=`position:fixed;z-index:3000;min-width:190px;border-radius:14px;padding:6px;box-shadow:var(--shadow);font-size:13px;left:${x}px;top:${y}px`;
  items.forEach(i=>{if(i==='-'){m.appendChild(el('hr'));m.lastChild.style.cssText='border:0;border-top:1px solid var(--stroke);margin:5px 6px';return}
    const b=el('button','',i[0]);b.style.cssText='display:block;width:100%;text-align:left;padding:8px 12px;border-radius:8px;'+(i[2]?'color:#ff6b61':'');
    b.onmouseenter=()=>b.style.background='var(--accent)';b.onmouseleave=()=>b.style.background='';b.onclick=()=>{m.remove();i[1]()};m.appendChild(b)});
  document.body.appendChild(m);const r=m.getBoundingClientRect();m.style.left=Math.min(x,innerWidth-r.width-8)+'px';m.style.top=Math.min(y,innerHeight-r.height-8)+'px';
  setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!m.contains(e.target)){m.remove()}document.removeEventListener('pointerdown',f,true)},true),0);
}
window.__popMenu=popMenu;
const IC={
  folder:'<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M2.5 7a2.5 2.5 0 0 1 2.5-2.5h4.2l2.2 2.4H19A2.5 2.5 0 0 1 21.5 9.4V17A2.5 2.5 0 0 1 19 19.5H5A2.5 2.5 0 0 1 2.5 17z" fill="#ffb300"/><path d="M2.5 10.5h19V17A2.5 2.5 0 0 1 19 19.5H5A2.5 2.5 0 0 1 2.5 17z" fill="#ffca3a"/></svg>',
  file:'<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M6 2.5h8l4.5 4.5v12.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z" fill="#cfd8e3"/><path d="M14 2.5V7h4.5z" fill="#9fb0c4"/></svg>',
  trash:'<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#9aa7b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/></svg>'
};
const extOf=n=>(n.split('.').pop()||'').toLowerCase();
const KIND=n=>{const e=extOf(n);return /^(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(e)?'img':/^(mp4|webm|mkv|mov|ogv)$/.test(e)?'vid':/^(mp3|wav|ogg|m4a|flac|opus)$/.test(e)?'aud':/^(txt|md|json|js|css|html|csv|log|xml|yml|yaml|sh|py|c|cpp|h|ini|conf)$/.test(e)?'txt':e==='pdf'?'pdf':'bin'};

/* ---------- ARCHIVOS ---------- */
APPS.files.build=function(w){
  fs['Papelera']=fs['Papelera']||{};['Documentos','Descargas','Imágenes','Música','Videos'].forEach(k=>fs[k]=fs[k]||{});
  let path=[],view=store.get('fview','grid'),q='';
  const root=el('div','');root.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column';w.body.appendChild(root);
  const bar=el('div','');bar.style.cssText='display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--stroke);flex-wrap:wrap';
  const list=el('div','');list.style.cssText='flex:1;overflow:auto;padding:12px;position:relative';
  const status=el('div','');status.style.cssText='padding:6px 12px;font-size:12px;color:var(--text-dim);border-top:1px solid var(--stroke)';
  root.append(bar,list,status);
  const cur=()=>path.reduce((o,k)=>o[k],fs);
  const rm=async v=>{if(typeof v==='string'&&v.startsWith('idb:'))try{await bdel(v.slice(4))}catch(e){}};
  const del=async(c,k)=>{if(path[0]==='Papelera'){if(typeof c[k]==='object')await purge(c[k]);else await rm(c[k]);delete c[k]}else{fs['Papelera'][k+(fs['Papelera'][k]!=null?' ('+Date.now()%1000+')':'')]=c[k];delete c[k]}saveFs();draw()};
  const purge=async o=>{for(const k of Object.keys(o)){typeof o[k]==='object'?await purge(o[k]):await rm(o[k])}};
  async function upload(files){
    if(!DB){notify('Archivos','Este navegador no permite guardar archivos (modo privado)','⚠️');return}
    const c=cur();let n=0;
    for(const f of files){if(f.size>400e6){notify('Archivos',f.name+' es demasiado grande (máx. 400 MB)','⚠️');continue}
      try{const id=rid();await bput(id,{blob:f,name:f.name,type:f.type,size:f.size});let name=f.name;while(c[name]!=null)name='copia de '+name;c[name]='idb:'+id;n++}catch(e){notify('Archivos','No se pudo guardar '+f.name+' (¿sin espacio?)','⚠️')}}
    saveFs();draw();if(n)notify('Archivos',n+' archivo'+(n===1?'':'s')+' subido'+(n===1?'':'s'),'📄');
  }
  const download=async(name,v)=>{let blob,fn=name;if(typeof v==='string'&&v.startsWith('idb:')){const r=await bget(v.slice(4));if(!r)return;blob=r.blob}else blob=new Blob([v],{type:'text/plain'});
    const a=el('a');a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
  async function preview(name,v){
    const k=KIND(name);let url,blob;
    if(typeof v==='string'&&v.startsWith('idb:')){const r=await bget(v.slice(4));if(!r)return notify('Archivos','El archivo ya no existe','⚠️');blob=r.blob;url=URL.createObjectURL(blob)}
    else if(typeof v==='string'&&v.startsWith('data:image')){url=v}
    else{return openApp('notes',{name,path:[...path]})}
    const o=el('div','');o.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.88);z-index:6;display:grid;place-items:center;padding:14px';
    const close=el('button','btn','Cerrar');close.style.cssText='position:absolute;top:10px;right:10px;z-index:2';close.onclick=()=>{o.remove();url.startsWith('blob:')&&URL.revokeObjectURL(url)};
    let m;
    if(k==='img'||v.startsWith&&v.startsWith('data:image')){m=el('img');m.src=url;m.style.cssText='max-width:100%;max-height:100%;border-radius:10px'}
    else if(k==='vid'){m=el('video');m.src=url;m.controls=true;m.autoplay=true;m.style.cssText='max-width:100%;max-height:100%;border-radius:10px'}
    else if(k==='aud'){m=el('audio');m.src=url;m.controls=true;m.autoplay=true}
    else if(k==='pdf'){m=el('iframe');m.src=url;m.style.cssText='width:100%;height:100%;border:0;background:#fff;border-radius:10px'}
    else if(k==='txt'){m=el('pre');m.style.cssText='background:#0a0a0f;color:#d6ffd6;padding:14px;border-radius:12px;max-width:100%;max-height:100%;overflow:auto;white-space:pre-wrap;user-select:text;font:12px/1.5 ui-monospace,monospace';m.textContent=await blob.text()}
    else{m=el('div','',`<div style="color:#fff;text-align:center"><div style="font-size:44px">📄</div><p>No hay vista previa de <b>${esc(name)}</b> (${fmtB(blob.size)}).</p></div>`)}
    o.append(close,m);w.body.appendChild(o);
  }
  function draw(){
    const c=cur();
    bar.innerHTML='';
    const mk=(t,fn,cls='btn g',title='')=>{const b=el('button',cls,t);b.title=title;b.onclick=fn;bar.appendChild(b);return b};
    mk('&#8592;',()=>{path.pop();draw()},'btn g','Atrás').disabled=!path.length;
    const crumb=el('div','');crumb.style.cssText='flex:1;min-width:120px;font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    crumb.innerHTML=['Este equipo',...path].map((p,i)=>`<span data-i="${i}" style="cursor:pointer;opacity:${i===path.length?1:.6}">${esc(p)}</span>`).join(' &#8250; ');bar.appendChild(crumb);
    $$('span',crumb).forEach(s=>s.onclick=()=>{path=path.slice(0,+s.dataset.i);draw()});
    const si=el('input');si.placeholder='Buscar';si.value=q;si.style.cssText='height:32px;width:130px;border-radius:16px;border:1px solid var(--stroke);background:var(--glass);padding:0 12px;outline:0;user-select:text';si.oninput=()=>{q=si.value;drawItems();};bar.appendChild(si);
    mk(view==='grid'?'&#9776;':'&#9638;',()=>{view=view==='grid'?'list':'grid';store.set('fview',view);draw()},'btn g','Cambiar vista');
    mk('Nueva carpeta',()=>{const n=prompt('Nombre de la carpeta');if(n&&c[n]==null){c[n]={};saveFs();draw()}},'btn g');
    mk('Subir',()=>{const f=el('input');f.type='file';f.multiple=true;f.onchange=()=>upload([...f.files]);f.click()},'btn');
    if(path[0]==='Papelera')mk('Vaciar papelera',async()=>{if(confirm('¿Vaciar la papelera? No se puede deshacer.')){await purge(fs['Papelera']);fs['Papelera']={};saveFs();draw()}},'btn g');
    drawItems();
  }
  function drawItems(){
    const c=cur();list.innerHTML='';
    let keys=Object.keys(c);const L=q.trim().toLowerCase();
    if(L){keys=[];const walk=(o,p)=>Object.keys(o).forEach(k=>{if(k.toLowerCase().includes(L))keys.push({k,o,p});if(typeof o[k]==='object')walk(o[k],[...p,k])});walk(c,[])}
    else keys=keys.map(k=>({k,o:c,p:[]})).sort((a,b)=>(typeof b.o[b.k]==='object')-(typeof a.o[a.k]==='object')||a.k.localeCompare(b.k));
    list.style.display=view==='grid'?'grid':'block';
    if(view==='grid'){list.style.gridTemplateColumns='repeat(auto-fill,minmax(96px,1fr))';list.style.gap='8px';list.style.alignContent='start'}
    status.textContent=`${keys.length} elemento${keys.length===1?'':'s'}`;
    if(!keys.length)list.innerHTML=`<p class="sub" style="padding:20px;text-align:center">${L?'Sin resultados':path[0]==='Papelera'?'La papelera está vacía':'Carpeta vacía. Arrastra archivos aquí o pulsa «Subir».'}</p>`;
    keys.forEach(({k,o,p})=>{
      const v=o[k],isD=typeof v==='object',kind=isD?'dir':KIND(k);
      const row=el('div','');
      const tile=`<div style="width:${view==='grid'?'54':'30'}px;height:${view==='grid'?'54':'30'}px;flex:none">${isD?IC.folder:k.startsWith('Papelera')?IC.trash:IC.file}</div>`;
      row.style.cssText=view==='grid'?'display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:12px;cursor:pointer;text-align:center;font-size:12px;word-break:break-word':'display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:10px;cursor:pointer;font-size:13px';
      row.innerHTML=tile+`<span style="${view==='grid'?'':'flex:1'}">${esc(k)}${L&&p.length?`<br><small style="color:var(--text-dim)">${esc(p.join('/'))}</small>`:''}</span>`;
      if(view==='list'&&!isD)row.insertAdjacentHTML('beforeend',`<small style="color:var(--text-dim)">${typeof v==='string'&&v.startsWith('idb:')?'archivo':fmtB(String(v).length)}</small>`);
      row.onmouseenter=()=>row.style.background='var(--glass-strong)';row.onmouseleave=()=>row.style.background='';
      const open=()=>{if(isD){path=[...path,...p,k];q='';draw()}else preview(k,v)};
      row.onclick=open;
      row.oncontextmenu=e=>{e.preventDefault();menuFor(e.clientX,e.clientY,k,v,o,isD)};
      let lp;row.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')lp=setTimeout(()=>menuFor(e.clientX,e.clientY,k,v,o,isD),550)});['pointerup','pointermove','pointercancel'].forEach(ev=>row.addEventListener(ev,()=>clearTimeout(lp)));
      list.appendChild(row);
    });
  }
  function menuFor(x,y,k,v,o,isD){
    const inTrash=path[0]==='Papelera';
    popMenu(x,y,[['Abrir',()=>isD?(path=[...path,k],draw()):preview(k,v)],...(isD?[]:[['Descargar',()=>download(k,v)]]),
      ['Renombrar',()=>{const n=prompt('Nuevo nombre',k);if(n&&n!==k&&o[n]==null){o[n]=o[k];delete o[k];saveFs();draw()}}],
      ['Mover a…',()=>{const dest=prompt('Mover a la carpeta (ej. Documentos o Documentos/Trabajo):','Documentos');if(!dest)return;let t=fs;for(const s of dest.split('/').filter(Boolean)){if(typeof t[s]!=='object'){return notify('Archivos','La carpeta no existe','⚠️')}t=t[s]}t[k]=o[k];delete o[k];saveFs();draw()}],
      '-',[inTrash?'Eliminar para siempre':'Mover a la papelera',()=>del(o,k),true]]);
  }
  ['dragover','dragenter'].forEach(e=>list.addEventListener(e,ev=>{ev.preventDefault();list.style.outline='2px dashed var(--accent)'}));
  ['dragleave','drop'].forEach(e=>list.addEventListener(e,()=>list.style.outline=''));
  list.addEventListener('drop',ev=>{ev.preventDefault();if(ev.dataTransfer.files.length)upload([...ev.dataTransfer.files])});
  list.addEventListener('contextmenu',e=>{if(e.target===list){e.preventDefault();popMenu(e.clientX,e.clientY,[['Nueva carpeta',()=>{const n=prompt('Nombre');if(n&&cur()[n]==null){cur()[n]={};saveFs();draw()}}],['Nuevo archivo de texto',()=>{const n=prompt('Nombre (ej. nota.txt)');if(n&&cur()[n]==null){cur()[n]='';saveFs();draw()}}],['Subir archivos…',()=>{const f=el('input');f.type='file';f.multiple=true;f.onchange=()=>upload([...f.files]);f.click()}]])}});
  w.onarg=a=>{if(a&&a.path){path=a.path;draw()}};
  draw();
};

/* ---------- AJUSTES con secciones ---------- */
const WALLS2=[['#5b3df5','#ff4f9a','#0ac8ff'],['#ff7a18','#ff3d6e','#7b2ff7'],['#00c9a7','#0072ff','#845ec2'],['#232526','#414345','#0a84ff'],['#f9d423','#ff4e50','#8e2de2'],['#11998e','#38ef7d','#0575e6'],['#ee0979','#ff6a00','#4a00e0'],['#0f2027','#2c5364','#00c6ff']];
if(typeof WALLS!=='undefined'){while(WALLS.length<WALLS2.length)WALLS.push(WALLS2[WALLS.length])}
const SECS=[['perfil','Perfil y cuenta','👤'],['pantalla','Pantalla y rendimiento','🖥️'],['apariencia','Apariencia','🎨'],['widgets','Widgets y estilo','🧩'],['sonido','Sonido','🔊'],['red','Red y Calex','📶'],['energia','Energía y batería','🔋'],['almacenamiento','Almacenamiento','💾'],['acceso','Accesibilidad','♿'],['apps','Aplicaciones','📦'],['updates','Actualizaciones','⬆️'],['atajos','Atajos de teclado','⌨️'],['acerca','Acerca de Calex OS','ℹ️']];
const SW=(on,id)=>`<span class="swt ${on?'on':''}" data-sw="${id}" role="switch" aria-checked="${!!on}"></span>`;
const sty=el('style');sty.textContent=`.swt{width:44px;height:26px;border-radius:13px;background:var(--glass-strong);position:relative;flex:none;cursor:pointer;transition:background .25s}.swt::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .3s var(--spring);box-shadow:0 1px 4px rgba(0,0,0,.4)}.swt.on{background:var(--accent)}.swt.on::after{transform:translateX(18px)}
.st{display:flex;height:100%}.st .sd{width:210px;flex:none;border-right:1px solid var(--stroke);overflow:auto;padding:8px}.st .sd button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:500}.st .sd button.on{background:var(--accent);color:#fff}.st .sd button:not(.on):hover{background:var(--glass)}
.st .sc{flex:1;overflow:auto;padding:18px 22px;min-width:0}.st h2{margin-bottom:4px}.srow{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 0;border-bottom:1px solid var(--stroke);font-size:14px}.srow small{display:block;color:var(--text-dim);font-size:12px;margin-top:2px;font-weight:400}
.st.narrow .sd{width:100%;border:0}.st.narrow.detail .sd,.st.narrow:not(.detail) .sc{display:none}.st .back{display:none;margin-bottom:10px}.st.narrow .back{display:inline-block}
.opt{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:12px;border:1px solid var(--stroke);margin:8px 0;cursor:pointer}.opt.on{border-color:var(--accent);background:rgba(10,132,255,.12)}.opt i{width:18px;height:18px;border-radius:50%;border:2px solid var(--stroke);flex:none;margin-top:2px}.opt.on i{border:5px solid var(--accent)}.opt b{display:block;font-size:14px}.opt span{font-size:12px;color:var(--text-dim)}
.sw8{display:flex;gap:8px;flex-wrap:wrap}.sw8 button{width:54px;height:36px;border-radius:10px;border:2px solid transparent;transition:.2s}.sw8 button.on{border-color:var(--text);transform:scale(1.05)}
.kbd{display:inline-block;padding:2px 8px;border-radius:6px;background:var(--glass-strong);font:600 12px ui-monospace,monospace;margin-right:3px}
.sel,.txt{background:var(--glass);border:1px solid var(--stroke);border-radius:10px;padding:8px 10px;color:inherit;outline:0}.txt{user-select:text}
.meter{height:10px;border-radius:5px;background:var(--glass-strong);overflow:hidden;margin:8px 0 4px}.meter i{display:block;height:100%;background:var(--accent);border-radius:5px;transition:width .5s}
`;document.head.appendChild(sty);

APPS.settings.w=860;APPS.settings.h=620;APPS.files.w=780;APPS.files.h=520;APPS.monitor.w=560;APPS.monitor.h=520;
APPS.settings.build=function(w,arg){
  const root=el('div','st');w.body.appendChild(root);
  const sd=el('div','sd'),sc=el('div','sc');root.append(sd,sc);
  let sec=typeof arg==='string'&&SECS.some(s=>s[0]===arg)?arg:'perfil',showDetail=typeof arg==='string';
  const ro=new ResizeObserver(()=>{root.classList.toggle('narrow',w.el.offsetWidth<600)});ro.observe(w.el);w.onclose=()=>ro.disconnect();
  const save=()=>{store.set('settings',S)};
  const row=(t,sub,ctl)=>`<div class="srow"><div>${t}${sub?`<small>${sub}</small>`:''}</div>${ctl||''}</div>`;
  function drawSide(){sd.innerHTML='';SECS.forEach(s=>{const b=el('button',s[0]===sec?'on':'',`<span style="font-size:17px;width:22px;text-align:center">${s[2]}</span>${s[1]}`);b.onclick=()=>{sec=s[0];showDetail=true;draw()};sd.appendChild(b)})}
  function bindSw(map){$$('[data-sw]',sc).forEach(n=>n.onclick=()=>{const id=n.dataset.sw;const v=!n.classList.contains('on');n.classList.toggle('on',v);n.setAttribute('aria-checked',v);map[id](v)})}
  function draw(){
    root.classList.toggle('detail',showDetail);drawSide();
    const name=SECS.find(s=>s[0]===sec)[1];
    sc.innerHTML=`<button class="btn g back">&#8592; Ajustes</button><h2>${name}</h2>`;
    $('.back',sc).onclick=()=>{showDetail=false;draw()};
    const body=el('div');sc.appendChild(body);SEC[sec](body);
  }
  const SEC={
    perfil(b){
      b.innerHTML=`<div style="display:flex;align-items:center;gap:16px;margin:10px 0 6px"><span class="av" style="width:64px;height:64px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-size:28px;font-weight:700;color:#fff">${esc((S.user||'U')[0].toUpperCase())}</span><div><b style="font-size:18px">${esc(S.user)}</b><div class="sub" style="margin:0">Cuenta local de este dispositivo</div></div></div>
        ${row('Nombre','Aparece en el menú Inicio y la pantalla de bloqueo',`<input class="txt" id="un" value="${esc(S.user)}" maxlength="24">`)}
        ${row('Código de bloqueo (4 dígitos)','Es una barrera de cortesía, no cifra tus datos',`<input class="txt" id="pin" maxlength="4" inputmode="numeric" placeholder="Sin código" value="${esc(S.pin||'')}" style="width:110px">`)}
        ${row('Bloquear ahora','',`<button class="btn g" id="lk">Bloquear</button>`)}`;
      $('#un',b).onchange=e=>{S.user=e.target.value.trim()||'Usuario';save();draw()};
      $('#pin',b).onchange=e=>{const v=e.target.value.trim();if(v&&!/^\d{4}$/.test(v)){e.target.value=S.pin||'';return notify('Código','Usa exactamente 4 dígitos','🔒')}S.pin=v;save();notify('Código de bloqueo',v?'Activado':'Desactivado','🔒')};
      $('#lk',b).onclick=()=>window.__calex&&window.__calex.doLock();
    },
    pantalla(b){
      const P=window.PERF||{hz:60,fps:60,mode:'auto'};
      const MODES=[['auto','Adaptativo (recomendado)','Sigue los Hz de tu pantalla y reduce efectos solo cuando hace falta: batería baja, ahorro de datos, poca fluidez o inactividad.'],['max','Máxima fluidez','Todos los efectos y animaciones siempre, a los Hz que dé tu pantalla.'],['eq','Equilibrado (60 Hz)','Pausa las animaciones decorativas del fondo; mantiene el blur.'],['save','Ahorro de energía','Sin blur, fondo estático y animaciones cortas. Ideal para batería o equipos lentos.']];
      b.innerHTML=`<div class="card" style="display:flex;gap:20px;align-items:center;flex-wrap:wrap"><div><div style="font-size:34px;font-weight:700" id="hzv">${P.hz} Hz</div><div class="sub" style="margin:0">frecuencia medida de tu pantalla</div></div><div><div style="font-size:34px;font-weight:700" id="fpv">${P.fps}</div><div class="sub" style="margin:0">fps ahora</div></div><div style="flex:1;min-width:160px"><canvas id="gr" width="300" height="60" style="width:100%;height:60px;background:transparent"></canvas></div></div>
        <p class="sub" style="font-size:12px">Calex OS mide los Hz reales y adapta su propio renderizado. Los Hz físicos de la pantalla los controla tu dispositivo (en Samsung: Ajustes → Pantalla → Fluidez del movimiento).</p>
        <div id="md"></div>
        ${row('Mostrar contador de fps','También con Ctrl+Alt+H',SW(S.hud,'hud'))}
        ${row('Prueba de fluidez','Anima 3 segundos y mide fps reales y fotogramas perdidos',`<button class="btn" id="tst">Probar</button>`)}<div id="tr" class="sub"></div>
        ${row('Intensidad del blur','',`<input type="range" min="8" max="60" value="${S.blur}" id="bl" style="accent-color:var(--accent)">`)}
        ${row('Brillo','',`<input type="range" min="30" max="100" value="${Math.round((S.bright==null?1:S.bright)*100)}" id="br" style="accent-color:var(--accent)">`)}
        ${row('Bajar calidad si va lento','Reduce el blur si los fps caen',SW(S.adaptive!==false,'ad'))}
        ${row('Fondo estático','Ahorra batería',SW(S.still,'still'))}`;
      const md=$('#md',b);MODES.forEach(m=>{const o=el('div','opt'+(S.perf===m[0]?' on':''),`<i></i><div><b>${m[1]}</b><span>${m[2]}</span></div>`);o.onclick=()=>{PERF.setMode(m[0]);$$('.opt',md).forEach(x=>x.classList.remove('on'));o.classList.add('on')};md.appendChild(o)});
      bindSw({hud:v=>PERF.setHud(v),ad:v=>{S.adaptive=v;save()},still:v=>{S.still=v;applySettings()}});
      $('#bl',b).oninput=e=>{S.blur=+e.target.value;applySettings()};
      $('#br',b).oninput=e=>{S.bright=e.target.value/100;save();const bt=$('#bright');if(bt)bt.style.opacity=String((1-S.bright)*.75)};
      $('#tst',b).onclick=async e=>{e.target.disabled=true;$('#tr',b).textContent='Midiendo…';const r=await PERF.test();e.target.disabled=false;
        $('#tr',b).innerHTML=`<b>${r.fps} fps</b> de media · peor 1 %: ${r.low1} fps · ${r.dropped} fotograma${r.dropped===1?'':'s'} perdido${r.dropped===1?'':'s'} de ${r.frames} (${r.hz} Hz). ${r.fps>=r.hz*.9?'✅ Fluido.':r.fps>=r.hz*.6?'⚠️ Aceptable; prueba el modo Equilibrado.':'❌ Va justo; usa Ahorro de energía.'}`};
      const g=$('#gr',b),cx=g.getContext('2d');const hist=window.__fpsHist=window.__fpsHist||[];
      const fn=Pp=>{if(!g.isConnected)return;const hv=$('#hzv',b),fp=$('#fpv',b);if(hv)hv.textContent=Pp.hz+' Hz';if(fp)fp.textContent=Pp.fps;hist.push(Pp.fps);if(hist.length>60)hist.shift();cx.clearRect(0,0,300,60);cx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent')||'#0a84ff';cx.lineWidth=2;cx.beginPath();hist.forEach((v,i)=>{const x=i*5,y=58-Math.min(1,v/Math.max(Pp.hz,1))*54;i?cx.lineTo(x,y):cx.moveTo(x,y)});cx.stroke()};
      PERF.listeners.push(fn);fn(PERF);
    },
    apariencia(b){
      const ACC=['#0a84ff','#30d158','#ff375f','#bf5af2','#ff9f0a','#64d2ff','#ffd60a','#ac8e68'];
      b.innerHTML=`${row('Tema','',`<span><button class="btn ${S.themeMode!=='auto'&&S.theme==='dark'?'':'g'}" data-t="dark">Oscuro</button> <button class="btn ${S.themeMode!=='auto'&&S.theme==='light'?'':'g'}" data-t="light">Claro</button> <button class="btn ${S.themeMode==='auto'?'':'g'}" data-t="auto">Auto</button></span>`)}
        ${row('Color de acento','',`<span class="sw8" id="ac">${ACC.map(a=>`<button data-a="${a}" class="${a===S.accent?'on':''}" style="background:${a};width:34px"></button>`).join('')}</span>`)}
        <div class="srow" style="flex-direction:column;align-items:flex-start"><div>Fondo de pantalla</div><div class="sw8" id="wl" style="margin-top:8px">${WALLS.map((c,i)=>`<button data-w="${i}" class="${!S.wallImg&&i===S.wall?'on':''}" style="background:linear-gradient(135deg,${c[0]},${c[1]},${c[2]})"></button>`).join('')}<button id="wu" style="background:var(--glass-strong);font-size:12px;font-weight:600;width:auto;padding:0 12px;border:2px solid ${S.wallImg?'var(--text)':'transparent'}">Mi imagen…</button></div></div>
        ${row('Diseño del escritorio','Panel estilo Linux, barra flotante o dock',`<select class="sel" id="ly"><option value="panel" ${S.layout==='panel'?'selected':''}>Panel Linux (recomendado)</option><option value="bar" ${S.layout==='bar'?'selected':''}>Barra flotante</option><option value="dock" ${S.layout==='dock'?'selected':''}>Dock flotante</option></select>`)}
        ${row('Posición del panel','Solo con el panel Linux',`<select class="sel" id="pp"><option value="bottom" ${S.panelPos!=='top'?'selected':''}>Abajo</option><option value="top" ${S.panelPos==='top'?'selected':''}>Arriba</option></select>`)}
        ${row('Tamaño del panel','',`<select class="sel" id="ps"><option value="40" ${S.panelSize==40?'selected':''}>Compacto</option><option value="46" ${(S.panelSize||46)==46?'selected':''}>Normal</option><option value="54" ${S.panelSize==54?'selected':''}>Grande</option></select>`)}
        ${row('Iconos en el escritorio','Muestra tus apps sobre el fondo',SW(S.deskIcons,'di'))}
        ${row('Rendimiento sin blur','Cristal sólido en lugar de translúcido',SW(S.noblur,'nb'))}`;
      $$('[data-t]',b).forEach(x=>x.onclick=()=>{const t=x.dataset.t;if(t==='auto'){S.themeMode='auto';applyTheme()}else{S.themeMode='';S.theme=t;applySettings()}draw()});
      $$('[data-a]',b).forEach(x=>x.onclick=()=>{S.accent=x.dataset.a;applySettings();draw()});
      $$('[data-w]',b).forEach(x=>x.onclick=()=>{S.wall=+x.dataset.w;S.wallImg=false;applySettings();applyA11y();draw()});
      $('#wu',b).onclick=()=>{const f=el('input');f.type='file';f.accept='image/*';f.onchange=()=>{const im=new Image(),u=URL.createObjectURL(f.files[0]);im.onload=()=>{const k=Math.min(1,1920/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
        try{localStorage.setItem('cx.wallimg',JSON.stringify(c.toDataURL('image/jpeg',.82)));S.wallImg=true;save();applyA11y();draw()}catch(e){notify('Fondo','La imagen es demasiado grande para guardarla','⚠️')}};im.src=u};f.click()};
      $('#ly',b).onchange=e=>{S.layout=e.target.value;save();window.__applyLayout&&window.__applyLayout()};
      $('#pp',b).onchange=e=>{S.panelPos=e.target.value;save();window.__applyPanel&&window.__applyPanel()};$('#ps',b).onchange=e=>{S.panelSize=+e.target.value;save();window.__applyPanel&&window.__applyPanel()};
      bindSw({di:v=>{S.deskIcons=v;save();window.__applyLayout&&window.__applyLayout()},nb:v=>{S.noblur=v;applySettings()}});
    },
    widgets(b){
      const WG=window.__widgets;if(!WG){b.innerHTML='<p class="sub">Widgets no disponibles</p>';return}
      const PREV={ios:'background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);border-radius:22px;color:#fff',oneui:'background:#f2f4f8;border-radius:28px;color:#111',my:'background:hsl(260 55% 88%);border-radius:30px;color:hsl(260 40% 16%)',nothing:'background:#0a0a0a;border:1px solid #333;border-radius:18px;color:#fff;font-family:ui-monospace,monospace;text-transform:uppercase',hyper:'background:linear-gradient(150deg,rgba(255,255,255,.35),rgba(255,255,255,.1));border:1px solid rgba(255,255,255,.4);border-radius:34px;color:#fff'};
      b.innerHTML=`<p class="sub">Estilo de los widgets del escritorio y de la pantalla de inicio.</p><div id="wst" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px"></div>
        <div class="sec" style="margin-top:18px">Redondeo de esquinas</div><div style="display:flex;gap:8px;flex-wrap:wrap" id="wrn"></div>
        ${row('Editar widgets','Mover, cambiar tamaño, quitar o añadir. También: clic derecho en el escritorio o mantener pulsado en el móvil',`<button class="btn" id="wed">Editar</button>`)}
        ${row('Restablecer widgets','Vuelve a la disposición inicial',`<button class="btn g" id="wrs">Restablecer</button>`)}`;
      const st=$('#wst',b);Object.entries(WG.styles).forEach(([k,n])=>{const c=el('button','',`<div style="${PREV[k]};height:70px;display:grid;place-items:center;font-size:22px;font-weight:700">12:30</div><div style="margin-top:6px;font-size:12px;font-weight:600">${n}</div>`);c.style.cssText=`padding:8px;border-radius:16px;text-align:center;border:2px solid ${S.wstyle===k?'var(--accent)':'transparent'};background:${S.wstyle===k?'rgba(10,132,255,.12)':'transparent'}`;c.onclick=()=>{WG.setStyle(k);draw()};st.appendChild(c)});
      const rn=$('#wrn',b);[['normal','Normal'],['alto','Alto'],['max','Máximo']].forEach(([k,n])=>{const x=el('button','btn '+(S.round===k?'':'g'),n);x.onclick=()=>{WG.setRound(k);draw()};rn.appendChild(x)});
      $('#wed',b).onclick=()=>{closeWin(w);setTimeout(()=>WG.edit(true),400)};$('#wrs',b).onclick=()=>{WG.reset();notify('Widgets','Disposición restablecida','🧩')};
    },
    sonido(b){
      b.innerHTML=`${row('Volumen del sistema','',`<input type="range" min="0" max="100" value="${Math.round((S.vol==null?.5:S.vol)*100)}" id="vl" style="accent-color:var(--accent)">`)}${row('Sonido de prueba','',`<button class="btn" id="bp">Reproducir</button>`)}
        <p class="sub" style="margin-top:12px">Pistas y vídeos usan este volumen. En el sistema instalado, PipeWire gestiona la salida de audio del equipo.</p>`;
      $('#vl',b).oninput=e=>{S.vol=e.target.value/100;save()};
      $('#bp',b).onclick=()=>{try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=660;g.gain.value=.12*(S.vol==null?.5:S.vol);o.connect(g);g.connect(a.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.6);o.stop(a.currentTime+.65)}catch(e){}};
    },
    red(b){
      const c=navigator.connection||{};
      b.innerHTML=`${row('Estado',navigator.onLine?'Conectado a internet':'Sin conexión',`<span class="kbd" style="background:${navigator.onLine?'#30d158':'#ff9f0a'};color:#fff">${navigator.onLine?'En línea':'Sin red'}</span>`)}
        ${row('Tipo de conexión',c.effectiveType?`Velocidad estimada ${c.downlink||'?'} Mbps · latencia ${c.rtt||'?'} ms`:'El navegador no informa de la conexión',`<b>${esc((c.type||c.effectiveType||'—').toString().toUpperCase())}</b>`)}
        ${row('Ahorro de datos','Activado por el sistema: '+(c.saveData?'sí':'no'),'')}
        ${row('Dirección de Calex','URL de tu servidor de Calex (p. ej. https://nixel.….workers.dev/)',`<input class="txt" id="cu" placeholder="http://localhost:8787/" value="${esc(S.calex||'')}" style="width:240px">`)}
        ${row('Abrir Calex','',`<select class="sel" id="cm"><option value="window" ${calexMode()==='window'?'selected':''}>En su propia ventana</option><option value="embed" ${calexMode()==='embed'?'selected':''}>Incrustado</option></select>`)}`;
      $('#cu',b).onchange=e=>{S.calex=e.target.value.trim();save();notify('Calex','Dirección guardada','✨')};$('#cm',b).onchange=e=>{S.calexMode=e.target.value;save()};
    },
    energia(b){
      const bt=window.PERF&&PERF.batt;
      b.innerHTML=`${bt?`<div class="card"><div style="display:flex;justify-content:space-between"><b style="font-size:26px">${Math.round(bt.level*100)}%</b><span class="sub" style="margin:0">${bt.charging?'Cargando'+(isFinite(bt.chargingTime)&&bt.chargingTime>0?' · '+Math.round(bt.chargingTime/60)+' min para completar':''):(isFinite(bt.dischargingTime)?'Quedan ~'+Math.round(bt.dischargingTime/60)+' min':'En batería')}</span></div><div class="meter"><i style="width:${bt.level*100}%"></i></div></div>`:'<p class="sub">Este dispositivo no informa de la batería (equipo de escritorio o navegador sin permiso).</p>'}
        ${row('Modo de energía','Cámbialo en Pantalla y rendimiento',`<button class="btn g" id="gp">Abrir</button>`)}
        <div class="srow" style="gap:8px;flex-wrap:wrap"><div>Energía</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn g" data-p="lock">Bloquear</button><button class="btn g" data-p="sleep">Suspender</button><button class="btn g" data-p="re">Reiniciar</button><button class="btn g" data-p="off">Apagar</button></div></div>`;
      $('#gp',b).onclick=()=>{sec='pantalla';draw()};$$('[data-p]',b).forEach(x=>x.onclick=()=>window.__power&&window.__power(x.dataset.p));
    },
    almacenamiento(b){
      b.innerHTML='<p class="sub">Calculando…</p>';
      (async()=>{let est={usage:0,quota:0};try{est=await navigator.storage.estimate()}catch(e){}const blobs=await blobsSize(),lsz=ls();
        const nf=(o=>{let n=0;(function f(x){Object.keys(x).forEach(k=>typeof x[k]==='object'?f(x[k]):n++)})(o);return n})(fs);
        const trash=Object.keys(fs['Papelera']||{}).length;
        b.innerHTML=`<div class="card"><b style="font-size:20px">${fmtB(est.usage||0)}</b> <span class="sub" style="margin:0">usados de ${est.quota?fmtB(est.quota):'—'} disponibles para Calex OS</span><div class="meter"><i style="width:${est.quota?Math.min(100,est.usage/est.quota*100):0}%"></i></div></div>
          ${row('Archivos subidos',nf+' archivos en total',`<b>${fmtB(blobs)}</b>`)}${row('Ajustes y notas','Datos pequeños en el navegador',`<b>${fmtB(lsz)}</b>`)}
          ${row('Papelera',trash+' elementos',`<button class="btn g" id="vt">Vaciar</button>`)}
          ${row('Restablecer Calex OS','Borra apps instaladas, archivos y ajustes',`<button class="btn g" id="rs" style="color:#ff6b61">Borrar todo</button>`)}`;
        $('#vt',b).onclick=async()=>{if(confirm('¿Vaciar la papelera?')){const pg=async o=>{for(const k of Object.keys(o)){typeof o[k]==='object'?await pg(o[k]):(typeof o[k]==='string'&&o[k].startsWith('idb:')&&await bdel(o[k].slice(4)))}};await pg(fs['Papelera']||{});fs['Papelera']={};saveFs();draw()}};
        $('#rs',b).onclick=()=>{if(confirm('Se borrarán apps, archivos y ajustes de Calex OS en este navegador.')){Object.keys(localStorage).filter(k=>k.startsWith('cx.')).forEach(k=>localStorage.removeItem(k));try{indexedDB.deleteDatabase('calexos')}catch(e){}location.reload()}};
      })();
    },
    acceso(b){
      b.innerHTML=`${row('Tamaño de la interfaz','Aumenta todo (texto, botones, ventanas)',`<select class="sel" id="sz">${[[.9,'Pequeño'],[1,'Normal'],[1.15,'Grande'],[1.3,'Muy grande']].map(([v,t])=>`<option value="${v}" ${(S.scale||1)==v?'selected':''}>${t}</option>`).join('')}</select>`)}
        ${row('Alto contraste','Fondos sólidos y bordes blancos',SW(S.highContrast,'hc'))}
        ${row('Reducir movimiento','Quita animaciones y el fondo en movimiento',SW(S.reduceMotion,'rm'))}
        ${row('Filtro de color','Ayuda con daltonismo o para ver en gris',`<select class="sel" id="cf">${Object.keys(FILTERS).map(k=>`<option value="${k}" ${(S.cfilter||'none')===k?'selected':''}>${k==='none'?'Ninguno':k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select>`)}
        ${row('Atajos de teclado','',`<button class="btn g" id="ak">Ver atajos</button>`)}`;
      $('#sz',b).onchange=e=>{S.scale=+e.target.value;save();applyA11y()};$('#cf',b).onchange=e=>{S.cfilter=e.target.value;save();applyA11y()};$('#ak',b).onclick=()=>{sec='atajos';draw()};
      bindSw({hc:v=>{S.highContrast=v;save();applyA11y()},rm:v=>{S.reduceMotion=v;save();applyA11y()}});
    },
    apps(b){
      const core=[...installed].map(i=>APPS[i]).filter(a=>a&&!a.native);const nat=[...installed].map(i=>APPS[i]).filter(a=>a&&a.native&&!/^ext:/.test(a.id));
      b.innerHTML=`<p class="sub">${core.length} apps de Calex OS${nat.length?` · ${nat.length} de Linux`:''}</p>`;
      core.forEach(a=>{const r=el('div','srow',`<div style="display:flex;gap:12px;align-items:center"><span class="pic" style="background:${a.bg};width:38px;height:38px;border-radius:22.5%;display:grid;place-items:center;font-size:15px">${a.icon}</span><div><b>${esc(a.name)}</b><small>${esc(a.cat||'')} · ${esc(a.size||'')}</small></div></div>`);
        const bt=el('button','btn g',a.core?'Del sistema':'Desinstalar');bt.disabled=!!a.core;bt.onclick=()=>{if(confirm('¿Desinstalar '+a.name+'?')){installed.delete(a.id);pinned=pinned.filter(x=>x!==a.id);saveApps();buildDock();draw()}};r.appendChild(bt);b.appendChild(r)});
      if(nat.length){b.insertAdjacentHTML('beforeend','<div class="sec" style="margin-top:16px">Apps de Linux</div>');nat.slice(0,60).forEach(a=>b.insertAdjacentHTML('beforeend',`<div class="srow"><div><b>${esc(a.name)}</b><small>${esc(a.desc||'')}</small></div></div>`))}
    },
    updates(b){
      b.innerHTML=`${row('Buscar actualizaciones','Calex OS, Arch, Flatpak y AUR',`<button class="btn" id="gu">Buscar ahora</button>`)}${row('Buscar automáticamente','Cada 6 horas',SW(S.autoUpd!==false,'au'))}`;
      $('#gu',b).onclick=()=>openApp('updates','check');bindSw({au:v=>{S.autoUpd=v;save()}});
    },
    atajos(b){
      const K=[['Ctrl + K','Spotlight: buscar, calcular o preguntar a Calex'],['Alt + Espacio','Preguntar a Calex'],['Tecla Windows / Super','Abrir el menú Inicio'],['Alt + Tab','Cambiar de ventana'],['F3  ·  Ctrl + ↑','Vista de todas las ventanas'],['Ctrl + Alt + ← / →','Cambiar de espacio de trabajo (1–4)'],['Ctrl + Alt + Mayús + ← / →','Mover la ventana a otro espacio'],['Ctrl + Alt + W / M','Cerrar / minimizar ventana activa'],['Ctrl + Alt + H','Mostrar/ocultar contador de fps y Hz'],['Arrastrar al borde','Ajustar la ventana a la mitad; arriba = maximizar'],['Doble clic en la barra','Maximizar / restaurar'],['Esc','Cerrar paneles y menús']];
      b.innerHTML=K.map(k=>row(k[0].split('  ·  ').map(x=>`<span class="kbd">${x}</span>`).join(' o '),'',`<span class="sub" style="margin:0;text-align:right">${k[1]}</span>`)).join('');
    },
    acerca(b){
      const c=window.PK&&PK.caps,sc=screen;
      const rows=[['Sistema',c?c.os:'Calex OS 1.1 (modo navegador)'],['Versión de Calex OS',c?c.version:'1.1.0'],['Pantalla',`${sc.width}×${sc.height} @${devicePixelRatio}x · ${window.PERF?PERF.hz:60} Hz`],['Procesador',(navigator.hardwareConcurrency||'?')+' núcleos lógicos'],['Memoria',navigator.deviceMemory?navigator.deviceMemory+' GB (aprox.)':'No informada'],['Navegador',navigator.userAgent.replace(/\(.*?\)/,'').slice(0,70)],['Idioma / zona',navigator.language+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone],['Sesión iniciada hace',Math.round(performance.now()/60000)+' min']];
      b.innerHTML=`<div style="text-align:center;padding:10px 0 4px"><img src="logo.svg" style="width:84px;filter:drop-shadow(0 10px 24px rgba(0,0,0,.4))"><h2 style="font-size:24px;margin:10px 0 2px">Calex OS</h2><p class="sub">Un sistema propio sobre Linux (base Arch) con escritorio, tienda e instalador propios.</p></div>`+rows.map(r=>row(r[0],'',`<b style="text-align:right;max-width:60%;font-size:13px">${esc(String(r[1]))}</b>`)).join('');
    }
  };
  draw();
  w.onarg=a=>{if(typeof a==='string'&&SECS.some(s=>s[0]===a)){sec=a;showDetail=true;draw()}};
};

/* ---------- TERMINAL ampliada ---------- */
APPS.terminal.build=function(w){
  const t=el('div','term');w.body.appendChild(t);let path=[],hist=store.get('thist',[]),hi=hist.length;const born=performance.now();
  const cur=()=>path.reduce((o,k)=>o[k],fs);
  const out=s=>{t.insertBefore(document.createTextNode(s+'\n'),t.lastChild)};
  const line=el('div','',`<span style="color:#7cf">${esc(S.user.toLowerCase().replace(/\s+/g,''))}@calexos</span>:<span id="pp">~</span>$ <input autocomplete="off" spellcheck="false" autocapitalize="off">`);t.appendChild(line);
  const inp=$('input',line),pp=$('#pp',line);
  const bar=(v,n=20)=>'['+'#'.repeat(Math.round(v*n))+'.'.repeat(n-Math.round(v*n))+']';
  const LOGO=['   ____      _            ','  / ___|__ _| | _____  __ ',' | |   / _` | |/ _ \\ \\/ / ','  | |__| (_| | |  __/>  <  ','  \\____\\__,_|_|\\___/_/\\_\\ '];
  const cmds={
    help:()=>'Sistema: neofetch uname uptime date whoami hz fps top ps kill free df theme open calex\nArchivos: ls cd cat echo mkdir touch rm pwd clear history\nEnergía: lock reboot poweroff        Tab completa comandos y apps',
    ls:()=>Object.keys(cur()).map(k=>typeof cur()[k]==='object'?k+'/':k).join('  '),pwd:()=>'/'+path.join('/'),whoami:()=>S.user,date:()=>new Date().toString(),
    uname:a=>a==='-a'?'Calex OS 1.1 (Linux 6.x, x86_64) '+navigator.platform:'Calex OS',
    uptime:()=>{const m=Math.round((performance.now()-born)/60000);return ` ${new Date().toLocaleTimeString()} up ${m} min, ${wins.size} ventanas`},
    hz:()=>`Pantalla: ${PERF.hz} Hz (medido)\nModo: ${PERF.mode}${PERF.reason?' ('+PERF.reason+')':''}`,
    fps:()=>`${PERF.fps} fps · ${PERF.frameMs} ms/frame · 1% low ${PERF.low1} · tareas largas: ${PERF.long}`,
    top:()=>{const m=performance.memory;return `calex-os  fps ${PERF.fps}/${PERF.hz}  ${m?'heap '+fmtB(m.usedJSHeapSize):''}\n  PID  APP               ESTADO\n`+[...wins.values()].map((x,i)=>String(100+i).padStart(5)+'  '+APPS[x.app].name.padEnd(17)+(x.min?'minimizada':'activa')).join('\n')},
    ps:()=>[...wins.values()].map((x,i)=>`${100+i}  ${APPS[x.app].name}`).join('\n')||'(sin procesos)',
    kill:a=>{const x=[...wins.values()].find((y,i)=>String(100+i)===a||APPS[y.app].name.toLowerCase()===String(a).toLowerCase());if(!x)return'kill: no existe '+a;closeWin(x);return'terminado'},
    free:()=>{const m=performance.memory,d=navigator.deviceMemory;return `              total       usado\nMem JS:   ${m?fmtB(m.jsHeapSizeLimit).padStart(10)+' '+fmtB(m.usedJSHeapSize).padStart(11):'n/d'}\nEquipo:   ${d?(d+' GB').padStart(10):'n/d'}`},
    df:()=>{navigator.storage.estimate().then(e=>out(`Almacenamiento   ${fmtB(e.usage)} / ${fmtB(e.quota)}  ${bar(e.usage/e.quota)}`));return''},
    neofetch:()=>LOGO.map((l,i)=>l+['',`${S.user}@calexos`,'OS: Calex OS 1.1','Shell: calexsh','Resolución: '+screen.width+'x'+screen.height+' @'+PERF.hz+'Hz'][i]).join('\n')+`\nApps: ${installed.size}   Ventanas: ${wins.size}   CPU: ${navigator.hardwareConcurrency||'?'} núcleos`,
    cd:a=>{if(!a||a==='~'||a==='/'){path=[];return}if(a==='..'){path.pop();return}const c=cur();if(typeof c[a]==='object')path.push(a);else return'cd: no existe '+a},
    cat:a=>{const v=cur()[a];return typeof v==='string'?(v.startsWith('idb:')?'(archivo binario)':v):'cat: '+a+': no es un archivo'},
    echo:a=>a||'',mkdir:a=>{if(a)cur()[a]={},saveFs()},touch:a=>{if(a&&cur()[a]==null)cur()[a]='',saveFs()},rm:a=>{delete cur()[a];saveFs()},
    clear:()=>{[...t.childNodes].forEach(n=>{if(n!==line)n.remove()})},history:()=>hist.map((h,i)=>(i+1)+'  '+h).join('\n'),
    theme:a=>{if(a!=='dark'&&a!=='light')return'uso: theme dark|light';S.themeMode='';S.theme=a;applySettings();return'tema '+a},
    calex:a=>{if(!a)return'uso: calex <pregunta>';openApp('calex',a);return'Preguntando a Calex…'},
    open:a=>{const id=Object.keys(APPS).find(k=>k===a||APPS[k].name.toLowerCase()===String(a).toLowerCase());if(id&&installed.has(id)){openApp(id);return''}return'open: app no instalada'},
    lock:()=>{window.__calex&&window.__calex.doLock();return''},reboot:()=>{window.__power&&window.__power('re');return''},poweroff:()=>{window.__power&&window.__power('off');return''}
  };
  out('Calex OS 1.1 — escribe "help"  ·  Tab para completar');
  inp.onkeydown=e=>{
    if(e.key==='Enter'){const v=inp.value.trim();out(`${S.user}@calexos:${'/'+path.join('/')}$ ${v}`);inp.value='';if(v){hist.push(v);hist=hist.slice(-80);store.set('thist',hist);hi=hist.length;const[c,...r]=v.split(' ');const f=cmds[c];let o;try{o=f?f(r.join(' ')):c+': comando no encontrado'}catch(x){o='error: '+x.message}if(o)out(o)}pp.textContent='/'+path.join('/')||'~';t.scrollTop=t.scrollHeight}
    else if(e.key==='ArrowUp'){hi=Math.max(0,hi-1);inp.value=hist[hi]||'';e.preventDefault()}
    else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||''}
    else if(e.key==='Tab'){e.preventDefault();const v=inp.value,parts=v.split(' ');const last=parts[parts.length-1];
      const pool=parts.length===1?Object.keys(cmds):[...Object.keys(cur()),...Object.keys(APPS).map(k=>APPS[k].name.toLowerCase())];
      const m=pool.filter(x=>x.toLowerCase().startsWith(last.toLowerCase()));if(m.length===1){parts[parts.length-1]=m[0];inp.value=parts.join(' ')+' '}else if(m.length>1)out(m.join('  '))}
    else if(e.key==='l'&&e.ctrlKey){e.preventDefault();cmds.clear()}
  };
  t.onclick=()=>inp.focus();setTimeout(()=>inp.focus(),400);
};

/* ---------- MONITOR del sistema ---------- */
APPS.monitor.build=function(w){
  const root=el('div','pad');w.body.appendChild(root);let tab='rend',hist=[];
  const fn=P=>{hist.push(P.fps);if(hist.length>90)hist.shift();if(!root.isConnected){const i=PERF.listeners.indexOf(fn);i>=0&&PERF.listeners.splice(i,1);return}if(tab==='rend')drawGraph()};
  PERF.listeners.push(fn);
  const head=()=>`<div class="tabs">${[['rend','Rendimiento'],['proc','Procesos'],['mem','Memoria y disco'],['red','Red y batería']].map(t=>`<button data-t="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('')}</div>`;
  function drawGraph(){const g=$('#g',root);if(!g)return;const c=g.getContext('2d'),W=g.width,H=g.height;c.clearRect(0,0,W,H);
    c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(0,H*i/4);c.lineTo(W,H*i/4);c.stroke()}
    const acc=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#0a84ff';c.strokeStyle=acc;c.fillStyle=acc+'33';c.lineWidth=2.5;c.beginPath();
    hist.forEach((v,i)=>{const x=i/89*W,y=H-Math.min(1,v/Math.max(PERF.hz,1))*(H-6)-3;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.lineTo((hist.length-1)/89*W,H);c.lineTo(0,H);c.fill();
    const m=$('#nums',root);if(m)m.innerHTML=`<b style="font-size:26px">${PERF.fps}</b> fps de <b>${PERF.hz} Hz</b> · ${PERF.frameMs} ms/frame · peor 1 %: ${PERF.low1} · tareas largas: ${PERF.long}`}
  async function draw(){
    root.innerHTML=`<h2>Monitor del sistema</h2>${head()}<div id="bd"></div>`;$$('[data-t]',root).forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
    const bd=$('#bd',root);
    if(tab==='rend'){bd.innerHTML=`<div class="card"><div id="nums"></div><canvas id="g" width="540" height="150" style="width:100%;height:150px;margin-top:8px"></canvas><p class="sub" style="font-size:12px;margin-top:6px">Modo: <b>${esc(PERF.mode)}</b>${PERF.reason?' ('+esc(PERF.reason)+')':''} · núcleos: ${navigator.hardwareConcurrency||'?'}</p></div>`;drawGraph()}
    else if(tab==='proc'){const L=[...wins.values()];bd.innerHTML=L.length?'':'<p class="sub">Sin procesos abiertos</p>';L.forEach(x=>{const r=el('div','row',`<span class="pic" style="background:${APPS[x.app].bg};width:38px;height:38px;border-radius:22.5%;display:grid;place-items:center;font-size:15px">${APPS[x.app].icon}</span><div class="d"><b>${esc(APPS[x.app].name)}</b><span>${x.min?'Minimizada':'En ejecución'} · espacio ${(x.ws||0)+1}</span></div>`);
        const sw=el('button','btn g','Ir');sw.onclick=()=>restore(x);const k=el('button','btn g','Cerrar');k.onclick=()=>{closeWin(x);setTimeout(draw,500)};const d=el('div');d.style.cssText='display:flex;gap:6px';d.append(sw,k);r.appendChild(d);bd.appendChild(r)})}
    else if(tab==='mem'){const m=performance.memory;let est={usage:0,quota:0};try{est=await navigator.storage.estimate()}catch(e){}
      bd.innerHTML=`<div class="card"><h4 style="color:var(--text-dim);font-size:12px;margin-bottom:6px">MEMORIA DE LA APLICACIÓN</h4>${m?`<b>${fmtB(m.usedJSHeapSize)}</b> de ${fmtB(m.jsHeapSizeLimit)}<div class="meter"><i style="width:${m.usedJSHeapSize/m.jsHeapSizeLimit*100}%"></i></div>`:'<p class="sub">Este navegador no expone la memoria.</p>'}Memoria del equipo: ${navigator.deviceMemory?navigator.deviceMemory+' GB':'no informada'}</div>
        <div class="card"><h4 style="color:var(--text-dim);font-size:12px;margin-bottom:6px">ALMACENAMIENTO</h4><b>${fmtB(est.usage||0)}</b> de ${est.quota?fmtB(est.quota):'—'}<div class="meter"><i style="width:${est.quota?est.usage/est.quota*100:0}%"></i></div></div>`}
    else{const c=navigator.connection||{},bt=PERF.batt;bd.innerHTML=`<div class="card"><h4 style="color:var(--text-dim);font-size:12px;margin-bottom:6px">RED</h4>${navigator.onLine?'En línea':'Sin conexión'} · ${esc(c.effectiveType||'?')} · ${c.downlink||'?'} Mbps · ${c.rtt||'?'} ms</div><div class="card"><h4 style="color:var(--text-dim);font-size:12px;margin-bottom:6px">BATERÍA</h4>${bt?`${Math.round(bt.level*100)}% ${bt.charging?'(cargando)':''}<div class="meter"><i style="width:${bt.level*100}%"></i></div>`:'No disponible en este dispositivo'}</div>`}
  }
  draw();
};
buildDock();
})();
