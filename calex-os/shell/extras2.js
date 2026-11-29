'use strict';
/* Calex OS · extras2: rendimiento adaptable, Calex en ventana propia, Videos, dock oculto automático, atajos. */
(()=>{
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('hid',document.hidden));

/* ===== calidad adaptable: si los fotogramas caen, baja el blur y después lo apaga ===== */
if(S.adaptive==null)S.adaptive=true;
let low=0,frames=0,t0=performance.now();
function fpsLoop(t){
  frames++;
  if(t-t0>=2000){
    const fps=frames*1000/(t-t0);frames=0;t0=t;
    if(S.adaptive&&!navigator.webdriver&&!document.hidden&&wins.size&&!S.noblur){
      low=fps<38?low+1:Math.max(0,low-1);
      if(low>=3){low=0;if(S.blur>16){S.blur=16;applySettings();notify('Rendimiento','Blur reducido para mantener la fluidez','⚡')}else{S.noblur=true;applySettings();notify('Rendimiento','Modo ligero activado (sin blur)','⚡')}}
    }
  }
  requestAnimationFrame(fpsLoop);
}
requestAnimationFrame(fpsLoop);

/* ===== Calex: ventana propia (el servidor de Calex prohíbe incrustarlo) o incrustado si lo permite ===== */
const _calex=APPS.calex.build;
function openCalexWin(q,voz){
  /* sistema real con el paquete calex: abre la app nativa (/usr/bin/calex) */
  if(window.PKAPI&&PKAPI.PK&&PKAPI.PK.caps&&PKAPI.PK.caps.calex&&!q){PKAPI.post('/api/calex',{voz:!!voz}).catch(()=>{});return null}
  if(!S.calex&&!HOSTED){notify('Calex','Primero pega la dirección de tu Calex (abajo)','\u2728');return null}
  if(q){try{navigator.clipboard.writeText(q);notify('Pregunta copiada','Pégala en Calex para enviarla','\u2728')}catch(e){}}
  const u=calexURL()+(q?'&q='+encodeURIComponent(q):'');
  const W=460,H=Math.min(820,screen.availHeight-80);
  const w=window.open(u,'calex-os-chat',`popup=yes,width=${W},height=${H},left=${Math.max(0,screen.availWidth-W-30)},top=40`);
  if(!w)notify('Calex','El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio.','✨');
  return w;
}
APPS.calex.build=function(w,q){
  if(window.PKAPI&&PKAPI.PK&&PKAPI.PK.caps&&PKAPI.PK.caps.calex&&!q){PKAPI.post('/api/calex',{}).catch(()=>{});setTimeout(()=>{try{closeWin(w)}catch(e){}},0);return}
  if(calexMode()==='embed')return _calex(w,q);
  const root=el('div','pad',`<div style="text-align:center;padding:34px 10px 8px">
    <div style="width:84px;height:84px;margin:0 auto 16px;border-radius:24px;display:grid;place-items:center;font-size:42px;background:linear-gradient(145deg,#7a5cff,#ff4fa3);box-shadow:0 14px 40px rgba(122,92,255,.5)">&#10024;</div>
    <h2 style="margin-bottom:4px">Calex</h2><p class="sub" style="max-width:340px;margin:0 auto 18px">Tu asistente se abre en su propia ventana, integrado con la isla dinámica y la barra de tareas.</p>
    <button class="btn" id="ob" style="height:40px;padding:0 26px;font-size:15px">Abrir Calex</button></div>
    <div id="cu-box" style="display:${S.calex?'none':'block'};max-width:420px;margin:16px auto 0;padding:14px;border-radius:16px;background:var(--glass-strong)">
      <b style="font-size:13px">Paso único: tu dirección de Calex</b>
      <p class="sub" style="margin:4px 0 10px;font-size:12px">Pega la URL de tu Calex (la de tu servidor, p. ej. https://nixel.….workers.dev/). Se guarda en este dispositivo.</p>
      <div style="display:flex;gap:8px"><input id="cu" placeholder="https://tu-calex.workers.dev/" inputmode="url" autocapitalize="off" style="flex:1;height:38px;border-radius:19px;border:1px solid var(--stroke);background:var(--glass);padding:0 14px;outline:0;user-select:text"><button class="btn" id="cs" style="height:38px">Guardar</button></div></div>
    <div style="display:flex;gap:8px;max-width:420px;margin:22px auto 0"><input id="qq" placeholder="Pregunta rápida a Calex…" style="flex:1;height:40px;border-radius:20px;border:1px solid var(--stroke);background:var(--glass);padding:0 16px;outline:0;user-select:text"><button class="btn g" id="qb" style="height:40px">Enviar</button></div>
    <p class="sub" style="text-align:center;margin-top:20px;font-size:12px">Atajo: Alt+Espacio · o escribe en la isla.</p>`);
  w.body.appendChild(root);
  const go=q=>openCalexWin(q);
  const sv=()=>{let u=$('#cu',root).value.trim();if(!u)return;if(!/^https?:\/\//.test(u))u='https://'+u;if(!u.endsWith('/'))u+='/';S.calex=u;store.set('settings',S);$('#cu-box',root).style.display='none';notify('Calex','Dirección guardada','\u2728');go()};
  $('#cs',root).onclick=sv;$('#cu',root).onkeydown=e=>{if(e.key==='Enter')sv()};
  $('#ob',root).onclick=()=>go();
  const send=()=>{const v=$('#qq',root).value.trim();if(v){go(v);$('#qq',root).value=''}};
  $('#qb',root).onclick=send;$('#qq',root).onkeydown=e=>{if(e.key==='Enter')send()};
  w.onarg=q=>go(q);
  if(q)go(q);
};

/* ===== Videos ===== */
reg({id:'videos',name:'Videos',icon:'&#127916;',bg:grad('#ff453a','#a4122f'),cat:'Multimedia',desc:'Reproductor de video con imagen en imagen',size:'0,2 MB',w:760,h:500,multi:1,
  build(w){
    const root=el('div','',`<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#000">
      <div id="stage" style="flex:1;min-height:0;display:grid;place-items:center;position:relative"><video id="v" style="max-width:100%;max-height:100%;display:none" playsinline></video>
        <div id="drop" style="text-align:center;color:#fff;padding:20px"><div style="font-size:46px">&#127916;</div><h2 style="margin:8px 0 4px">Videos</h2><p style="opacity:.7;font-size:13px;margin-bottom:14px">Arrastra un video aquí o elige un archivo (MP4, WebM…). No sale de tu dispositivo.</p><button class="btn" id="pick">Elegir video</button></div></div>
      <div id="bar" style="display:none;align-items:center;gap:12px;padding:10px 14px;background:rgba(255,255,255,.08);color:#fff">
        <button id="pp" style="font-size:20px;width:30px">&#9654;</button><input id="sk" type="range" min="0" max="1000" value="0" style="flex:1;accent-color:var(--accent)"><span id="tm" style="font-size:12px;font-variant-numeric:tabular-nums;min-width:86px;text-align:right">0:00</span>
        <button id="pip" title="Imagen en imagen" style="font-size:16px">&#9707;</button><button id="fsb" title="Pantalla completa" style="font-size:16px">&#9974;</button></div></div>`);
    w.body.appendChild(root);
    const v=$('#v',root),f=el('input');f.type='file';f.accept='video/*';
    const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');let name='';
    function load(file){if(!file)return;name=file.name.replace(/\.[^.]+$/,'');v.src=URL.createObjectURL(file);v.style.display='block';$('#drop',root).style.display='none';$('#bar',root).style.display='flex';w.el.querySelector('.t').textContent=name;v.play().catch(()=>{})}
    $('#pick',root).onclick=()=>f.click();f.onchange=()=>load(f.files[0]);
    root.addEventListener('dragover',e=>e.preventDefault());root.addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])});
    const key='vid'+Math.random();
    v.onplay=()=>{$('#pp',root).innerHTML='&#10074;&#10074;';island.start(key,{compact:()=>`<span>&#127916;</span><span class="lbl">${esc(name.slice(0,18))}</span><span class="eq"><i></i><i></i><i></i></span>`,expand:()=>`<div class="lbl">${esc(name)}</div><div class="bar"><i style="width:${v.duration?v.currentTime/v.duration*100:0}%"></i></div><div class="ctl"><button data-a="pl">&#10074;&#10074;</button></div>`,bind:x=>$('[data-a=pl]',x).onclick=()=>v.pause()})};
    v.onpause=()=>{$('#pp',root).innerHTML='&#9654;';island.stop(key)};
    v.ontimeupdate=()=>{if(v.duration){$('#sk',root).value=v.currentTime/v.duration*1000;$('#tm',root).textContent=fmt(v.currentTime)+' / '+fmt(v.duration)}};
    $('#pp',root).onclick=()=>v.paused?v.play():v.pause();v.onclick=$('#pp',root).onclick;
    $('#sk',root).oninput=e=>{if(v.duration)v.currentTime=e.target.value/1000*v.duration};
    $('#pip',root).onclick=()=>document.pictureInPictureEnabled&&v.requestPictureInPicture().catch(()=>{});
    $('#fsb',root).onclick=()=>v.requestFullscreen&&v.requestFullscreen();
    w.onclose=()=>{v.pause();island.stop(key);try{URL.revokeObjectURL(v.src)}catch(e){}};
  }});
