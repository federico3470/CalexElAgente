'use strict';
/* Calex OS · asistente de instalación (solo en el USB/ISO "live"). Llama a calex-install mediante calex-pkgd. */
(()=>{
const {api,post,sleep,PK}=window.PKAPI||{};
if(!api)return;
const fmt=b=>b>=1e12?(b/1e12).toFixed(1)+' TB':Math.round(b/1e9)+' GB';
const KEYMAPS=[['es','Español (España)'],['la-latin1','Español (Latinoamérica)'],['us','Inglés (EE. UU.)'],['uk','Inglés (Reino Unido)'],['fr','Francés'],['de','Alemán'],['it','Italiano'],['pt-latin9','Portugués'],['br-abnt2','Portugués (Brasil)']];
const STAGES=['Comprobaciones','Disco de destino','Datos del sistema','Particionando','Instalando el sistema base','Configurando','Instalando el escritorio Calex','Instalando el cargador de arranque'];
const strip=s=>s.replace(/\x1b\[[0-9;]*m/g,'');

reg({id:'installer',name:'Instalar Calex OS',icon:'&#128191;',bg:BG.blue,cat:'Sistema',desc:'Instala Calex OS en el disco',size:'Núcleo',core:1,w:800,h:600,
  build(w){
    const root=el('div','');root.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column';w.body.appendChild(root);
    const st={step:0,info:null,disk:null,pass:'',pass2:'',host:'calexos',tz:'Europe/Madrid',keymap:'es',confirm:''};
    let installing=false;
    const body=el('div','pad');body.style.cssText='flex:1;overflow:auto';const foot=el('div','');foot.style.cssText='display:flex;gap:10px;justify-content:flex-end;padding:12px 18px;border-top:1px solid var(--stroke);align-items:center';
    root.append(body,foot);
    const dots=()=>`<div style="display:flex;gap:6px;justify-content:center;margin-bottom:14px">${[0,1,2,3].map(i=>`<i style="width:${i===st.step?22:7}px;height:7px;border-radius:4px;background:${i<=st.step?'var(--accent)':'var(--glass-strong)'};transition:.4s var(--spring)"></i>`).join('')}</div>`;
    const buttons=(back,next,nextLabel='Continuar',nextDisabled=false)=>{foot.innerHTML='';
      if(back){const b=el('button','btn g','Atrás');b.onclick=back;foot.appendChild(b)}
      const sp=el('span','');sp.style.flex='1';foot.insertBefore(sp,foot.firstChild);
      if(next){const n=el('button','btn',nextLabel);n.disabled=nextDisabled;n.id='nx';n.onclick=next;foot.appendChild(n)}};
    const go=n=>{st.step=n;draw()};

    async function loadInfo(){
      body.innerHTML='<div style="text-align:center;padding:60px 0"><div class="spin" style="width:28px;height:28px;border-width:3px"></div><p class="sub" style="margin-top:14px">Comprobando tu equipo…</p></div>';
      try{st.info=await api('/api/install/info')}catch(e){st.info={live:false,ram:0,online:false,disks:[],timezones:[],uefi:false,err:e.message}}
      const tzl=st.info.timezones||[];let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
      if(tz&&tzl.includes(tz))st.tz=tz;draw();
    }
    function draw(){
      const i=st.info;
      if(!i){loadInfo();return}
      if(st.step===0){
        const ok=(c,t)=>`<div style="display:flex;gap:10px;align-items:center;padding:7px 0;font-size:14px"><span style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:13px;color:#fff;background:${c?'#30d158':'#ff9f0a'}">${c?'&#10003;':'!'}</span>${t}</div>`;
        const good=i.ram>=1500&&i.online&&i.disks.length>0;
        body.innerHTML=`<div style="text-align:center;padding:10px 0 14px"><img src="logo.svg" style="width:96px;filter:drop-shadow(0 10px 24px rgba(0,0,0,.4))"><h2 style="font-size:28px;margin:12px 0 4px">Bienvenido a Calex OS</h2><p class="sub" style="max-width:440px;margin:0 auto">Puedes <b>probarlo sin instalar</b> o instalarlo en este equipo. La instalación tarda unos 15–30 minutos.</p></div>
          <div class="card" style="max-width:460px;margin:8px auto">${ok(i.ram>=1500,`Memoria: <b>${i.ram>=1024?(i.ram/1024).toFixed(1)+' GB':i.ram+' MB'}</b> ${i.ram>=1500?'':'(mínimo 2 GB)'}`)}${ok(i.online,`Internet: <b>${i.online?'conectado':'sin conexión'}</b> ${i.online?'':'(conecta el cable o el Wi-Fi)'}`)}${ok(i.disks.length>0,`Discos encontrados: <b>${i.disks.length}</b>`)}${ok(true,`Arranque: <b>${i.uefi?'UEFI':'BIOS (Legacy)'}</b>`)}</div>`;
        foot.innerHTML='';const t=el('button','btn g','Seguir probando');t.onclick=()=>closeWin(w);const sp=el('span','');sp.style.flex='1';const n=el('button','btn','Instalar en este equipo');n.disabled=!good;n.onclick=()=>go(1);if(!good){const r=el('button','btn g','Reintentar');r.onclick=()=>{st.info=null;draw()};foot.append(t,sp,r)}else foot.append(t,sp);foot.appendChild(n);
      }else if(st.step===1){
        body.innerHTML=`${dots()}<h2>¿Dónde instalar?</h2><p class="sub">Elige el disco. <b style="color:#ff6b61">Se borrará todo su contenido.</b></p><div id="dl"></div>`;
        i.disks.forEach(d=>{const r=el('label','row',`<input type="radio" name="d" ${st.disk===d.path?'checked':''} style="accent-color:var(--accent);width:18px;height:18px"><div class="pic" style="background:${BG.dark};font-size:22px">&#128190;</div><div class="d"><b>${esc(d.model)}</b><span>${esc(d.path)} · ${fmt(d.size)}${d.tran?' · '+esc(d.tran.toUpperCase()):''}${d.removable?' · extraíble':''}</span></div>`);
          r.style.cursor='pointer';r.onclick=()=>{st.disk=d.path;buttons(()=>go(0),()=>go(2),'Continuar',false);$$('input',body).forEach(x=>x.checked=false);$('input',r).checked=true};$('#dl',body).appendChild(r)});
        buttons(()=>go(0),()=>go(2),'Continuar',!st.disk);
      }else if(st.step===2){
        const tzo=(i.timezones.length?i.timezones:['Europe/Madrid','America/Mexico_City','America/Argentina/Buenos_Aires','America/Bogota','America/Santiago']).map(z=>`<option ${z===st.tz?'selected':''}>${esc(z)}</option>`).join('');
        const inp='style="background:var(--glass);border:1px solid var(--stroke);border-radius:10px;padding:8px 10px;color:inherit;outline:0;width:260px;user-select:text"';
        body.innerHTML=`${dots()}<h2>Tu cuenta</h2><p class="sub">Tu usuario será <b>calex</b>. Elige una contraseña.</p><div class="set">
          <label>Contraseña <input type="password" id="p1" ${inp} value="${esc(st.pass)}"></label>
          <label>Repetir contraseña <input type="password" id="p2" ${inp} value="${esc(st.pass2)}"></label>
          <label>Nombre del equipo <input type="text" id="h" ${inp} value="${esc(st.host)}"></label>
          <label>Zona horaria <select id="z" ${inp}>${tzo}</select></label>
          <label>Teclado <select id="k" ${inp}>${KEYMAPS.map(k=>`<option value="${k[0]}" ${k[0]===st.keymap?'selected':''}>${k[1]}</option>`).join('')}</select></label></div><p id="msg" class="sub" style="color:#ff6b61;margin-top:10px;min-height:18px"></p>`;
        const val=()=>{st.pass=$('#p1',body).value;st.pass2=$('#p2',body).value;st.host=$('#h',body).value.trim().toLowerCase();st.tz=$('#z',body).value;st.keymap=$('#k',body).value;
          const m=!st.pass?'Escribe una contraseña.':st.pass!==st.pass2?'Las contraseñas no coinciden.':!/^[a-z0-9][a-z0-9-]{0,39}$/.test(st.host)?'Nombre del equipo: solo minúsculas, números y guiones.':'';
          $('#msg',body).textContent=(st.pass2||st.host!=='calexos')&&m?m:'';buttons(()=>go(1),()=>go(3),'Continuar',!!m)};
        $$('input,select',body).forEach(x=>x.oninput=val);val();
      }else if(st.step===3){
        const d=i.disks.find(x=>x.path===st.disk)||{model:'',size:0};
        body.innerHTML=`${dots()}<h2>Confirmar</h2><div class="card"><div style="display:grid;grid-template-columns:140px 1fr;gap:6px 10px;font-size:14px"><span class="sub" style="margin:0">Disco</span><b>${esc(d.model)} · ${esc(st.disk)} · ${fmt(d.size)}</b><span class="sub" style="margin:0">Usuario</span><b>calex</b><span class="sub" style="margin:0">Equipo</span><b>${esc(st.host)}</b><span class="sub" style="margin:0">Zona horaria</span><b>${esc(st.tz)}</b><span class="sub" style="margin:0">Teclado</span><b>${esc(st.keymap)}</b></div></div>
          <div class="warn" style="background:rgba(255,59,48,.14);border:1px solid rgba(255,59,48,.5);border-radius:12px;padding:12px;font-size:13px;margin:12px 0">&#9888;&#65039; <b>Se borrará TODO el contenido de ${esc(st.disk)}</b> y no se puede deshacer. Haz copia de lo importante antes.</div>
          <label style="font-size:14px">Escribe <b>BORRAR</b> para confirmar: <input id="c" autocomplete="off" style="margin-left:8px;background:var(--glass);border:1px solid var(--stroke);border-radius:10px;padding:8px 10px;color:inherit;outline:0;width:140px;user-select:text" value="${esc(st.confirm)}"></label>`;
        const val=()=>{st.confirm=$('#c',body).value.trim();buttons(()=>go(2),start,'Instalar ahora',st.confirm!=='BORRAR')};$('#c',body).oninput=val;val();
      }
    }

    async function start(){
      installing=true;st.step=4;
      body.innerHTML=`<h2>Instalando Calex OS…</h2><p class="sub" id="stg">Preparando…</p><div class="bar2"><i id="pb" style="width:2%"></i></div><pre class="log" id="lg" style="max-height:300px"></pre>`;foot.innerHTML='<span class="sub" style="margin:0">No apagues ni desconectes el equipo.</span>';
      let id;try{id=(await post('/api/jobs',{kind:'install-os',disk:st.disk,pass:st.pass,hostname:st.host,tz:st.tz,keymap:st.keymap,confirm:'BORRAR'})).id}catch(e){return fail(e.message,'')}
      const lg=$('#lg',body);let since=0,status='running',stage=0,all='';
      island.start('inst',{compact:()=>`<span class="spin"></span><span class="lbl">Instalando Calex OS ${Math.round(stage/STAGES.length*100)}%</span>`,expand:()=>`<div class="lbl">Instalando Calex OS</div><div class="bar"><i style="width:${stage/STAGES.length*100}%"></i></div>`});
      while(status==='queued'||status==='running'){
        await sleep(1000);
        try{const j=await api(`/api/jobs/${id}?since=${since}`);since=j.next;status=j.status;
          j.lines.forEach(l=>{const c=strip(l);all+=c+'\n';const m=/^==> (.+)/.exec(c);if(m){const k=STAGES.findIndex(s=>m[1].startsWith(s.split(' ').slice(0,3).join(' ')));if(k>=0)stage=k+1;$('#stg',body)&&($('#stg',body).textContent=m[1]);const pb=$('#pb',body);pb&&(pb.style.width=Math.max(4,stage/STAGES.length*100)+'%')}});
          if(j.lines.length&&lg){lg.textContent=all.slice(-12000);lg.scrollTop=lg.scrollHeight}island.update()}catch(e){status='error';all+='\n'+e.message;break}
      }
      island.stop('inst');installing=false;
      if(status==='done')done();else fail('La instalación falló.',all);
    }
    function done(){
      st.step=5;body.innerHTML=`<div style="text-align:center;padding:40px 0"><div style="font-size:64px">&#127881;</div><h2 style="font-size:26px">Calex OS está instalado</h2><p class="sub">Quita el USB y reinicia. Entrarás con el usuario <b>calex</b> y la contraseña que elegiste.</p></div>`;
      foot.innerHTML='';const sp=el('span','');sp.style.flex='1';const a=el('button','btn g','Seguir probando');a.onclick=()=>closeWin(w);const b=el('button','btn','Reiniciar ahora');b.onclick=()=>post('/api/power',{action:'reboot'}).catch(e=>notify('Reiniciar',e.message,'⚠️'));foot.append(sp,a,b);
      notify('Calex OS instalado','Quita el USB y reinicia','✅');
    }
    function fail(msg,log){
      body.innerHTML=`<h2>No se pudo instalar</h2><p class="sub" style="color:#ff6b61">${esc(msg)}</p><p class="sub">Tu disco puede haber quedado a medias; puedes volver a intentarlo. Comprueba la conexión a internet.</p><pre class="log" style="max-height:300px">${esc((log||'').slice(-6000))}</pre>`;
      foot.innerHTML='';const sp=el('span','');sp.style.flex='1';const b=el('button','btn','Volver a intentar');b.onclick=()=>{st.step=0;st.info=null;draw()};foot.append(sp,b);
    }
    w.el.querySelector('.c').addEventListener('click',e=>{if(installing){e.stopImmediatePropagation();notify('Instalando','No cierres la ventana durante la instalación','⏳')}},true);
    draw();
  }});

PK.init&&PK.init.then(()=>{
  if(!PK.ok||!PK.caps.live)return;
  installed.add('installer');if(!pinned.includes('installer'))pinned.unshift('installer');buildDock();
  let tries=0;const t=setInterval(()=>{const lk=document.getElementById('lock');tries++;
    if(!lk||lk.classList.contains('up')){clearInterval(t);setTimeout(()=>openApp('installer'),900)}else if(tries>600)clearInterval(t)},500);
});
})();


/* Instalador nativo: en el USB/ISO real se abre el instalador de terminal (rápido, reconoce particiones) en lugar del asistente web */
(()=>{const _b=APPS.installer.build;
APPS.installer.build=function(w,q){
  if(window.PKAPI&&PKAPI.PK&&PKAPI.PK.caps&&PKAPI.PK.caps.live&&!window.__webInstaller){
    PKAPI.post('/api/installer',{}).then(()=>{try{island.flash('Instalador de Calex OS')}catch(e){}}).catch(e=>{notify('Instalador',e.message,'!')});
    setTimeout(()=>{try{closeWin(w)}catch(e){}},0);return}
  return _b.call(this,w,q)};
})();
