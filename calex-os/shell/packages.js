'use strict';
/* Calex OS · paquetes reales: Flathub, AUR y repositorios de Arch (vía calex-pkgd), Actualizaciones,
   apps nativas de Linux en el dock/launchpad y ventanas de sway. Sin servicio funciona en "modo navegador". */
(()=>{
const TOK=(document.querySelector('meta[name=calex-token]')||{}).content||'';
const PK={ok:false,caps:null,ups:null,inst:null};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(path,opt={}){
  const r=await fetch(path,{...opt,headers:{'x-calex-token':TOK,'content-type':'application/json',...(opt.headers||{})}});
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error((j&&j.error)||('HTTP '+r.status));return j;
}
const post=(p,b)=>api(p,{method:'POST',body:JSON.stringify(b||{})});

const css=el('style');css.textContent=`
#mdl{position:fixed;inset:0;z-index:1800;display:none;place-items:center;background:rgba(0,0,0,.35);padding:16px}
#mdl.on{display:grid;animation:fi .2s}
#mdl .m{width:min(640px,100%);max-height:86vh;overflow:auto;border-radius:24px;padding:20px;box-shadow:var(--shadow);animation:pop .45s var(--spring)}
#mdl h3{font-size:18px;margin-bottom:8px}#mdl .mact{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;align-items:center}
#mdl pre,.log{background:#0a0a0f;color:#d6ffd6;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;padding:12px;border-radius:12px;max-height:46vh;overflow:auto;white-space:pre-wrap;word-break:break-word;user-select:text}
#mdl .warn{background:rgba(255,159,10,.16);border:1px solid rgba(255,159,10,.5);border-radius:12px;padding:10px 12px;font-size:13px;margin:8px 0}
.spin{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:sp .8s linear infinite;display:inline-block}@keyframes sp{to{transform:rotate(360deg)}}
.badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#ff3b30;color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center;padding:0 5px;box-shadow:0 2px 6px rgba(0,0,0,.4);animation:pop .4s var(--spring)}
.pic{width:52px;height:52px;border-radius:13px;flex:none;display:grid;place-items:center;font-weight:700;font-size:20px;color:#fff;overflow:hidden}.pic img{width:100%;height:100%;object-fit:contain}
.tag{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:8px;background:var(--glass-strong);margin-right:5px;color:var(--text-dim)}.tag.red{background:rgba(255,59,48,.2);color:#ff6b61}
.sbar{display:flex;gap:8px;margin:8px 0}.sbar input{flex:1;height:36px;border-radius:18px;border:1px solid var(--stroke);background:var(--glass);padding:0 16px;outline:0;user-select:text}
.sec{margin:14px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--text-dim);display:flex;align-items:center;gap:8px}
.nobk{padding:26px;text-align:center}.nobk code{background:var(--glass-strong);padding:2px 6px;border-radius:6px;font-size:12px}
`;document.head.appendChild(css);

/* ---------- modal ---------- */
const mdl=el('div');mdl.id='mdl';document.body.appendChild(mdl);
function modal(html,dismiss=true){mdl.innerHTML=`<div class="m glass">${html}</div>`;mdl.classList.add('on');mdl.onpointerdown=e=>{if(dismiss&&e.target===mdl)closeModal()};return $('.m',mdl)}
function closeModal(){mdl.classList.remove('on')}

/* ---------- trabajos con log en vivo + isla ---------- */
let busy=false;
async function runJob(body,title,after){
  if(busy){notify('Ocupado','Hay otra operación en curso','⏳');return false}
  let id;try{id=(await post('/api/jobs',body)).id}catch(e){notify('No se pudo iniciar',e.message,'⚠️');return false}
  busy=true;
  const m=modal(`<h3>${esc(title)}</h3><pre class="log"></pre><div class="mact"><span class="spin" id="sp"></span><button class="btn g" id="hide">Ocultar</button></div>`,false);
  const log=$('.log',m);$('#hide',m).onclick=closeModal;
  island.start('pkg',{compact:()=>`<span class="spin"></span><span class="lbl">${esc(title.slice(0,24))}</span>`,expand:()=>`<div class="lbl">${esc(title)}</div><div class="dim">Trabajando…</div>`});
  let since=0,status='running';
  while(status==='queued'||status==='running'){
    await sleep(600);
    try{const j=await api(`/api/jobs/${id}?since=${since}`);since=j.next;status=j.status;
      if(j.lines.length){log.textContent+=j.lines.join('\n')+'\n';log.scrollTop=log.scrollHeight}}catch(e){status='error';log.textContent+='\n'+e.message;break}
  }
  busy=false;island.stop('pkg');const sp=$('#sp',m);if(sp)sp.remove();
  const hb=$('#hide',m);if(hb)hb.textContent='Cerrar';
  island.flash((status==='done'?'✓ ':'⚠️ ')+title.slice(0,24));
  notify(status==='done'?'Listo':'Falló',title,status==='done'?'✓':'⚠️');
  PK.inst=null;if(after)after(status);return status==='done';
}

/* ---------- estado de instaladas ---------- */
async function loadInstalled(){if(!PK.ok)return{flatpak:[],pacman:[],aur:[]};if(!PK.inst){try{PK.inst=await api('/api/installed')}catch(e){PK.inst={flatpak:[],pacman:[],aur:[]}}}return PK.inst}
const isInst=(src,id)=>!!(PK.inst&&(PK.inst[src]||[]).some(p=>p.id===id));

/* ---------- Store con pestañas ---------- */
const _store=APPS.store.build;
const SUG={flatpak:['Firefox','VLC','GIMP','Steam','Discord','OBS Studio','Spotify','Visual Studio Code','LibreOffice','Telegram'],aur:['yay','visual-studio-code-bin','spotify','google-chrome','discord','neofetch'],pacman:['firefox','vlc','git','htop','neovim','gimp']};
const NAMES={flatpak:'Flathub',aur:'AUR',pacman:'Sistema'};
function noBackend(){return `<div class="nobk"><div style="font-size:42px">🔌</div><h2>Modo navegador</h2><p class="sub">Los paquetes reales (Flatpak, AUR, Arch) necesitan el servicio <code>calex-pkgd</code>, que viene con Calex OS instalado. Aquí solo funciona el catálogo integrado.</p><p class="sub" style="font-size:12px">Para probarlo: <code>node daemon/calex-pkgd.mjs</code> y abre <code>http://127.0.0.1:8800</code>.</p></div>`}

APPS.store.build=function(w){
  let tab='pop',q='';
  const root=el('div','');root.style.cssText='display:flex;flex-direction:column;height:100%';w.body.appendChild(root);
  const head=el('div','pad');head.style.cssText='padding-bottom:0;flex:none';root.appendChild(head);
  const body=el('div','');body.style.cssText='flex:1;overflow:auto;position:relative;min-height:0';root.appendChild(body);
  const tabs=[['pop','Populares'],['calex','Calex'],['flatpak','Flathub'],['aur','AUR'],['pacman','Sistema'],['inst','Instaladas']];
  function drawHead(){
    head.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><h2 style="flex:1;margin:0">Calex Store</h2><button class="btn g" id="upd">&#8635; Buscar actualizaciones${PK.ups&&PK.ups.total?` <b>(${PK.ups.total})</b>`:''}</button></div>
      <div class="tabs">${tabs.map(t=>`<button data-t="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('')}</div>`;
    $$('[data-t]',head).forEach(b=>b.onclick=()=>{tab=b.dataset.t;q='';drawHead();drawBody()});
    $('#upd',head).onclick=()=>openApp('updates','check');
  }
  async function drawBody(){
    body.innerHTML='';
    if(tab==='pop'){body.style.padding='0';window.__popTab(body,w);return}
    if(tab==='calex'){const inner={body,el:w.el};body.style.padding='0';_store(inner);return}
    if(!PK.ok){body.innerHTML=noBackend();return}
    if(tab==='inst')return drawInst();
    const src=tab,box=el('div','pad');body.appendChild(box);
    const c=PK.caps;if((src==='flatpak'&&!c.flatpak)||(src==='aur'&&!c.aur)||(src==='pacman'&&!c.pacman)){box.innerHTML=`<div class="nobk"><h2>${NAMES[src]} no disponible</h2><p class="sub">${src==='aur'?'Falta paru o yay (los instala install-arch.sh).':src==='pacman'?'Este sistema no usa pacman.':'Falta Flatpak.'}</p></div>`;return}
    box.innerHTML=`<p class="sub">${src==='flatpak'?'Apps de Flathub, aisladas y sin permisos de administrador.':src==='aur'?'Paquetes de la comunidad. <b>Revisa siempre el PKGBUILD</b>: se compila en tu equipo.':'Repositorios oficiales del sistema (base Arch Linux).'}</p>
      <div class="sbar"><input id="q" placeholder="Buscar en ${NAMES[src]}" value="${esc(q)}"><button class="btn" id="go">Buscar</button></div>
      <div class="chips" id="sg">${SUG[src].map(s=>`<button>${esc(s)}</button>`).join('')}</div><div id="res"></div>`;
    const res=$('#res',box);
    const go=async()=>{q=$('#q',box).value.trim();if(!q)return;res.innerHTML='<p class="sub">Buscando…</p>';await loadInstalled();
      try{const r=await api(`/api/search?src=${src}&q=${encodeURIComponent(q)}`);res.innerHTML='';if(!r.results.length)res.innerHTML='<p class="sub">Sin resultados.</p>';r.results.forEach(p=>res.appendChild(pkgRow(p,go)))}
      catch(e){res.innerHTML=`<p class="sub">${esc(e.message)}</p>`}};
    $('#go',box).onclick=go;$('#q',box).onkeydown=e=>{if(e.key==='Enter')go()};
    $$('#sg button',box).forEach(b=>b.onclick=()=>{$('#q',box).value=b.textContent;go()});
    if(q)go();
  }
  function pkgRow(p,refresh){
    const col=`hsl(${[...p.id].reduce((a,c)=>a+c.charCodeAt(0),0)%360} 55% 45%)`;
    const ins=p.installed||isInst(p.src,p.id);
    const r=el('div','row',`<div class="pic" style="background:${col}">${p.icon?`<img src="${esc(p.icon)}" alt="" loading="lazy" onerror="this.remove()">`:esc((p.name||'?')[0].toUpperCase())}</div>
      <div class="d"><b>${esc(p.name)}</b><span>${esc((p.desc||'').slice(0,110))}</span>
      <span style="display:block;margin-top:3px">${p.version?`<span class="tag">${esc(p.version)}</span>`:''}${p.repo?`<span class="tag">${esc(p.repo)}</span>`:''}${p.votes!=null?`<span class="tag">&#9733; ${p.votes}</span><span class="tag">${esc(p.maintainer)}</span>`:''}${p.outdated?'<span class="tag red">desactualizado</span>':''}</span></div>`);
    const act=el('div','');act.style.cssText='display:flex;gap:6px';r.appendChild(act);
    if(ins){
      if(p.src==='flatpak'){const o=el('button','btn','Abrir');o.onclick=()=>launchId(p.id+'.desktop',p.name);act.appendChild(o)}
      const x=el('button','btn g','Quitar');x.onclick=()=>{if(confirm('¿Quitar '+p.name+'?'))runJob({kind:'remove',src:p.src,id:p.id},'Quitar '+p.name,()=>refresh&&refresh())};act.appendChild(x);
    }else{
      const b=el('button','btn','Instalar');b.onclick=()=>p.src==='aur'?aurReview(p,refresh):runJob({kind:'install',src:p.src,id:p.id},'Instalar '+p.name,()=>refresh&&refresh());act.appendChild(b);
    }
    return r;
  }
  async function drawInst(){
    PK.inst=null;const i=await loadInstalled();const box=el('div','pad');body.appendChild(box);
    const sec=(t,l)=>l.length?`<div class="sec">${t} (${l.length})</div>`:'';box.innerHTML='';
    [['Flatpak',i.flatpak],['AUR',i.aur],['Arch (explícitos)',i.pacman]].forEach(([t,l])=>{box.insertAdjacentHTML('beforeend',sec(t,l));l.forEach(p=>box.appendChild(pkgRow({...p,desc:'Instalada',installed:true},drawInst)))});
    if(!i.flatpak.length&&!i.aur.length&&!i.pacman.length)box.innerHTML='<p class="sub">Aún no hay paquetes instalados.</p>';
  }
  drawHead();drawBody();
  PK.init.then(()=>{if(tab!=='calex'&&tab!=='pop')drawBody()});
};

/* ---------- revisión de PKGBUILD (AUR) ---------- */
async function aurReview(p,after){
  const m=modal('<h3>Cargando PKGBUILD…</h3>');
  let pk;try{pk=await api('/api/aur/pkgbuild?name='+encodeURIComponent(p.id))}catch(e){m.innerHTML=`<h3>No se pudo leer el PKGBUILD</h3><p class="sub">${esc(e.message)}</p><div class="mact"><button class="btn g" id="c">Cerrar</button></div>`;$('#c',m).onclick=closeModal;return}
  m.innerHTML=`<h3>Revisar ${esc(p.id)} (AUR)</h3>
    <div class="warn">Los paquetes AUR los sube cualquiera y <b>se compilan y ejecutan en tu equipo</b>. Lee el PKGBUILD: mira las fuentes (<code>source=</code>), los <code>sha256sums</code> y que no ejecute nada raro. Autor: ${esc(p.maintainer||'?')}${p.outdated?' · <b>marcado como desactualizado</b>':''}.</div>
    <pre>${esc(pk.text)}</pre>
    <label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:13px"><input type="checkbox" id="ok"> He revisado el PKGBUILD y confío en este paquete</label>
    <div class="mact"><span class="sub" style="margin:0;font-size:11px;flex:1">sha256 ${pk.sha.slice(0,12)}…</span><button class="btn g" id="c">Cancelar</button><button class="btn" id="i" disabled>Instalar</button></div>`;
  $('#c',m).onclick=closeModal;$('#ok',m).onchange=e=>$('#i',m).disabled=!e.target.checked;
  $('#i',m).onclick=()=>{closeModal();runJob({kind:'install',src:'aur',id:p.id,confirmAur:true,pkgbuildSha:pk.sha},'Instalar '+p.id+' (AUR)',()=>after&&after())};
}

/* ---------- Actualizaciones ---------- */
reg({id:'updates',name:'Actualizaciones',icon:'&#8635;',bg:grad('#34c759','#0a8f3c'),cat:'Sistema',desc:'Busca e instala actualizaciones de Calex OS, Arch, Flatpak y AUR',size:'Núcleo',core:1,w:620,h:560,
  build(w,arg){
    const root=el('div','pad');w.body.appendChild(root);
    const when=()=>PK.ups?new Date(PK.ups.at).toLocaleString('es'):'nunca';
    function draw(){
      const u=PK.ups;
      root.innerHTML=`<div style="display:flex;align-items:center;gap:12px"><div class="pic" style="background:${BG.green};width:60px;height:60px;font-size:30px">&#8635;</div><div style="flex:1"><h2 style="margin:0">Actualizaciones</h2><p class="sub" style="margin:0">Calex OS ${esc(PK.caps?PK.caps.version:'1.1.0')}${PK.caps?' · '+esc(PK.caps.os):' · modo navegador'} · última búsqueda: ${when()}</p></div></div>
        <div style="display:flex;gap:8px;margin:14px 0"><button class="btn" id="chk">&#8635; Buscar actualizaciones</button>${u&&(u.flatpak.length+u.pacman.length)?'<button class="btn g" id="all">Actualizar sistema y Flatpak</button>':''}</div><div id="out"></div>`;
      $('#chk',root).onclick=check;const a=$('#all',root);if(a)a.onclick=()=>{if(confirm('Se actualizará Arch (pacman -Syu) y Flatpak. ¿Continuar?'))runJob({kind:'update-all'},'Actualizar el sistema',()=>check())};
      const out=$('#out',root);
      if(!PK.ok){out.innerHTML=noBackend();return}
      if(!u){out.innerHTML='<p class="sub">Pulsa «Buscar actualizaciones» para comprobar Calex OS, Arch, Flatpak y AUR.</p>';return}
      const total=u.flatpak.length+u.pacman.length+u.aur.length+(u.os&&u.os.behind?1:0);
      if(!total&&!u.errors.length)out.innerHTML='<div class="card" style="text-align:center;padding:26px"><div style="font-size:40px">&#9989;</div><b>Todo está al día</b></div>';
      if(u.os){const o=u.os;out.insertAdjacentHTML('beforeend',`<div class="sec">Calex OS</div>`);
        const r=el('div','row',`<div class="d"><b>${o.configured?(o.error?'No se pudo consultar':o.behind?'Hay una versión nueva':'Calex OS está al día'):'Actualización automática no configurada'}</b><span>${esc(o.error||o.reason||(o.behind?o.changes.join(' · '):'Versión '+o.current))}</span></div>`);
        if(o.behind){const b=el('button','btn','Actualizar');b.onclick=()=>runJob({kind:'self-update'},'Actualizar Calex OS',s=>{if(s==='done'&&confirm('Calex OS se actualizó. ¿Recargar ahora?'))location.reload()});r.appendChild(b)}out.appendChild(r)}
      const list=(t,l,src)=>{if(!l.length)return;out.insertAdjacentHTML('beforeend',`<div class="sec">${t} (${l.length})</div>`);l.forEach(p=>{
        const r=el('div','row',`<div class="d"><b>${esc(p.name||p.id)}</b><span>${p.from?esc(p.from)+' → ':''}${esc(p.to||'')}</span></div>`);
        if(src==='aur'){const b=el('button','btn g','Revisar y actualizar');b.onclick=()=>aurReview({id:p.id,maintainer:'?'},check);r.appendChild(b)}
        else if(src==='flatpak'){const b=el('button','btn g','Actualizar');b.onclick=()=>runJob({kind:'update',src:'flatpak',id:p.id},'Actualizar '+p.name,check);r.appendChild(b)}
        out.appendChild(r)})};
      list('Arch',u.pacman,'pacman');list('Flatpak',u.flatpak,'flatpak');list('AUR',u.aur,'aur');
      if(u.errors.length)out.insertAdjacentHTML('beforeend',`<div class="warn" style="background:rgba(255,159,10,.14);border-radius:12px;padding:10px;font-size:12px;margin-top:10px">${u.errors.map(esc).join('<br>')}</div>`);
    }
    async function check(){
      const b=$('#chk',root);if(b){b.disabled=true;b.innerHTML='<span class="spin"></span> Buscando…'}
      await PK.init;
      if(PK.ok){await checkUpdates(true)}else{PK.ups=null}
      draw();
    }
    w.onarg=a=>{if(a==='check')check()};
    draw();if(arg==='check'||(PK.ok&&!PK.ups))check();
  }});
installed.add('updates');

async function checkUpdates(manual){
  if(!PK.ok)return null;
  try{const u=await api('/api/updates');u.at=Date.now();u.total=u.flatpak.length+u.pacman.length+u.aur.length+(u.os&&u.os.behind?1:0);PK.ups=u;paintBadge();
    if(u.total&&!manual)notify('Actualizaciones disponibles',u.total===1?'1 actualización lista':u.total+' actualizaciones listas','⬆️');return u}
  catch(e){if(manual)notify('No se pudo buscar',e.message,'⚠️');return null}
}
function paintBadge(){const d=$('.di[data-id="updates"]');if(!d)return;const o=$('.badge',d);if(o)o.remove();if(PK.ups&&PK.ups.total)d.appendChild(el('span','badge',String(PK.ups.total)))}
const _bd=buildDock;buildDock=function(){_bd();paintBadge()};

/* ---------- apps nativas + ventanas (sway) ---------- */
const natives=new Map();let extKey='';
async function launchId(did,name){
  const nat=[...natives.values()].find(n=>n.did===did);
  if(nat)return nat.app.launch();
  try{await post('/api/launch',{id:did});island.flash('🚀 Abriendo '+(name||did).slice(0,18))}catch(e){notify('No se pudo abrir',e.message,'⚠️')}
}
const matchWin=(wn,n)=>n.did.replace(/\.desktop$/,'').toLowerCase()===String(wn.app).toLowerCase()||n.name.toLowerCase()===String(wn.app).toLowerCase()||n.name.toLowerCase()===String(wn.title).toLowerCase();
let lastWins=[];
async function loadNative(){
  if(!PK.ok||!PK.caps.gio)return;
  let r;try{r=await api('/api/apps')}catch(e){return}
  const hue=s=>[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
  await Promise.allSettled(r.apps.slice(0,150).map(async a=>{
    let ic=String(a.name[0]||'?').toUpperCase(),bg=`linear-gradient(145deg,hsl(${hue(a.id)} 60% 55%),hsl(${hue(a.id)+30} 60% 38%))`;
    if(a.icon){try{const b=await fetch('/api/icon/'+encodeURIComponent(a.id),{headers:{'x-calex-token':TOK}});if(b.ok){const u=URL.createObjectURL(await b.blob());ic=`<img src="${u}" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:inherit">`;bg='var(--glass-strong)'}}catch(e){}}
    const id='native:'+a.id,app={id,name:a.name,icon:ic,bg,cat:'Linux',desc:a.comment||'App de Linux',size:'Nativa',native:1,
      launch(){const w=lastWins.find(x=>matchWin(x,{did:a.id,name:a.name}));if(w)post('/api/window/focus',{con:w.con}).catch(()=>{});else launchId(a.id,a.name)}};
    app.cats=a.cats;reg(app);installed.add(id);natives.set(id,{did:a.id,name:a.name,app});
  }));
  const ins=natives.get('native:calex-installer.desktop');
  if(ins){ins.app.icon='\ud83d\udcbf';ins.app.bg=BG.blue;if(!pinned.includes(ins.app.id))pinned.unshift(ins.app.id);setTimeout(()=>{notify('Modo live','Estás probando Calex OS desde el USB. Pulsa «Instalar Calex OS» en el dock para instalarlo en el disco.','\ud83d\udcbf');island.flash('\ud83d\udcbf Instalar Calex OS')},5000)}
  buildDock();pollWins();setInterval(pollWins,2000);
}
async function pollWins(){
  if(!PK.caps||!(PK.caps.sway||PK.caps.hypr)||document.hidden)return;
  let r;try{r=await api('/api/windows')}catch(e){return}
  lastWins=r.windows;const ids=[];
  r.windows.forEach(wn=>{const n=[...natives.values()].find(x=>matchWin(wn,x));
    if(n)ids.push(n.app.id);else{const id='ext:'+wn.app;if(!APPS[id])reg({id,name:wn.title||wn.app,icon:String((wn.app||'?')[0]).toUpperCase(),bg:BG.dark,cat:'Linux',desc:'Ventana',size:'',native:1,launch(){const x=lastWins.find(y=>y.app===wn.app);x&&post('/api/window/focus',{con:x.con}).catch(()=>{})}});ids.push(id);installed.add(id)}});
  const k=ids.join('|');if(k!==extKey){extKey=k;window.__ext=ids;buildDock()}
}

/* ---------- ajustes: actualizaciones automáticas y energía ---------- */
if(S.autoUpd==null)S.autoUpd=true;
const _st=APPS.settings.build;
APPS.settings.build=function(w){_st(w);const root=$('.set',w.body),last=root.querySelector('label:last-of-type');
  const add=h=>{const l=el('label','',h);root.insertBefore(l,last);return l};
  const a=add(`Buscar actualizaciones automáticamente <input type="checkbox" ${S.autoUpd?'checked':''}>`);$('input',a).onchange=e=>{S.autoUpd=e.target.checked;store.set('settings',S)};
  add(`Actualizaciones <button class="btn g" id="gu">Buscar ahora</button>`);$('#gu',root).onclick=()=>openApp('updates','check');
  if(PK.ok){const p=add(`Energía <span><button class="btn g" data-p="suspend">Suspender</button> <button class="btn g" data-p="reboot">Reiniciar</button> <button class="btn g" data-p="poweroff">Apagar</button></span>`);
    $$('[data-p]',p).forEach(b=>b.onclick=()=>{if(confirm('¿'+b.textContent+' el equipo?'))post('/api/power',{action:b.dataset.p}).catch(e=>notify('Energía',e.message,'⚠️'))})}
};

/* ---------- arranque ---------- */
window.PKAPI={api,post,sleep,PK,runJob,launchId};
PK.init=(async()=>{if(!TOK||location.protocol==='file:')return;try{PK.caps=await api('/api/caps');PK.ok=true;window.PK=PK}catch(e){}})();
PK.init.then(()=>{
  if(!PK.ok)return;
  loadNative();
  if(S.autoUpd){setTimeout(()=>checkUpdates(false),15000);setInterval(()=>S.autoUpd&&checkUpdates(false),6*3600*1000)}
});
if(!store.get('v4',false)){pinned.splice(Math.max(0,pinned.indexOf('settings')),0,'updates');saveApps();store.set('v4',true)}
buildDock();
})();
