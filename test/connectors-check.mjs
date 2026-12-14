// Prueba de los conectores del Worker (Gmail, Spotify, Telegram…) con servicios simulados.   node test/connectors-check.mjs
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.js";
const B = "https://dot.example.workers.dev";
let pass = 0, bad = 0; const t = (n, ok, x = "") => { ok ? pass++ : bad++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  <- " + x)); };
// ---- D1 simulado ----
const db = new DatabaseSync(":memory:");
const DB = { prepare(sql) { const st = () => db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, run: () => ({ success: true, meta: { changes: st().run(...a).changes } }), first: () => st().get(...a) ?? null, all: () => ({ results: st().all(...a) }) }; return o; },
  async batch(s) { const out = []; for (const x of s) out.push(await x.run()); return out; } }; // como D1: se prepara al ejecutar, y el lote va en orden
const AI = { async run(model, input) { lastAI = { model, input }; return new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('data: {"response":"ok"}\n\ndata: [DONE]\n\n')); c.close(); } }); } };
let lastAI = null;
const ASSETS = { fetch: async () => new Response("<html></html>", { headers: { "content-type": "text/html" } }) };
const env = { DB, AI, ASSETS, DAILY_LIMIT: "50", GOOGLE_CLIENT_ID: "gid", GOOGLE_CLIENT_SECRET: "gsec", SPOTIFY_CLIENT_ID: "spid", STATS_KEY: "clave-de-prueba-123" };

