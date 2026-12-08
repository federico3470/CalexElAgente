// Graba Calex en PC (estilo iOS, tema claro) con Edge headless y CDP.
// Uso: node capturas/tiktok/grabar-pc.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const HERE = import.meta.dirname, RAW = path.join(HERE, "raw-pc");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9226, PROFILE = path.join(HERE, "perfil-pc");
fs.rmSync(RAW, { recursive: true, force: true }); fs.mkdirSync(RAW, { recursive: true });
fs.rmSync(PROFILE, { recursive: true, force: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  "--no-first-run", "--no-default-browser-check", "--disable-sync", "--hide-scrollbars",
  "--disable-features=Translate,msEdgeSidebarV2,msImplicitSignin", "--mute-audio",
  "--window-size=1920,1080", "about:blank",
], { stdio: "ignore" });

async function target() {
  for (let i = 0; i < 60; i++) {
    try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); const p = j.find((t) => t.type === "page"); if (p) return p; } catch {}
    await sleep(300);
  }
  throw new Error("Edge no abrió el puerto de depuración");
}

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pend = new Map(), frames = [], marks = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); return; }
  if (m.method === "Page.screencastFrame") {
    const n = String(frames.length + 1).padStart(6, "0");
    fs.writeFileSync(path.join(RAW, `f${n}.jpg`), Buffer.from(m.params.data, "base64"));
    frames.push({ f: `f${n}.jpg`, t: m.params.metadata.timestamp });
    send("Page.screencastFrameAck", { sessionId: m.params.sessionId }).catch(() => {});
  }
};
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
const mark = (label) => marks.push({ label, t: Math.max(0, frames.length ? frames[frames.length - 1].t - frames[0].t : 0) });

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setEmulatedMedia", { media: "", features: [{ name: "prefers-color-scheme", value: "light" }] });
await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0", platform: "Win32" });
await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
await sleep(400); mark("inicio");

// --- entrar como invitado y poner el estilo iOS ---
await send("Page.navigate", { url: "https://calex.federicoreta773.workers.dev/invitado" });
await sleep(5000);
await ev(`try{localStorage.setItem('calex-ui3','ios')}catch(e){}`);
await send("Page.navigate", { url: "https://calex.federicoreta773.workers.dev/" });
await sleep(2000);
await ev(`(()=>{const x=document.querySelector('#cxin .x');if(x)x.click();return 1})()`);
// esperar la bienvenida de primer uso y empezar
for (let i = 0; i < 60; i++) {
  const st = await ev(`(()=>{
    const w=document.getElementById('cxwelcome');if(!w)return 'no';
    const d=w.querySelector('.cxsw[data-t="i-claro"]');if(d)d.click();
    const go=w.querySelector('.cxgo');if(go){go.click();return 'go'}return 'wait';
  })()`);
  if (st === "go") break;
  await sleep(500);
}
await sleep(1400); mark("entrada");
// latido casi invisible: mantiene repintando para que la captura salga fluida
await ev(`(()=>{const s=document.createElement('style');s.textContent='@keyframes cxTick{0%{background:#fff}100%{background:#fdfdfd}}#cxTick{position:fixed;top:0;right:0;width:2px;height:2px;pointer-events:none;z-index:2147483647;animation:cxTick .016s steps(2) infinite}';document.head.append(s);const d=document.createElement('div');d.id='cxTick';d.setAttribute('aria-hidden','true');document.body.append(d);return 1})()`);

// --- onboarding de primer uso, completo y rápido ---
let listo = false;
for (let i = 0; i < 90 && !listo; i++) {
  const st = await ev(`(async()=>{
    const sl=ms=>new Promise(r=>setTimeout(r,ms));
    const xin=document.querySelector('#cxin .x'); if(xin)xin.click();
    const ob=document.getElementById('ob');
    if(!ob||!ob.classList.contains('on'))return 'none';
    const c=document.getElementById('obc');
    const t=c.querySelector('#obterms'), a=c.querySelector('#obage13');
    if(t||a){ if(t&&!t.checked)t.click(); if(a&&!a.checked)a.click(); await sl(150); c.querySelector('#obx').click(); await sl(750); return 'legal' }
    const inp=c.querySelector('#obn1');
    if(inp&&!inp.value){inp.focus();return 'name'}
    const chips=[...c.querySelectorAll('button.ch')];
    if(chips.length&&!chips.some(x=>x.classList.contains('on'))){chips[0].click();await sl(280)}
    const b=c.querySelector('#obx');
    if(b){b.click();await sl(750);return 'click'}return 'stuck';
  })()`);
  if (st === "name") { await send("Input.insertText", { text: "Fede" }); await sleep(450); continue; }
  if (st === "none") {
    const ready = await ev(`(()=>{const o=document.getElementById('ob');return !!document.querySelector('button.sg')&&(!o||!o.classList.contains('on'))})()`);
    if (ready) { listo = true; break; }
    await sleep(500); continue;
  }
  await sleep(350);
}
await sleep(1200);
await ev(`(()=>{const x=document.querySelector('#cxin .x');if(x)x.click();return 1})()`);
await sleep(900); mark("app");

// --- charla: sugerencia y respuesta de Zyra ---
const sug = await ev(`(()=>{const b=[...document.querySelectorAll('button.sg')].find(x=>/VPN/i.test(x.textContent));if(b){b.click();return true}return false})()`);
await sleep(900); mark(sug ? "mensaje" : "sugsin");
await sleep(16000); mark("respuesta");

// --- Code, continuando la charla ---
const code = await ev(`(()=>{const n=[...document.querySelectorAll('button,a,div,span')].find(n=>(n.textContent||'').trim()==='Code'&&n.offsetParent);if(n){n.click();return true}return false})()`);
await sleep(5000); mark(code ? "code" : "codesin");
await send("Page.stopScreencast");
await sleep(300);

fs.writeFileSync(path.join(HERE, "grabacion-pc.json"), JSON.stringify({ frames, marks }, null, 1));
console.log("marcas:", marks.map((m) => `${m.label} ${m.t.toFixed(2)}s`).join(" · "));
console.log("cuadros:", frames.length, "· duración aprox", ((frames.at(-1).t - frames[0].t) || 0).toFixed(1) + "s");
ws.close(); edge.kill();
