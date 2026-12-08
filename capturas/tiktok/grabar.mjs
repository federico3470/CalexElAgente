// Graba la app real (portada → invitado → chat → Code) con Edge headless y CDP.
// La portada se sirve desde sitio/ y la entrada como invitado va al Worker real.
// Uso: node capturas/tiktok/grabar.mjs
import { spawn } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const HERE = import.meta.dirname, RAW = path.join(HERE, "raw"), SITIO = path.join(HERE, "..", "..", "sitio");
const TIPOS = { ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".js": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(SITIO, p === "/" ? "index.html" : p);
  if (!f.startsWith(SITIO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITIO, "index.html");
  res.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(8123, "127.0.0.1");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9223, PROFILE = path.join(HERE, "perfil");
fs.rmSync(RAW, { recursive: true, force: true }); fs.mkdirSync(RAW, { recursive: true });
fs.rmSync(PROFILE, { recursive: true, force: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  "--no-first-run", "--no-default-browser-check", "--disable-sync", "--hide-scrollbars",
  "--disable-features=Translate,msEdgeSidebarV2,msImplicitSignin", "--mute-audio",
  "--window-size=432,768", "about:blank",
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
const mark = (label) => marks.push({ label, t: Math.max(0, frames.length ? frames[frames.length - 1].t - frames[0].t : 0), wall: Date.now() });

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 432, height: 768, deviceScaleFactor: 2.5, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36", platform: "Android" });
await send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
await sleep(400); mark("inicio");

// --- portada ---
await send("Page.navigate", { url: "http://127.0.0.1:8123/" });
await sleep(3200); mark("portada");
await ev("window.scrollTo({top:260,behavior:'smooth'})"); await sleep(1400);
await ev("window.scrollTo({top:0,behavior:'smooth'})"); await sleep(900); mark("portada2");

// --- entrar como invitado ---
await ev("document.querySelector('a.card.web').click()");
await sleep(5600); mark("invitado");

// --- bienvenida de la app: estilo oscuro y empezar ---
await sleep(1000); mark("bienvenida");
await ev(`(()=>{const d=document.querySelector('#cxwelcome .cxsw[data-t="i-oscuro"]');if(d)d.click();return !!d})()`);
await sleep(800);
await ev(`(()=>{const b=document.querySelector('#cxwelcome .cxgo');if(b){b.click();return true}return false})()`);
await sleep(1100);

// --- onboarding, si aparece: completarlo rápido ---
for (let i = 0; i < 20; i++) {
  const st = await ev(`(async()=>{
    const sl=ms=>new Promise(r=>setTimeout(r,ms));
    const vis=n=>!!n&&n.offsetParent!==null;
    const xin=document.querySelector('#cxin .x'); if(xin)xin.click();
    const ob=document.getElementById('ob');
    if(!ob||!ob.classList.contains('on'))return 'none';
    const c=document.getElementById('obc');
    const t=c.querySelector('#obterms'), a=c.querySelector('#obage13');
    if(t||a){ if(t&&!t.checked)t.click(); if(a&&!a.checked)a.click(); await sl(150); c.querySelector('#obx').click(); await sl(800); return 'legal' }
    const inp=c.querySelector('#obn1');
    if(inp&&!inp.value){inp.focus();return 'name'}
    const chips=[...c.querySelectorAll('button.ch')];
    if(chips.length&&!chips.some(x=>x.classList.contains('on'))){chips[0].click();await sl(300)}
    const b=c.querySelector('#obx');
    if(b){b.click();await sl(800);return 'click'}return 'stuck';
  })()`);
  if (st === "name") { await send("Input.insertText", { text: "Fede" }); await sleep(500); continue; }
  if (st === "none") break;
  await sleep(600);
}
await sleep(1200);
await ev(`(()=>{const x=document.querySelector('#cxin .x');if(x){x.click();return true}return false})()`);
await sleep(600); mark("app");

// --- charla real: pedir algo corto y visual ---
await sleep(800);
const sug = await ev(`(()=>{const b=[...document.querySelectorAll('button.sg')].find(x=>/VPN/i.test(x.textContent));if(b){b.click();return true}return false})()`);
await sleep(900); mark(sug ? "mensaje" : "sugsin");
await sleep(18000); mark("respuesta");

// --- Code ---
const code = await ev(`(()=>{const n=[...document.querySelectorAll('button,a,div,span')].find(n=>(n.textContent||'').trim()==='Code'&&n.offsetParent);if(n){n.click();return true}return false})()`);
await sleep(4200); mark(code ? "code" : "codesin");
await send("Page.stopScreencast");
await sleep(300);

fs.writeFileSync(path.join(HERE, "grabacion.json"), JSON.stringify({ frames, marks }, null, 1));
console.log("marcas:", marks.map((m) => `${m.label} ${m.t.toFixed(2)}s`).join(" · "));
console.log("cuadros:", frames.length, "· duración aprox", ((frames.at(-1).t - frames[0].t) || 0).toFixed(1) + "s");
ws.close(); edge.kill(); server.close();
