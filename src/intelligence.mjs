export function freeId(id){
  return /^[a-z0-9._-]+\/[a-z0-9._-]+:free$/i.test(id);
}
export function eligible(m){
  return freeId(m?.id) && m.pricing?.prompt != null && m.pricing?.completion != null &&
    Object.values(m.pricing).every(v=>/^0(?:\.0+)?$/.test(String(v)));
}
let cache, pending;
export async function discover(fetcher=fetch) {
  if(cache?.until>Date.now()) return cache.list;
  if(!pending) pending=(async()=>{
    const r=await fetcher("https://openrouter.ai/api/v1/models",{signal:AbortSignal.timeout(8000)});
    if(!r.ok) throw new Error("Catálogo no disponible");
    const {data}=await r.json();
    const list=data.map(m=>({id:m.id,context:m.context_length,input:m.architecture?.input_modalities,output:m.architecture?.output_modalities,tools:m.supported_parameters?.includes("tools"),free:eligible(m)}));
    cache={list,until:Date.now()+3600000};
    return list;
  })().finally(()=>{pending=null});
  return pending;
}
export async function guard(id,payload){
  if(!freeId(id)) throw new Error("Modelo sin tarifa gratuita autorizada");
  const m=(await discover()).find(x=>x.id===id && x.free);
  if(!m || (payload.tools?.length && !m.tools) || (JSON.stringify(payload.messages).includes('"image_url"') && !m.input?.includes("image"))) throw new Error("Costo o capacidad sin verificar");
}
