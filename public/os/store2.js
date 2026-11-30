'use strict';
/* Calex OS · pestaña «Populares» de la Calex Store: apps famosas del día a día.
   - Sistema instalado (con servicio): versión nativa por Flatpak si existe; si no, app web en su propia ventana (Chromium --app).
   - Navegador / móvil: app web en una ventana o pestaña nueva (las webs grandes no se pueden incrustar en un iframe). */
(()=>{
const CAT=window.CATALOG||[];
const byId=Object.fromEntries(CAT.map(a=>[a.id,a]));
const CATS=['Todo',...new Set(CAT.map(a=>a.cat))];
const KEY='capps';let added=store.get(KEY,[]);

/* ---------- abrir una app web ---------- */
async function openWeb(a){
  if(window.PK&&PK.ok&&window.PKAPI){
    try{await PKAPI.post('/api/openurl',{url:a.web});island.flash('🚀 '+a.name);return}catch(e){}
  }
  const w=window.open(a.web,'_blank','noopener,noreferrer');
  if(!w)notify(a.name,'El navegador bloqueó la ventana: permite ventanas emergentes para abrirla','⚠️');
  else island.flash('🚀 '+a.name);
}
function iconHTML(a){return `<span style="font-weight:800;font-size:${a.mono.length>1?'.55em':'.8em'};color:${isLight(a.color)?'#111':'#fff'};letter-spacing:-.02em">${esc(a.mono)}</span>`}
function isLight(c){const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return (r*299+g*587+b*114)/1000>170}
function regApp(a){
  const id='cat:'+a.id;if(APPS[id])return id;
  reg({id,name:a.name,icon:iconHTML(a),bg:`linear-gradient(145deg,${a.color},${shade(a.color,-28)})`,cat:a.cat,desc:a.desc,size:'App',native:1,
    launch(){if(a.id==='calexai')return openApp('calex');if(a.web)openWeb(a);else notify(a.name,'Instálala desde la pestaña Populares (versión nativa del sistema)','ℹ️')}});
  return id;
}
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=x=>Math.max(0,Math.min(255,Math.round(x+(p/100)*255)));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
function addToLauncher(a){
  const id=regApp(a);installed.add(id);if(!pinned.includes(id)&&pinned.length<14)pinned.push(id);saveApps();
  if(!added.includes(a.id)){added.push(a.id);store.set(KEY,added)}
  buildDock();
}
function removeFromLauncher(a){const id='cat:'+a.id;installed.delete(id);pinned=pinned.filter(x=>x!==id);saveApps();added=added.filter(x=>x!==a.id);store.set(KEY,added);buildDock()}
// al arrancar: recuperar las apps ya añadidas
added.forEach(i=>{const a=byId[i];if(a){regApp(a);installed.add('cat:'+i)}});

/* ---------- pestaña Populares ---------- */
window.__popTab=function(body,w,refresh){
  let q='',cat='Todo';const root=el('div','pad');body.appendChild(root);
  const real=()=>window.PK&&PK.ok&&PK.caps&&PK.caps.flatpak;
  async function draw(){
    const inst=window.PK&&PK.inst?PK.inst.flatpak.map(p=>p.id):[];
    root.innerHTML=`<p class="sub" style="margin-bottom:8px">Las apps de todos los días en un solo sitio. ${real()?'Con <b>Instalar</b> se instala la versión nativa del sistema.':'Se abren como apps web (en una ventana o pestaña nueva).'}</p>
      <div class="sbar"><input id="pq" placeholder="Buscar entre ${CAT.length} apps (WhatsApp, Spotify, Chrome…)" value="${esc(q)}"></div>
      <div class="tabs" style="flex-wrap:wrap">${CATS.map(c=>`<button data-c="${esc(c)}" class="${c===cat?'on':''}">${esc(c)}</button>`).join('')}</div><div id="pl"></div>`;
    const L=q.toLowerCase();
    const list=CAT.filter(a=>(cat==='Todo'||a.cat===cat)&&(!L||(a.name+' '+a.desc+' '+a.cat).toLowerCase().includes(L)));
    const pl=$('#pl',root);if(!list.length)pl.innerHTML='<p class="sub">Sin resultados.</p>';
    let lastCat='';
    list.forEach(a=>{
      if(cat==='Todo'&&!L&&a.cat!==lastCat){pl.insertAdjacentHTML('beforeend',`<div class="sec">${esc(a.cat)}</div>`);lastCat=a.cat}
      const isIn=added.includes(a.id)||inst.includes(a.flatpak);
      const r=el('div','row',`<div class="pic" style="background:linear-gradient(145deg,${a.color},${shade(a.color,-28)});font-size:22px">${iconHTML(a)}</div><div class="d"><b>${esc(a.name)}</b><span>${esc(a.desc)}${a.flatpak&&real()?' · <b style="color:var(--accent)">nativa</b>':a.web?' · web':''}</span></div>`);
      const act=el('div','');act.style.cssText='display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end';r.appendChild(act);
      const btn=(t,cls,fn)=>{const b=el('button','btn '+cls,t);b.onclick=fn;act.appendChild(b);return b};
      if(a.id==='calexai'){btn('Abrir','',()=>openApp('calex'))}
      else if(real()&&a.flatpak){
        if(inst.includes(a.flatpak)){btn('Abrir','',()=>PKAPI.launchId(a.flatpak+'.desktop',a.name));btn('Quitar','g',()=>{if(confirm('¿Quitar '+a.name+'?'))PKAPI.runJob({kind:'remove',src:'flatpak',id:a.flatpak},'Quitar '+a.name,()=>{PK.inst=null;draw()})})}
        else{btn('Instalar','',()=>PKAPI.runJob({kind:'install',src:'flatpak',id:a.flatpak},'Instalar '+a.name,()=>{PK.inst=null;loadInst().then(draw)}));if(a.web)btn('Web','g',()=>openWeb(a))}
      }else if(a.web){
        if(added.includes(a.id)){btn('Abrir','',()=>openWeb(a));btn('Quitar','g',()=>{removeFromLauncher(a);draw()})}
        else btn('Añadir','',()=>{addToLauncher(a);notify(a.name,'Añadida al lanzador','✓');draw()});
      }else{const b=btn('Solo en el sistema instalado','g',()=>notify(a.name,'Está en el ISO de Calex OS: se instala con Flatpak','ℹ️'));b.style.fontSize='11px'}
      pl.appendChild(r);
    });
    $$('[data-c]',root).forEach(b=>b.onclick=()=>{cat=b.dataset.c;draw()});
    const pq=$('#pq',root);pq.oninput=()=>{q=pq.value;const pos=pq.selectionStart;draw();const n=$('#pq',root);n.focus();n.setSelectionRange(pos,pos)};
  }
  async function loadInst(){if(real()&&window.PKAPI){try{PK.inst=await PKAPI.api('/api/installed')}catch(e){}}}
  loadInst().then(draw);draw();
};
})();
