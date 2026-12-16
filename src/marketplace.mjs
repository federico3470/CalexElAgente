export function tema(message, context) {
  if (!/marketplace/i.test(message) || !/\bbusc(?:a|á|ar|ame|áme|álo|alo|que)\b/iu.test(message.normalize("NFD").replace(/\p{M}/gu,""))) return "";
  const ref = /\bbusc\S*\s+(?:eso|esto|lo mismo)\b/i.test(message);
  const prior = context.split("\n").reverse().find(x => /^(Usuario|Conversación previa): /i.test(x));
  if(ref && !/^(Usuario|Conversación previa): (quiero|necesito|me gustaría) (comprar|buscar|conseguir) /i.test(prior || "")) return "";
  const raw = ref ? prior?.replace(/^[^:]+: /,"") : message.match(/\bbusc\S*\s+(.+?)\s+en\s+(?:facebook\s+)?marketplace[.!]?$/i)?.[1];
  const q = (raw || "").replace(/^(?:quiero|necesito|me gustaría)\s+(?:comprar|buscar|conseguir)\s+(?:(?:un|una)\s+)?/i,"").replace(/[.!?]+$/,"").trim();
  return q.length >= 2 && q.length <= 90 && !/[@:/;=]|\d{7}|\b(?:clave|contraseña|token|pagar|enviar|publicar|mensaje|entra|abrir|eso|esto)\b/i.test(q) ? q : "";
}

// Se ejecuta en el documento. Solo se acepta el buscador de la superficie pública.
export function inspectMarket({query, op}) {
  const visible = e => !!e?.getClientRects().length && getComputedStyle(e).visibility === "visible";
  if (location.origin !== "https://www.facebook.com" || !/^\/marketplace\/(?:search\/?)?$/.test(location.pathname)) return {blocked:true};
  if ([...document.querySelectorAll('input[type=password]')].some(visible)) return {blocked:true,login:true};
  if ([...document.querySelectorAll('[role=dialog], iframe[src*="captcha"]')].some(visible)) return {blocked:true};
  const fields = [...document.querySelectorAll('input:not(:disabled):not([readonly])')].filter(e =>
    visible(e) && ["text","search"].includes(e.type) && /^(?:search marketplace|buscar en marketplace|buscar marketplace)$/i.test((e.getAttribute("aria-label") || e.placeholder).trim()) &&
    !e.form && !e.closest('[contenteditable=true],[role=form]'));
  const field = fields.length === 1 ? fields[0] : null;
  const links = [...document.querySelectorAll('a[href*="/marketplace/item/"]')].filter(e => visible(e) && e.origin === location.origin && /^\/marketplace\/item\/\d+/.test(e.pathname));
  const state = {field:!!field, same:field?.value === query, items:links.map(e=>e.pathname).slice(0,50),
    matches:new URL(location.href).searchParams.get("query") === query && location.pathname.startsWith("/marketplace/search"),
    empty:/no (?:hay resultados|se encontraron resultados|results found)/i.test(document.body.innerText)};
  if (op === "focus" && field) { field.focus(); field.select(); }
  if (op === "enter") return !!field && document.activeElement === field && state.same;
  if (op === "button" && field && state.same) {
    const buttons = [...(field.closest('[role=search]')?.querySelectorAll('button[type=button]') || [])].filter(b=>visible(b) && !b.form && !b.disabled && /^(buscar|search)$/i.test(b.getAttribute("aria-label") || b.innerText));
    if (buttons.length === 1) { buttons[0].click(); return true; }
    return false;
  }
  return state;
}

export async function searchMarket(page, query, step, cancelled, delay = ms=>new Promise(r=>setTimeout(r,ms))) {
  const read = op => page.evaluate(inspectMarket,{query,op});
  const blocked = state => state.login ? "Facebook pide iniciar sesión. Detuve la búsqueda sin ingresar datos ni verificar publicaciones." : "Marketplace requiere intervención o cambió de página. No pude verificar resultados.";
  let before;
  for(let i=0;i<6 && !cancelled();i++){
    before = await read("focus");
    if(before.blocked) return blocked(before);
    if(before.field) break;
    await delay(400);
  }
  if(cancelled()) return "Cancelado.";
  if(!before?.field) return "No encontré un buscador seguro de Marketplace. No envié el formulario.";
  if(!before.same) {
    step("escribir","Escribiendo la búsqueda en Marketplace");
    await page.keyboard.type(query,{delay:12});
    await delay(250);
  }
  if(cancelled() || await read("enter") !== true) return "No pude confirmar el texto y el foco del buscador.";
  step("tecla","Enviando la búsqueda con Enter");
  await page.keyboard.press("Enter");
  for(let i=0;i<16 && !cancelled();i++){
    await delay(350);
    const now = await read("observe").catch(()=>null);
    if(!now) continue;
    if(now.blocked) return blocked(now);
    if(now.matches && now.items.some(x=>!before.items.includes(x))) return "Verifiqué nuevas publicaciones para «"+query+"» en Marketplace.";
    if(now.matches && now.empty && !now.items.length && i>=5) return "Marketplace informa que no hay resultados para «"+query+"».";
    if(i===7 && !now.matches && !cancelled() && await read("button") === true) step("click","Probando el botón de búsqueda");
  }
  return "No pude verificar publicaciones nuevas. Detuve la búsqueda para evitar repetir acciones.";
}
