/* Botón de energía visible: barra superior (dock) y bandeja del panel */
(function(){
const SVG='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8"/><path d="M6.4 6.8a8 8 0 1 0 11.2 0"/></svg>';
function menu(b){
  const r=b.getBoundingClientRect(),up=r.top>innerHeight/2;
  const items=[['Bloquear',()=>__power('lock')],['Suspender',()=>__power('sleep')],['Reiniciar',()=>__power('re')],['Apagar',()=>__power('off')]];
  const h=items.length*34+16,y=up?r.top-h-6:r.bottom+6,x=Math.max(8,Math.min(innerWidth-190,r.right-170));
  window.__popMenu&&window.__popMenu(x,y,items);
}
function mk(cls){const b=document.createElement('button');b.className=cls+' pwr';b.title='Apagar o reiniciar';b.setAttribute('aria-label','Apagar');b.innerHTML=SVG;
  b.onclick=e=>{e.stopPropagation();menu(b)};return b}
function add(){
  const pt=document.getElementById('ptray');if(pt&&!pt.querySelector('.pwr'))pt.insertBefore(mk('pbtn'),pt.querySelector('.sd')||null);
  const t=document.getElementById('tray');if(t&&!t.querySelector('.pwr'))t.appendChild(mk('mb-b'));
}
add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true});
const st=document.createElement('style');st.textContent='.pwr{display:grid;place-items:center;color:inherit;background:none;border:0;cursor:pointer;opacity:.9}.pwr:hover{opacity:1;color:#ff6b62}#tray .pwr{width:26px;height:22px}';document.head.appendChild(st);
})();