// ---- servicios externos simulados ----
const realFetch = globalThis.fetch, seen = []; let gTokens = 0, spotifyPremium = false, failRefresh = false;
let cxAccounts = [], cxPending = [], cxAuths = {}, cxAuthPosts = [], cxRuns = [], cxDeleted = [], cxCalls = [];
const J = (v, s = 200) => new Response(JSON.stringify(v), { status: s, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (u, o = {}) => { const s = String(u), url = new URL(s), body = o.body ? String(o.body) : ""; const auth = o.headers?.Authorization || "";
  seen.push({ s, method: o.method || "GET", auth, body });
  if (url.host === "oauth2.googleapis.com") { const f = new URLSearchParams(body);
    if (f.get("grant_type") === "refresh_token") return failRefresh ? J({ error: "invalid_grant" }, 400) : J({ access_token: "ya29.refreshed", expires_in: 3600 });
    if (f.get("code") !== "G-OK" || f.get("client_secret") !== "gsec" || !f.get("code_verifier")) return J({ error: "invalid_grant" }, 400);
    gTokens++; return J({ access_token: "ya29.first", refresh_token: "1//refresh", expires_in: 30 }); } // caduca pronto: la siguiente llamada debe refrescar
  if (url.host === "accounts.spotify.com") { const f = new URLSearchParams(body); if (f.get("code") !== "S-OK" || f.get("client_secret") || !f.get("code_verifier")) return J({ error: "invalid_grant" }, 400); return J({ access_token: "BQ-spotify", refresh_token: "sp-refresh", expires_in: 3600 }); }
  if (url.host === "gmail.googleapis.com") {
    if (url.pathname.endsWith("/messages/send")) return J({ id: "sent1" });
    if (url.pathname.endsWith("/messages")) return J({ messages: [{ id: "m1" }, { id: "m2" }] });
    const id = url.pathname.split("/").pop(); return J({ id, snippet: "hola " + id, payload: { headers: [{ name: "From", value: "Ana <ana@x.com>" }, { name: "Subject", value: "Asunto " + id }, { name: "Date", value: "hoy" }] } }); }
  if (url.host === "api.spotify.com") {
    if (url.pathname === "/v1/me/player" && (o.method || "GET") === "GET") return J({ is_playing: true, progress_ms: 5000, item: { name: "Canción", duration_ms: 200000, artists: [{ name: "Artista" }], album: { name: "Disco", images: [{ url: "https://i.scdn.co/a" }, { url: "https://i.scdn.co/b" }] } }, device: { name: "Cel", volume_percent: 40 } });
    if (!spotifyPremium) return J({ error: { status: 403, message: "Premium", reason: "PREMIUM_REQUIRED" } }, 403); return new Response(null, { status: 204 }); }
  if (url.host === "api.github.com") { if (url.pathname === "/user/repos") return J([{ full_name: "fede/calex", private: true, description: "Calex", updated_at: "2026-12-14" }]); if (url.pathname === "/repos/fede/calex/issues" && o.method === "POST") return J({ number: 7, html_url: "https://github.com/fede/calex/issues/7" }, 201); if (url.pathname === "/repos/fede/calex/issues") return J([{ number: 1, title: "Falla", user: { login: "ana" } }]); return J({ message: "Not Found" }, 404); }
  if (url.host === "api.telegram.org") return J({ ok: true }); if (url.host === "ntfy.sh") return new Response("ok");
  if (url.host === "backend.composio.dev") {
    if (o.headers?.["x-api-key"] !== "ck-prueba") return J({ error: { message: "Unauthorized" } }, 401);
    const pth = url.pathname.replace(/^\/api\/v3\.1/, ""), body = o.body ? String(o.body) : "", bj = body ? JSON.parse(body) : null;
    cxCalls.push({ pth, method: o.method || "GET", body: bj, q: Object.fromEntries(url.searchParams) });
    if (pth === "/toolkits") {
      const q = (url.searchParams.get("search") || "").toLowerCase();
      const all = [
        { slug: "gmail", name: "Gmail", no_auth: false, meta: { description: "Correo de Google", logo: "https://logos.composio.dev/api/v1/toolkits/gmail", categories: ["Email"], tools_count: 42 } },
        { slug: "notion", name: "Notion", no_auth: false, meta: { description: "Notas y bases", logo: "https://logos.composio.dev/api/v1/toolkits/notion", categories: ["Productivity"], tools_count: 30 } },
        { slug: "mal o", name: "Malo", meta: { logo: "javascript:alert(1)" } },
      ];
      const items = all.filter((x) => x.slug !== "mal o" && (!q || x.name.toLowerCase().includes(q) || x.slug.includes(q)));
      if (!q) items.push({ slug: "x<script>", name: "Malo", meta: { logo: "javascript:alert(1)" } }, { slug: "conlogo", name: "Logo raro", meta: { logo: "http://no-https.example/x.png", tools_count: 1 } });
      return J({ items, next_cursor: q || url.searchParams.get("cursor") ? null : "cur2", total_items: items.length });
    }
    if (pth === "/toolkits/gmail") return J({ slug: "gmail", name: "Gmail", no_auth: false, meta: { description: "Correo", logo: "https://logos.composio.dev/api/v1/toolkits/gmail" } });
    if (pth === "/toolkits/notion") return J({ slug: "notion", name: "Notion", meta: { logo: "https://logos.composio.dev/notion" } });
    if (pth.startsWith("/toolkits/")) return J({ error: { message: "Toolkit not found" } }, 404);
    if (pth === "/auth_configs" && (o.method || "GET") === "GET") { const tk = url.searchParams.get("toolkit_slug"); return J({ items: cxAuths[tk] ? [{ id: cxAuths[tk], status: "ENABLED", is_composio_managed: true }] : [] }); }
    if (pth === "/auth_configs" && o.method === "POST") { cxAuthPosts.push(bj); cxAuths[bj.toolkit?.slug] = "ac_new_" + bj.toolkit?.slug; return J({ toolkit: { slug: bj.toolkit.slug }, auth_config: { id: cxAuths[bj.toolkit.slug], auth_scheme: "OAUTH2", is_composio_managed: true } }, 201); }
    if (pth === "/connected_accounts/link") {
      if (!/^ac_/.test(bj?.auth_config_id || "") || !/^calex_/.test(bj?.user_id || "")) return J({ error: { message: "Auth config not found" } }, 404);
      const slug = bj.auth_config_id.replace(/^ac_(new_)?/, ""), ca = { id: "ca_" + slug, toolkit: { slug }, status: "INITIATED" };
      cxAccounts.push(ca); cxPending.push(ca);
      return J({ link_token: "lt", redirect_url: "https://app.composio.dev/link/" + ca.id, connected_account_id: ca.id }, 201);
    }
    if (pth === "/connected_accounts" && (o.method || "GET") === "GET") { const tk = url.searchParams.get("toolkit_slugs"); return J({ items: cxAccounts.filter((x) => !tk || x.toolkit.slug === tk) }); }
    if (pth.startsWith("/connected_accounts/") && o.method === "DELETE") { const id = pth.split("/").pop(); cxAccounts = cxAccounts.filter((x) => x.id !== id); cxDeleted.push(id); return J({ ok: true }); }
    if (pth === "/tools" && (o.method || "GET") === "GET") {
      if (url.searchParams.get("tool_slugs")) return J({ items: [{ slug: url.searchParams.get("tool_slugs"), toolkit: { slug: "gmail" }, no_auth: false }] });
      return J({ items: [
        { slug: "GMAIL_FETCH_EMAILS", name: "Fetch emails", description: "Trae correos", input_parameters: { properties: { query: {}, max_results: {} } } },
        { slug: "GMAIL_SEND_EMAIL", name: "Send email", description: "Envía un correo", input_parameters: { properties: { recipient_email: {}, subject: {}, body: {} } } },
      ] });
    }
    if (pth.startsWith("/tools/execute/")) {
      const tool = pth.split("/").pop(); cxRuns.push({ tool, body: bj });
      if (tool === "GMAIL_FETCH_EMAILS") return J({ successful: true, data: { messages: [{ subject: "Hola" }], connected: bj.connected_account_id } });
      if (tool === "GMAIL_SEND_EMAIL") return J({ successful: true, data: { sent: true } });
      if (tool === "GMAIL_FAIL") return J({ successful: false, error: "Cuenta suspendida" });
      return J({ error: { message: "Tool not found" } }, 404);
    }
    return J({ error: { message: "ruta no simulada " + pth } }, 404);
  }
  return realFetch(u, o); };

const call = (p, o = {}, ck) => worker.fetch(new Request(B + p, { ...o, headers: { ...(o.headers || {}), ...(ck ? { cookie: ck } : {}) } }), env, {});
const post = (p, b, ck) => call(p, { method: "POST", body: JSON.stringify(b), headers: { "Content-Type": "application/json" } }, ck);
const sess = (r) => (r.headers.get("set-cookie") || "").split(";")[0];
const guest = async () => sess(await post("/auth/guest", {}));
const connect = async (ck, id, code) => { const j = await (await post("/connectors/connect", { id }, ck)).json(); const st = new URL(j.url).searchParams.get("state"); const r = await call(`/connectors/callback?state=${st}&code=${code}`, {}, ck); return { j, st, r }; };

try {
  const a = await guest(), b = await guest();
  t("sin sesión no hay conectores", (await call("/connectors")).status === 401);
  let r = await call("/connectors", {}, a), j = await r.json();
  t("catálogo con 10 conectores y 'listo' según lo configurado", j.list.length === 10 && j.list.find((c) => c.id === "gmail").ready && j.list.find((c) => c.id === "spotify").ready && j.list.find((c) => c.id === "github").ready && j.list.find((c) => c.id === "telegram").ready, JSON.stringify(j.list.map((c) => [c.id, c.ready])));
  t("sin clave de Composio el servidor avisa que no está activado", j.composio && j.composio.ready === false && j.composio.conectados.length === 0 && (await (await call("/connectors/composio/catalogo", {}, a)).json()).ready === false && !(await (await post("/connectors/composio/connect", { slug: "gmail" }, a)).json()).ok);
  // Gmail (OAuth con PKCE y cliente secreto)
  let c = await connect(a, "gmail", "G-OK"); const u = new URL(c.j.url);
  t("la URL de Google lleva PKCE, scopes de Gmail y retorno a /connectors/callback", u.host === "accounts.google.com" && u.searchParams.get("code_challenge_method") === "S256" && /gmail\.readonly/.test(u.searchParams.get("scope")) && u.searchParams.get("redirect_uri") === B + "/connectors/callback" && u.searchParams.get("access_type") === "offline", c.j.url);
  t("al volver vuelve a la app con ?conn=ok", c.r.status === 302 && c.r.headers.get("location") === "/?conn=ok&c=gmail", c.r.headers.get("location"));
  const raw = db.prepare("SELECT data FROM connections").all().map((x) => x.data).join("|");
  t("los tokens se guardan cifrados (no aparecen en claro)", raw.length > 40 && !/ya29|refresh/.test(raw));
  t("el estado no se puede reutilizar", (await call(`/connectors/callback?state=${c.st}&code=G-OK`, {}, a)).headers.get("location")?.startsWith("/?conn=err"));
  t("un código falso no vincula nada", (await call(`/connectors/callback?state=zzz&code=nope`, {}, a)).headers.get("location")?.startsWith("/?conn=err"));
  t("otro usuario no ve ni usa mi Gmail", !(await (await call("/connectors", {}, b)).json()).list.find((x) => x.id === "gmail").connected && !(await (await post("/connectors/run", { action: "gmail.list", args: {} }, b)).json()).ok);
  r = await (await post("/connectors/run", { action: "gmail.list", args: { max: 2 } }, a)).json();
  t("gmail.list devuelve los correos y refresca el token caducado", r.ok && r.data.length === 2 && r.data[0].asunto === "Asunto m1" && seen.some((x) => x.auth === "Bearer ya29.refreshed"), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "gmail.send", args: { to: "lorenzo@example.com", subject: "Hola", body: "Cuerpo" } }, a)).json();
  t("enviar un correo sin confirmación se rechaza", !r.ok && /confirmación/.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "gmail.send", confirm: true, args: { to: "lorenzo@example.com", subject: "Cumple\r\nBcc: espia@x.com", body: "Feliz cumple ñandú" } }, a)).json();
  const sent = seen.filter((x) => x.s.endsWith("/messages/send")).at(-1), mime = Buffer.from(JSON.parse(sent.body).raw, "base64url").toString();
  t("con confirmación se envía; destinatario correcto y sin inyección de cabeceras", r.ok && /^To: lorenzo@example\.com/m.test(mime) && !/^Bcc:/m.test(mime) && /=\?UTF-8\?B\?/.test(mime), mime);
  t("un destinatario inválido se rechaza", !(await (await post("/connectors/run", { action: "gmail.send", confirm: true, args: { to: "no-es-correo", subject: "a", body: "b" } }, a)).json()).ok);
  failRefresh = true; db.prepare("UPDATE connections SET updated=updated").run();
  // Telegram (token pegado por el usuario)
  r = await (await post("/connectors/save", { id: "telegram", fields: { bot_token: "malo", chat_id: "1" } }, a)).json(); t("un token de Telegram inválido se rechaza", !r.ok);
  r = await (await post("/connectors/save", { id: "telegram", fields: { bot_token: "123456789:AAH-abcdefghijklmnopqrstuvwxyz012345", chat_id: "98765" } }, a)).json(); t("se guarda un token de Telegram válido", r.ok);
  r = await (await post("/connectors/run", { action: "telegram.send", confirm: true, args: { text: "Hola desde Calex" } }, a)).json();
  t("telegram.send llama al bot con el chat correcto", r.ok && seen.some((x) => x.s.includes("api.telegram.org/bot123456789:") && /98765/.test(x.body)), JSON.stringify(r));
  t("las acciones de escritura no se ejecutan por GET ni sin sesión", (await call("/connectors/run")).status === 401);
  // GitHub (token personal: funciona aunque el servidor no tenga claves OAuth de GitHub)
  r = await call("/connectors", {}, a); j = await r.json(); const gh = j.list.find((x) => x.id === "github");
  t("GitHub queda habilitado para vincular con token personal", gh.ready && gh.kind === "token" && gh.fields && gh.fields[0].k === "token", JSON.stringify(gh));
  t("GitHub OAuth sin claves del servidor no inicia redirección", /token personal/.test((await (await post("/connectors/connect", { id: "github" }, a)).json()).error || ""));
  r = await (await post("/connectors/save", { id: "github", fields: { token: "malo" } }, a)).json(); t("un token de GitHub inválido se rechaza", !r.ok);
  r = await (await post("/connectors/save", { id: "github", fields: { token: "ghp_" + "A".repeat(36) } }, a)).json(); t("se guarda un token de GitHub válido", r.ok);
  r = await (await post("/connectors/run", { action: "github.repos", args: {} }, a)).json();
  t("github.repos usa el token personal y devuelve los repos", r.ok && r.data[0].repo === "fede/calex" && seen.some((x) => x.s.startsWith("https://api.github.com/user/repos") && x.auth === "Bearer ghp_" + "A".repeat(36)), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "github.issue_create", args: { repo: "fede/calex", title: "Bug" } }, a)).json();
  t("github.issue_create pide confirmación", !r.ok && /confirmación/.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "github.issue_create", confirm: true, args: { repo: "fede/calex", title: "Bug" } }, a)).json();
  t("github.issue_create confirmada crea la incidencia", r.ok && r.data.creada && r.data.n === 7 && seen.some((x) => x.method === "POST" && x.s.endsWith("/repos/fede/calex/issues") && /"title":"Bug"/.test(x.body)), JSON.stringify(r));
  // Spotify (PKCE sin secreto)
  c = await connect(a, "spotify", "S-OK"); t("Spotify se vincula con PKCE sin secreto", c.r.headers.get("location") === "/?conn=ok&c=spotify" && !new URL(c.j.url).searchParams.has("client_secret"));
  r = await (await call("/connectors/music", {}, a)).json();
  t("la isla recibe la canción actual", r.provider === "spotify" && r.titulo === "Canción" && r.artista === "Artista" && r.sonando && r.imagen.startsWith("https://i.scdn.co/") && r.duracion === 200000, JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "spotify.next", args: {} }, a)).json();
  t("sin Premium el error es claro", !r.ok && /Premium/.test(r.error), JSON.stringify(r));
  spotifyPremium = true; r = await (await post("/connectors/run", { action: "spotify.next", args: {} }, a)).json(); t("con Premium adelanta la canción", r.ok && seen.some((x) => x.s.endsWith("/me/player/next") && x.method === "POST"));
  r = await (await post("/connectors/run", { action: "spotify.volume", args: { percent: 250 } }, a)).json(); t("el volumen se limita a 0-100", r.ok && seen.some((x) => x.s.endsWith("volume_percent=100")));
  // la IA conoce los conectores vinculados
  await post("/profile", { name: "Zoe", tone: "friendly", avatar: { kind: "valen" }, consent: { terms: "2026-11", over13: true } }, a);
  await post("/chat", { message: "hola", music: true }, a);
  const sys = lastAI.input.messages[0].content;
  t("el prompt de la IA incluye los conectores vinculados y la música", /gmail\.list/.test(sys) && /telegram\.send/.test(sys) && /music\.next/.test(sys) && /calex-action/.test(sys) && !/spotify\.next/.test(sys));
  await post("/profile", { name: "Ana", tone: "friendly", avatar: { kind: "valen" }, consent: { terms: "2026-11", over13: true } }, b); await post("/chat", { message: "hola" }, b);
  t("quien no vinculó nada no ve conectores en su prompt", !/CONECTORES/.test(lastAI.input.messages[0].content));
  await post("/connectors/disconnect", { id: "gmail" }, a); t("desvincular borra la conexión", !(await (await call("/connectors", {}, a)).json()).list.find((x) => x.id === "gmail").connected);
  // ---- Composio: miles de apps (API simulada) ----
  env.COMPOSIO_API_KEY = "ck-prueba";
  r = await (await call("/connectors", {}, a)).json();
  t("con clave, Composio aparece activado y sin apps al principio", r.composio && r.composio.ready === true && r.composio.conectados.length === 0, JSON.stringify(r.composio));
  let cat = await (await call("/connectors/composio/catalogo?q=mail", {}, a)).json();
  t("el catálogo de Composio busca con la clave en el servidor y filtra slugs/logos peligrosos", cat.ready && cat.items.length === 1 && cat.items[0].slug === "gmail" && cat.items[0].logo.startsWith("https://") && cat.items[0].tools === 42 && cxCalls.some((x) => x.pth === "/toolkits" && x.q.search === "mail" && x.q.limit === "24"), JSON.stringify(cat));
  const antes = cxCalls.filter((x) => x.pth === "/toolkits").length;
  cat = await (await call("/connectors/composio/catalogo?q=mail", {}, a)).json();
  t("el catálogo se guarda en caché unos minutos", cat.items.length === 1 && cxCalls.filter((x) => x.pth === "/toolkits").length === antes);
  cat = await (await call("/connectors/composio/catalogo", {}, a)).json();
  t("catálogo general: descarta slugs inválidos y logos sin https, y pagina", cat.items.every((x) => /^[a-z0-9_]+$/.test(x.slug) && (!x.logo || x.logo.startsWith("https://"))) && !cat.items.some((x) => x.slug === "mal o") && cat.items.find((x) => x.slug === "conlogo").logo === "" && cat.next === "cur2", JSON.stringify(cat));
  let cxs = await (await post("/connectors/composio/connect", { slug: "../malo" }, a)).json(); t("slug de app inválido se rechaza", !cxs.ok);
  cxs = await (await post("/connectors/composio/connect", { slug: "roto" }, a)).json(); t("app inexistente en Composio devuelve error claro", !cxs.ok && /Toolkit not found/.test(cxs.error), JSON.stringify(cxs));
  cxs = await (await post("/connectors/composio/connect", { slug: "gmail" }, a)).json();
  t("conectar crea la configuración de auth gestionada y devuelve el enlace de Composio", cxs.ok && cxs.url === "https://app.composio.dev/link/ca_gmail" && cxAuthPosts.length === 1 && cxAuthPosts[0].auth_config.type === "use_composio_managed_auth" && cxAuthPosts[0].toolkit.slug === "gmail", JSON.stringify(cxs));
  r = await (await call("/connectors", {}, a)).json();
  t("queda como pendiente de terminar y al abrir el panel se consulta el estado", r.composio.conectados.find((x) => x.slug === "gmail")?.status === "INITIATED" && r.composio.conectados.find((x) => x.slug === "gmail")?.name === "Gmail", JSON.stringify(r.composio));
  cxs = await (await post("/connectors/composio/connect", { slug: "notion" }, a)).json();
  t("otra app crea su propia configuración de auth gestionada", cxs.ok && cxs.url.endsWith("ca_notion") && cxAuthPosts.length === 2, JSON.stringify(cxs));
  let syn = await (await post("/connectors/composio/sync", { slug: "gmail" }, a)).json();
  t("sincronizar sin terminar en Composio la deja pendiente", syn.ok && syn.accounts.find((x) => x.slug === "gmail").status === "INITIATED", JSON.stringify(syn));
  cxAccounts.find((x) => x.id === "ca_gmail").status = "ACTIVE";
  syn = await (await post("/connectors/composio/sync", { slug: "gmail" }, a)).json();
  t("cuando el usuario termina en Composio, la app queda vinculada", syn.ok && syn.accounts.find((x) => x.slug === "gmail").status === "ACTIVE", JSON.stringify(syn));
  r = await (await call("/connectors", {}, a)).json();
  t("el panel muestra la app de Composio vinculada con su nombre", r.composio.conectados.find((x) => x.slug === "gmail")?.status === "ACTIVE" && r.composio.conectados.find((x) => x.slug === "gmail")?.logo.includes("logos.composio.dev"), JSON.stringify(r.composio));
  await post("/chat", { message: "hola" }, a);
  const sysCx = lastAI.input.messages[0].content;
  t("el prompt de la IA incluye las apps de Composio vinculadas y cómo usarlas", /Composio \(gmail\)/.test(sysCx) && /composio\.call/.test(sysCx) && /composio\.tools/.test(sysCx) && /NOTION_SEARCH_PAGES/.test(sysCx), sysCx.slice(-600));
  r = await (await post("/connectors/run", { action: "composio.call", args: { tool: "GMAIL_FETCH_EMAILS", args: { query: "factura", max_results: 2 } } }, a)).json();
  const runCx = cxRuns.at(-1);
  t("una herramienta de lectura de Composio corre sin confirmación y devuelve los datos", r.ok && r.data.messages[0].subject === "Hola" && r.data.connected === "ca_gmail" && runCx.tool === "GMAIL_FETCH_EMAILS" && runCx.body.connected_account_id === "ca_gmail" && /^calex_/.test(runCx.body.user_id) && runCx.body.arguments.query === "factura" && cxCalls.some((x) => x.pth.startsWith("/tools/execute/") ), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", args: { tool: "GMAIL_SEND_EMAIL", args: { recipient_email: "ana@example.com", subject: "Hola", body: "Texto" } } }, a)).json();
  t("enviar un correo por Composio sin confirmación se rechaza", !r.ok && /confirmación/.test(r.error) && cxRuns.at(-1).tool === "GMAIL_FETCH_EMAILS", JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", confirm: true, args: { tool: "GMAIL_SEND_EMAIL", args: { recipient_email: "ana@example.com", subject: "Hola", body: "Texto" } } }, a)).json();
  t("con confirmación, Composio envía el correo con los argumentos exactos", r.ok && r.data.sent === true && cxRuns.at(-1).tool === "GMAIL_SEND_EMAIL" && cxRuns.at(-1).body.arguments.recipient_email === "ana@example.com", JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", confirm: true, args: { tool: "GMAIL_FAIL", args: {} } }, a)).json();
  t("si Composio informa error, se muestra el motivo", !r.ok && /Cuenta suspendida/.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.tools", args: { toolkit: "gmail", q: "enviar" } }, a)).json();
  t("composio.tools lista las herramientas de la app con sus datos", r.ok && r.data.length === 2 && r.data[1].tool === "GMAIL_SEND_EMAIL" && r.data[1].args.includes("recipient_email") && cxCalls.some((x) => x.pth === "/tools" && x.q.toolkit_slug === "gmail" && x.q.query === "enviar"), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", confirm: true, args: { tool: "NOTION_CREATE_PAGE", args: {} } }, b)).json();
  t("otro usuario no puede usar las apps de Composio ajenas", !r.ok && /vinculada/.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", args: { tool: "mal tool!" } }, a)).json();
  t("nombre de herramienta inválido se rechaza", !r.ok && /no válida/i.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/run", { action: "composio.call", confirm: true, args: { tool: "NOTION_CREATE_PAGE", args: {} } }, a)).json();
  t("una app pendiente no ejecuta herramientas hasta terminar la vinculación", !r.ok && /todavía no está activa/.test(r.error), JSON.stringify(r));
  r = await (await post("/connectors/composio/disconnect", { slug: "gmail" }, a)).json();
  const r2 = await (await call("/connectors", {}, a)).json();
  t("desvincular una app de Composio revoca la cuenta y la quita", r.ok && cxDeleted.includes("ca_gmail") && !r2.composio.conectados.some((x) => x.slug === "gmail") && r2.composio.conectados.some((x) => x.slug === "notion"), JSON.stringify(r2.composio));
  cxs = await (await post("/connectors/composio/connect", { slug: "gmail" }, a)).json();
  t("al volver a conectar la misma app se reutiliza su configuración de auth", cxs.ok && cxs.url.endsWith("ca_gmail") && cxAuthPosts.length === 2, JSON.stringify(cxs));
  r = await (await call("/connectors/composio/catalogo", {}, b)).json();
  t("el catálogo de Composio es el mismo para cualquier usuario con sesión", r.ready && r.items.length >= 2);
} catch (e) { bad++; console.log("FALLÓ:", e.stack || e); }
{ db.exec("DELETE FROM hits"); const ck = await guest(); const j = await (await post("/connectors/connect", { id: "google" }, ck)).json(); if (!j.url) console.log("respuesta:", JSON.stringify(j), String(ck).slice(0, 12)); const u = new URL(j.url), sc = u.searchParams.get("scope");
  const r = await call("/connectors/callback?code=G-OK&state=" + u.searchParams.get("state"), {}, ck); const l = (await (await call("/connectors", {}, ck)).json()).list.filter((x) => x.connected).map((x) => x.id).sort().join();
  t("todo Google: un solo permiso vincula Gmail, Calendar y Drive", /gmail\.send/.test(sc) && /calendar\.events/.test(sc) && /drive\.readonly/.test(sc) && r.status === 302 && l === "calendar,drive,gmail", sc + " | " + r.status + " | " + l); }
console.log(`\n${pass} correctas, ${bad} fallidas.`); process.exit(bad ? 1 : 0);