installed.add('videos');

/* ===== dock oculto automáticamente ===== */
const dock2=$('#dock');
function dockAutoApply(){if(!S.dockAuto)dock2.classList.remove('hide');else dock2.classList.add('hide')}
addEventListener('pointermove',e=>{if(!S.dockAuto)return;const near=e.clientY>innerHeight-64||dock2.matches(':hover');dock2.classList.toggle('hide',!near)},{passive:true});
dockAutoApply();

/* ===== ajustes: nuevos interruptores ===== */
const _st=APPS.settings.build;
APPS.settings.build=function(w){_st(w);const root=$('.set',w.body),last=root.querySelector('label:last-of-type');
  const add=h=>{const l=el('label','',h);root.insertBefore(l,last);return l};
  const a=add(`Rendimiento adaptable (baja el blur si va lento) <input type="checkbox" ${S.adaptive?'checked':''}>`);$('input',a).onchange=e=>{S.adaptive=e.target.checked;store.set('settings',S)};
  const d=add(`Ocultar el dock automáticamente <input type="checkbox" ${S.dockAuto?'checked':''}>`);$('input',d).onchange=e=>{S.dockAuto=e.target.checked;store.set('settings',S);dockAutoApply()};
  const m=add(`Calex <select style="background:var(--glass);border:1px solid var(--stroke);border-radius:10px;padding:7px 10px;color:inherit"><option value="window" ${(S.calexMode||'window')==='window'?'selected':''}>En su propia ventana</option><option value="embed" ${S.calexMode==='embed'?'selected':''}>Incrustado (si tu servidor lo permite)</option></select>`);
  $('select',m).onchange=e=>{S.calexMode=e.target.value;store.set('settings',S)};
};

/* ===== atajos ===== */
addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||!active)return;
  if(e.key.toLowerCase()==='w'&&e.altKey){e.preventDefault();closeWin(active)}
  else if(e.key.toLowerCase()==='m'&&e.altKey){e.preventDefault();minimize(active)}
});

/* la primera vez, dock con Videos */
if(!store.get('v3',false)){if(!pinned.includes('videos'))pinned.splice(Math.max(0,pinned.indexOf('settings')),0,'videos');saveApps();store.set('v3',true)}
buildDock();
})();
