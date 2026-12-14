// Conectores (estilo «apps» de ChatGPT): vincular Gmail, Calendar, Drive, Spotify, GitHub, Telegram… y que la IA los use.
// Un solo archivo para Calex (Cloudflare Worker) y Dot (Node): solo usa fetch y WebCrypto.
// El almacenamiento lo pone quien lo usa («store»); los tokens se guardan CIFRADOS (AES-GCM).
const enc = new TextEncoder(), dec = new TextDecoder();
const b64u = (u8) => btoa(String.fromCharCode(...new Uint8Array(u8))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const rnd = (n = 24) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const clip = (s, n) => String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, n);

// ---------- cifrado de tokens ----------
export async function makeVault(secret) {
  const key = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("calex-conectores|" + secret)), "AES-GCM", false, ["encrypt", "decrypt"]);
  return {
    async seal(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64u(iv) + "." + b64u(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(obj)))); },
    async open(s) { const [iv, ct] = String(s).split("."); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv) }, key, unb64u(ct)))); },
  };
}

// ---------- proveedores OAuth ----------
const PROVIDERS = {
  google: { auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", id: "GOOGLE_CLIENT_ID", secret: "GOOGLE_CLIENT_SECRET", pkce: true, extra: { access_type: "offline", prompt: "consent", include_granted_scopes: "true" } },
  spotify: { auth: "https://accounts.spotify.com/authorize", token: "https://accounts.spotify.com/api/token", id: "SPOTIFY_CLIENT_ID", secret: null, pkce: true, extra: {} },
  github: { auth: "https://github.com/login/oauth/authorize", token: "https://github.com/login/oauth/access_token", id: "GITHUB_CLIENT_ID", secret: "GITHUB_CLIENT_SECRET", pkce: false, extra: {} },
};
const G = "https://www.googleapis.com/auth/";

// w: 0 = lee (la IA recibe el resultado) · 1 = control (se ejecuta sola, ej. música) · 2 = envía o crea algo (el usuario lo confirma antes)
export const CONNECTORS = {
  gmail: { name: "Gmail", icon: "Gm", cat: "Correo", kind: "oauth", prov: "google", scope: G + "gmail.readonly " + G + "gmail.send", desc: "Lee tus últimos correos y envía mensajes (siempre con tu confirmación).",
    actions: { "gmail.list": { w: 0, d: "lista correos recientes", a: '{"q":"búsqueda opcional como en Gmail","max":5}' }, "gmail.read": { w: 0, d: "lee un correo completo", a: '{"id":"..."}' }, "gmail.send": { w: 2, d: "envía un correo", a: '{"to":"a@b.com","subject":"...","body":"..."}' } } },
  calendar: { name: "Google Calendar", icon: "Ca", cat: "Agenda", kind: "oauth", prov: "google", scope: G + "calendar.events", desc: "Mira tu agenda y crea eventos.",
    actions: { "calendar.list": { w: 0, d: "próximos eventos", a: '{"days":7}' }, "calendar.create": { w: 2, d: "crea un evento", a: '{"title":"...","start":"2026-11-25T18:00","end":"2026-11-25T19:00","description":""}' } } },
  drive: { name: "Google Drive", icon: "Dr", cat: "Archivos", kind: "oauth", prov: "google", scope: G + "drive.readonly", desc: "Busca y lee tus documentos.",
    actions: { "drive.search": { w: 0, d: "busca archivos por nombre", a: '{"q":"texto","max":8}' }, "drive.read": { w: 0, d: "lee el texto de un documento", a: '{"id":"..."}' } } },
  spotify: { name: "Spotify", icon: "Sp", cat: "Música", kind: "oauth", prov: "spotify", scope: "user-read-playback-state user-modify-playback-state user-read-currently-playing", desc: "Controla tu música mientras charlas: pausa, adelanta, sube el volumen o pide una canción. (El control requiere Spotify Premium.)", music: true,
    actions: { "spotify.now": { w: 0, d: "qué suena ahora", a: "{}" }, "spotify.play": { w: 1, d: "reproduce (con query busca esa canción)", a: '{"query":"opcional"}' }, "spotify.pause": { w: 1, d: "pausa", a: "{}" }, "spotify.next": { w: 1, d: "siguiente canción", a: "{}" }, "spotify.prev": { w: 1, d: "canción anterior", a: "{}" }, "spotify.volume": { w: 1, d: "volumen 0-100", a: '{"percent":50}' } } },
  github: { name: "GitHub", icon: "Gh", cat: "Código", kind: "oauth", prov: "github", scope: "read:user repo", tok: true, desc: "Mira tus repositorios e incidencias y crea incidencias.", fields: [{ k: "token", l: "Token de GitHub (Settings → Developer settings → Personal access tokens; permisos repo)", re: /^(gh[pousr]_[A-Za-z0-9]{30,120}|github_pat_[A-Za-z0-9_]{20,200})$/ }],
    actions: { "github.repos": { w: 0, d: "tus repositorios recientes", a: "{}" }, "github.issues": { w: 0, d: "incidencias abiertas de un repo", a: '{"repo":"usuario/nombre"}' }, "github.issue_create": { w: 2, d: "crea una incidencia", a: '{"repo":"usuario/nombre","title":"...","body":"..."}' } } },
  telegram: { name: "Telegram", icon: "Tg", cat: "Mensajes", kind: "token", desc: "Envía mensajes a un chat tuyo mediante un bot de Telegram.", fields: [{ k: "bot_token", l: "Token del bot (de @BotFather)", re: /^\d{6,12}:[\w-]{30,50}$/ }, { k: "chat_id", l: "ID del chat", re: /^-?\d{3,20}$/ }],
    actions: { "telegram.send": { w: 2, d: "envía un mensaje", a: '{"text":"..."}' } } },
  discord: { name: "Discord", icon: "Di", cat: "Mensajes", kind: "token", desc: "Publica mensajes en un canal con un webhook.", fields: [{ k: "webhook", l: "URL del webhook", re: /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/ }],
    actions: { "discord.send": { w: 2, d: "publica un mensaje", a: '{"text":"..."}' } } },
  slack: { name: "Slack", icon: "Sl", cat: "Mensajes", kind: "token", desc: "Publica mensajes en un canal con un webhook entrante.", fields: [{ k: "webhook", l: "URL del webhook", re: /^https:\/\/hooks\.slack\.com\/services\/[\w/]+$/ }],
    actions: { "slack.send": { w: 2, d: "publica un mensaje", a: '{"text":"..."}' } } },
  ntfy: { name: "Avisos al celular (ntfy)", icon: "Nt", cat: "Avisos", kind: "token", desc: "Te manda avisos al celular con la app gratuita ntfy.", fields: [{ k: "topic", l: "Tu tema secreto (ej. calex-fede-7342)", re: /^[A-Za-z0-9_-]{6,64}$/ }],
    actions: { "ntfy.send": { w: 1, d: "te manda un aviso al celular", a: '{"title":"...","text":"..."}' } } },
  todoist: { name: "Todoist", icon: "To", cat: "Tareas", kind: "token", desc: "Lee y crea tus tareas.", fields: [{ k: "token", l: "Token de API (Todoist → Ajustes → Integraciones)", re: /^[\w]{20,60}$/ }],
    actions: { "todoist.list": { w: 0, d: "tareas pendientes", a: "{}" }, "todoist.add": { w: 1, d: "crea una tarea", a: '{"content":"...","due":"mañana (opcional)"}' } } },
};
export const actionInfo = (name) => { const [c] = String(name).split("."); const a = CONNECTORS[c]?.actions?.[name]; return a ? { connector: c, ...a } : null; };

// ---------- ayuda para el prompt de la IA ----------
const MUSIC_LINES = ['- music.now {}: qué canción suena ahora', '- music.play {"query":"opcional, solo con Spotify"}: reproduce o continúa', "- music.pause {}: pausa", "- music.next {}: siguiente canción", "- music.prev {}: canción anterior", '- music.volume {"percent":50}: volumen 0-100 (solo con Spotify)'];
const CX_LINES = ['- composio.tools {"toolkit":"notion","q":"opcional"}: lista las herramientas de una app de Composio vinculada (para saber el nombre exacto y qué datos pide)', '- composio.call {"tool":"NOTION_SEARCH_PAGES","args":{...}}: ejecuta una herramienta de Composio; las de lectura ("LIST", "GET", "FETCH", "SEARCH"…) se ejecutan solas y las que envían, crean, borran o modifican (SEND, CREATE, DELETE, UPDATE, POST…) piden confirmación al usuario'];
export function promptFor(ids, { music = false, composio = [] } = {}) {
  const on = ids.filter((i) => CONNECTORS[i]), mus = music || on.includes("spotify"), cx = Array.isArray(composio) ? composio.filter((s) => /^[a-z0-9_]{1,60}$/.test(s)) : [];
  if (!on.length && !mus && !cx.length) return "";
  const rest = on.filter((i) => i !== "spotify"), lines = rest.flatMap((i) => Object.entries(CONNECTORS[i].actions).map(([n, a]) => "- " + n + " " + a.a + ": " + a.d + (a.w === 2 ? " (pide confirmación al usuario)" : ""))).concat(mus ? MUSIC_LINES : []).concat(cx.length ? CX_LINES : []);
  const names = rest.map((i) => CONNECTORS[i].name).concat(mus ? ["Música"] : []).concat(cx.length ? ["Composio (" + cx.join(", ") + ")"] : []), fence = "```";
  return "\n\nCONECTORES VINCULADOS por el usuario: " + names.join(", ") + ". Para usarlos, responde con una frase breve y UN bloque " + fence + "calex-action que contenga solo este JSON: {\"action\":\"nombre\",\"args\":{...}}. Acciones:\n" + lines.join("\n")
    + (cx.length ? "\nComposio: las apps vinculadas son " + cx.join(", ") + ". Los nombres de herramienta de Composio son MAYÚSCULAS con guiones bajos; si no sabés el nombre exacto o qué argumentos pide, primero usa composio.tools con el toolkit (ej. {\"toolkit\":\"" + cx[0] + "\",\"q\":\"lo que buscas\"}) y después composio.call con la herramienta y sus args. Nunca inventes herramientas." : "")
    + "\nReglas: usa un conector solo cuando el usuario lo pida o sea claramente lo que necesita; nunca inventes correos, eventos ni resultados; tras una acción de lectura recibirás un mensaje que empieza con ⟦resultado⟧ con los datos: úsalos para responder (no muestres el JSON crudo); si falta un dato (destinatario, hora…), pregúntalo en vez de adivinar. Las fechas van como AAAA-MM-DDTHH:MM en hora de Argentina; hoy es " + new Date().toISOString().slice(0, 10) + ".";
}

// ---------- OAuth ----------
const oauthReady = (c, env) => { const p = PROVIDERS[c.prov]; return !!(env[p.id] && (!p.secret || env[p.secret])); };
const ready = (c, env) => { if (c.kind !== "oauth") return true; return !!c.tok || oauthReady(c, env); };
export async function describe(uid, { env, store }) {
  const mine = await store.all(uid);
  return Object.entries(CONNECTORS).map(([id, c]) => ({ id, name: c.name, icon: c.icon, cat: c.cat, kind: c.kind === "oauth" && c.tok && !oauthReady(c, env) ? "token" : c.kind, desc: c.desc, music: !!c.music, ready: ready(c, env), connected: !!mine[id], at: mine[id]?.at || 0,
    fields: c.fields?.map((f) => ({ k: f.k, l: f.l })), actions: Object.fromEntries(Object.entries(c.actions).map(([k, v]) => [k, v.w])), need: !ready(c, env) ? PROVIDERS[c.prov].id : "" }));
}
export const connectedIds = async (uid, ctx) => Object.keys(await ctx.store.all(uid));

// «todo Google»: un solo permiso vincula Gmail, Calendar y Drive a la vez
const DE_GOOGLE = () => Object.entries(CONNECTORS).filter(([, c]) => c.kind === "oauth" && c.prov === "google");
const conector = (id) => (id === "google" ? { name: "Google", kind: "oauth", prov: "google", scope: [...new Set(DE_GOOGLE().flatMap(([, c]) => c.scope.split(" ")))].join(" ") } : CONNECTORS[id]);
export async function begin(id, { env, uid, store, base, app }) {
  const c = conector(id); if (!c || c.kind !== "oauth") throw new Error("Conector desconocido");
  if (!oauthReady(c, env)) throw new Error(c.tok ? "Vincula " + c.name + " con tu token personal desde Configuración → Conectores" : "Este conector aún no está activado en el servidor (falta " + PROVIDERS[c.prov].id + ")");
  const p = PROVIDERS[c.prov], state = rnd(18), verifier = p.pkce ? rnd(32) : null;
  const qs = new URLSearchParams({ client_id: env[p.id], redirect_uri: base + "/connectors/callback", response_type: "code", scope: c.scope, state, ...p.extra });
  if (verifier) { qs.set("code_challenge", b64u(await crypto.subtle.digest("SHA-256", enc.encode(verifier)))); qs.set("code_challenge_method", "S256"); }
  await store.putState(state, { uid, id, verifier, app: !!app }, 600000);
  return p.auth + "?" + qs;
}
async function exchange(p, env, body) {
  const form = new URLSearchParams({ client_id: env[p.id], ...body }); if (p.secret) form.set("client_secret", env[p.secret]);
  const r = await fetch(p.token, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: form }), j = await r.json().catch(() => ({}));
  if (!r.ok || j.error || !j.access_token) throw new Error(j.error_description || j.error || "el proveedor rechazó la petición");
  return j;
}
export async function finish(params, { env, store, base }) {
  const st = await store.takeState(params.get("state") || ""); if (!st) throw Object.assign(new Error("El enlace caducó. Inténtalo de nuevo."), { app: false });
  const fail = (m) => Object.assign(new Error(m), { app: st.app, id: st.id });
  if (params.get("error")) throw fail("Cancelaste la vinculación");
  const c = conector(st.id), p = PROVIDERS[c.prov];
  let j; try { j = await exchange(p, env, { grant_type: "authorization_code", code: params.get("code") || "", redirect_uri: base + "/connectors/callback", ...(st.verifier && { code_verifier: st.verifier }) }); } catch (e) { throw fail("No se pudo vincular " + c.name + ": " + e.message); }
  const ficha = { access: j.access_token, refresh: j.refresh_token || "", exp: j.expires_in ? Date.now() + j.expires_in * 1000 : 0, at: Date.now() };
  // si en Google se desmarcó algún permiso, solo queda vinculado lo que sí se autorizó
  const dados = j.scope ? new Set(String(j.scope).split(/\s+/)) : null, ids = st.id === "google" ? DE_GOOGLE().filter(([, x]) => !dados || x.scope.split(" ").every((s) => dados.has(s))).map(([k]) => k) : [st.id];
  if (!ids.length) throw fail("No se autorizó ningún permiso de Google");
  for (const k of ids) await store.put(st.uid, k, ficha);
  return { id: st.id === "google" ? ids[0] : st.id, app: st.app };
}
export async function saveToken(id, fields, { uid, store }) {
  const c = CONNECTORS[id]; if (!c || (c.kind !== "token" && !c.tok)) throw new Error("Conector desconocido");
  const d = {}; for (const f of c.fields) { const v = String(fields?.[f.k] ?? "").trim(); if (!f.re.test(v)) throw new Error("Revisa el campo «" + f.l + "»"); d[f.k] = v; }
  await store.put(uid, id, { ...d, at: Date.now() }); return true;
}
export const disconnect = (id, { uid, store }) => store.del(uid, id);

// ---------- ejecutar acciones ----------
const need = (v, what) => { if (v === undefined || v === null || String(v).trim() === "") throw new Error("Falta " + what); return v; };
const mail = (s) => { s = String(s || "").trim(); if (!/^[^\s<>",;]+@[^\s<>",;]+\.[^\s<>",;]+$/.test(s)) throw new Error("Correo no válido: " + clip(s, 40)); return s; };
const b64 = (s) => { const u = enc.encode(s); let r = ""; for (let i = 0; i < u.length; i += 0x8000) r += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(r); };
const hdr = (m, n) => m?.payload?.headers?.find((h) => h.name.toLowerCase() === n)?.value || "";
function bodyText(part) { if (!part) return ""; if (part.mimeType === "text/plain" && part.body?.data) return dec.decode(unb64u(part.body.data)); for (const s of part.parts || []) { const t = bodyText(s); if (t) return t; } if (part.mimeType === "text/html" && part.body?.data) return dec.decode(unb64u(part.body.data)).replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " "); return ""; }
const TZ = "America/Argentina/Buenos_Aires";

const IMPL = {
  async "gmail.list"(a, c) { const n = Math.max(1, Math.min(10, +a.max || 5)), l = await c.json(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${n}${a.q ? "&q=" + encodeURIComponent(clip(a.q, 200)) : "&labelIds=INBOX"}`);
    const ms = await Promise.all((l.messages || []).map((m) => c.json(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`)));
    return ms.map((m) => ({ id: m.id, de: hdr(m, "from"), asunto: hdr(m, "subject"), fecha: hdr(m, "date"), resumen: clip(m.snippet, 160) })); },
  async "gmail.read"(a, c) { const m = await c.json(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(need(a.id, "el id"))}?format=full`); return { de: hdr(m, "from"), para: hdr(m, "to"), asunto: hdr(m, "subject"), fecha: hdr(m, "date"), texto: clip(bodyText(m.payload), 4000) }; },
  async "gmail.send"(a, c) { const to = mail(a.to), subj = clip(need(a.subject, "el asunto"), 200).replace(/[\r\n]+/g, " "), body = clip(need(a.body, "el texto"), 8000);
    const raw = `To: ${to}\r\nSubject: =?UTF-8?B?${b64(subj)}?=\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(body).replace(/(.{76})/g, "$1\r\n")}`;
    await c.json("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", body: { raw: b64u(enc.encode(raw)) } }); return { enviado: true, para: to }; },
  async "calendar.list"(a, c) { const d = Math.max(1, Math.min(60, +a.days || 7)), now = new Date(), qs = new URLSearchParams({ timeMin: now.toISOString(), timeMax: new Date(now.getTime() + d * 864e5).toISOString(), singleEvents: "true", orderBy: "startTime", maxResults: "15" });
    const r = await c.json("https://www.googleapis.com/calendar/v3/calendars/primary/events?" + qs); return (r.items || []).map((e) => ({ titulo: e.summary || "(sin título)", inicio: e.start?.dateTime || e.start?.date, fin: e.end?.dateTime || e.end?.date, lugar: e.location || "" })); },
  async "calendar.create"(a, c) { const cl = (v) => String(v || "").replace(/(Z|[+-]dd:dd)$/, "").slice(0, 19), ok = (v) => /^d{4}-dd-ddTdd:dd(:dd)?$/.test(v), plus = (v) => new Date(v + (v.length === 16 ? ":00Z" : "Z")).getTime() + 36e5;
    const st = cl(need(a.start, "la fecha de inicio")); if (!ok(st)) throw new Error("Fecha de inicio no válida (usa AAAA-MM-DDTHH:MM)");
    let en = cl(a.end); if (!ok(en)) en = new Date(plus(st)).toISOString().slice(0, 19);
    const r = await c.json("https://www.googleapis.com/calendar/v3/calendars/primary/events", { method: "POST", body: { summary: clip(need(a.title, "el título"), 150), description: clip(a.description, 1000), start: { dateTime: st, timeZone: TZ }, end: { dateTime: en, timeZone: TZ } } }); return { creado: true, titulo: r.summary, enlace: r.htmlLink }; },
  async "drive.search"(a, c) { const q = clip(need(a.q, "qué buscar"), 100).replace(/['\\]/g, " "), r = await c.json("https://www.googleapis.com/drive/v3/files?" + new URLSearchParams({ q: `name contains '${q}' and trashed=false`, pageSize: String(Math.max(1, Math.min(15, +a.max || 8))), fields: "files(id,name,mimeType,modifiedTime)" }));
    return r.files || []; },
  async "drive.read"(a, c) { const id = encodeURIComponent(need(a.id, "el id")), meta = await c.json(`https://www.googleapis.com/drive/v3/files/${id}?fields=name,mimeType`);
    const u = meta.mimeType.startsWith("application/vnd.google-apps.") ? `https://www.googleapis.com/drive/v3/files/${id}/export?mimeType=text/plain` : /^text\/|json$/.test(meta.mimeType) ? `https://www.googleapis.com/drive/v3/files/${id}?alt=media` : null;
    if (!u) throw new Error("Ese tipo de archivo no se puede leer como texto"); return { nombre: meta.name, texto: clip(await c.text(u), 6000) }; },
  async "spotify.now"(a, c) { const r = await c.raw("https://api.spotify.com/v1/me/player"); if (r.status === 204) return { activo: false }; const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || "Spotify no respondió"); const t = j.item || {};
    return { activo: true, sonando: !!j.is_playing, titulo: t.name || "", artista: (t.artists || []).map((x) => x.name).join(", "), album: t.album?.name || "", imagen: t.album?.images?.[1]?.url || t.album?.images?.[0]?.url || "", progreso: j.progress_ms || 0, duracion: t.duration_ms || 0, volumen: j.device?.volume_percent ?? null, dispositivo: j.device?.name || "" }; },
  async "spotify.play"(a, c) { let body; if (a.query) { const s = await c.json("https://api.spotify.com/v1/search?" + new URLSearchParams({ q: clip(a.query, 100), type: "track", limit: "1" })), t = s.tracks?.items?.[0]; if (!t) throw new Error("No encontré esa canción"); body = { uris: [t.uri] }; await c.spot("PUT", "https://api.spotify.com/v1/me/player/play", body); return { reproduciendo: t.name + " — " + t.artists.map((x) => x.name).join(", ") }; }
    await c.spot("PUT", "https://api.spotify.com/v1/me/player/play"); return { ok: true }; },
  async "spotify.pause"(a, c) { await c.spot("PUT", "https://api.spotify.com/v1/me/player/pause"); return { ok: true }; },
  async "spotify.next"(a, c) { await c.spot("POST", "https://api.spotify.com/v1/me/player/next"); return { ok: true }; },
  async "spotify.prev"(a, c) { await c.spot("POST", "https://api.spotify.com/v1/me/player/previous"); return { ok: true }; },
  async "spotify.volume"(a, c) { const v = Math.max(0, Math.min(100, Math.round(+a.percent))); if (isNaN(v)) throw new Error("Falta el volumen"); await c.spot("PUT", "https://api.spotify.com/v1/me/player/volume?volume_percent=" + v); return { volumen: v }; },
  async "github.repos"(a, c) { const r = await c.json("https://api.github.com/user/repos?sort=updated&per_page=10"); return r.map((x) => ({ repo: x.full_name, privado: x.private, descripcion: clip(x.description, 100), actualizado: x.updated_at })); },
  async "github.issues"(a, c) { const r = need(a.repo, "el repositorio"); if (!/^[\w.-]+\/[\w.-]+$/.test(r)) throw new Error("Repositorio no válido"); const j = await c.json(`https://api.github.com/repos/${r}/issues?state=open&per_page=10`); return j.map((x) => ({ n: x.number, titulo: x.title, autor: x.user?.login })); },
  async "github.issue_create"(a, c) { const r = need(a.repo, "el repositorio"); if (!/^[\w.-]+\/[\w.-]+$/.test(r)) throw new Error("Repositorio no válido"); const j = await c.json(`https://api.github.com/repos/${r}/issues`, { method: "POST", body: { title: clip(need(a.title, "el título"), 200), body: clip(a.body, 4000) } }); return { creada: true, n: j.number, enlace: j.html_url }; },
  async "telegram.send"(a, c) { const d = c.data, r = await fetch(`https://api.telegram.org/bot${d.bot_token}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: d.chat_id, text: clip(need(a.text, "el texto"), 3500) }) }); if (!r.ok) throw new Error("Telegram rechazó el mensaje (revisa el token y el ID del chat)"); return { enviado: true }; },
  async "discord.send"(a, c) { const r = await fetch(c.data.webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: clip(need(a.text, "el texto"), 1900) }) }); if (!r.ok) throw new Error("Discord rechazó el mensaje"); return { enviado: true }; },
  async "slack.send"(a, c) { const r = await fetch(c.data.webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: clip(need(a.text, "el texto"), 3000) }) }); if (!r.ok) throw new Error("Slack rechazó el mensaje"); return { enviado: true }; },
  async "ntfy.send"(a, c) { const r = await fetch("https://ntfy.sh/" + c.data.topic, { method: "POST", headers: { Title: encodeURIComponent(clip(a.title || "Calex", 80)), "Content-Type": "text/plain; charset=utf-8" }, body: clip(need(a.text, "el texto"), 800) }); if (!r.ok) throw new Error("ntfy no aceptó el aviso"); return { enviado: true }; },
  async "todoist.list"(a, c) { const r = await c.json("https://api.todoist.com/rest/v2/tasks"); return r.slice(0, 20).map((t) => ({ id: t.id, tarea: t.content, para: t.due?.string || "" })); },
  async "todoist.add"(a, c) { const j = await c.json("https://api.todoist.com/rest/v2/tasks", { method: "POST", body: { content: clip(need(a.content, "la tarea"), 200), ...(a.due && { due_string: clip(a.due, 50), due_lang: "es" }) } }); return { creada: true, tarea: j.content }; },
};

async function freshToken(id, d, { env, uid, store }) {
  if (!d.exp || d.exp - 60000 > Date.now()) return d;
  if (!d.refresh) throw new Error("La vinculación caducó: vuelve a vincular " + CONNECTORS[id].name);
  const p = PROVIDERS[CONNECTORS[id].prov];
  try { const j = await exchange(p, env, { grant_type: "refresh_token", refresh_token: d.refresh }); d = { ...d, access: j.access_token, refresh: j.refresh_token || d.refresh, exp: j.expires_in ? Date.now() + j.expires_in * 1000 : 0 }; await store.put(uid, id, d); return d; }
  catch { throw new Error("La vinculación caducó: vuelve a vincular " + CONNECTORS[id].name); }
}

export async function run(action, args, { env, uid, store, confirm, limit }) {
  const a0 = args && typeof args === "object" && !Array.isArray(args) ? args : {};
  if (action === "composio.tools" || action === "composio.call") {
    if (!env.COMPOSIO_API_KEY) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
    if (limit && !(await limit("comp-run:" + uid, 40, 60))) throw new Error("Demasiadas acciones seguidas, espera un momento");
    if (action === "composio.tools") return cxToolSearch(a0, { env, uid, store });
    const tool = String(a0.tool || "").trim().toUpperCase();
    if (!/^[A-Z][A-Z0-9_]{2,80}$/.test(tool)) throw new Error("Herramienta de Composio no válida");
    if (composioToolWeight(tool) === 2 && !confirm) throw new Error("Esta acción necesita tu confirmación");
    return cxRunCall(tool, a0.args, { env, uid, store });
  }
  const info = actionInfo(action); if (!info || !IMPL[action]) throw new Error("Acción desconocida");
  if (info.w === 2 && !confirm) throw new Error("Esta acción necesita tu confirmación");
  let d = (await store.all(uid))[info.connector]; if (!d) throw new Error(CONNECTORS[info.connector].name + " no está vinculado. Vincúlalo en Configuración → Conectores.");
  const cdef = CONNECTORS[info.connector], oauth = cdef.kind === "oauth" && !d.token; if (oauth) d = await freshToken(info.connector, d, { env, uid, store });
  const ghH = info.connector === "github" ? { "User-Agent": "Calex", "X-GitHub-Api-Version": "2022-11-28" } : {};
  const auth = oauth ? { Authorization: "Bearer " + d.access, Accept: "application/json", ...ghH } : (info.connector === "github" || info.connector === "todoist") ? { Authorization: "Bearer " + d.token, Accept: "application/json", ...ghH } : {};
  const raw = (url, o = {}) => fetch(url, { ...o, headers: { ...auth, ...(o.body && { "Content-Type": "application/json" }), ...o.headers }, body: o.body ? JSON.stringify(o.body) : undefined });
  const c = { data: d,
    raw,
    async json(url, o) { const r = await raw(url, o); const t = await r.text(); let j; try { j = t ? JSON.parse(t) : {}; } catch { j = {}; } if (!r.ok) throw new Error((j.error?.message || j.message || (typeof j.error === "string" ? j.error : "") || "el servicio respondió " + r.status).toString().slice(0, 160)); return j; },
    async text(url) { const r = await raw(url); if (!r.ok) throw new Error("el servicio respondió " + r.status); return r.text(); },
    async spot(method, url, body) { const r = await raw(url, { method, body }); if (r.ok || r.status === 204) return; const j = await r.json().catch(() => ({})); const m = String(j.error?.reason || ""); throw new Error(m === "PREMIUM_REQUIRED" ? "Spotify solo deja controlar la música con Premium. En el celular puedes usar el control de la app (Configuración → Música del celular)." : m === "NO_ACTIVE_DEVICE" || r.status === 404 ? "No hay ningún Spotify abierto: abre la app y reproduce algo." : j.error?.message || "Spotify respondió " + r.status); } };
  const out = await IMPL[action](args && typeof args === "object" ? args : {}, c);
  return out;
}

// ---------- Composio: miles de apps (Notion, Slack, Sheets, Jira, Stripe…) ----------
// Se activa solo si el Worker tiene el secreto COMPOSIO_API_KEY. La clave vive en el servidor y nunca llega al navegador.
const CXB = "https://backend.composio.dev/api/v3.1";
const CX_TTL = 300000, CX_CACHE = new Map(), CX_AUTH = new Map();
const CX_READ = new Set(["GET", "LIST", "FETCH", "SEARCH", "RETRIEVE", "READ", "DESCRIBE", "FIND", "LOOKUP", "CHECK", "QUERY", "COUNT", "BROWSE", "VIEW", "DOWNLOAD", "RESOLVE", "VALIDATE", "INSPECT", "SHOW", "EXTRACT", "PARSE", "ANALYZE", "COMPARE", "SUMMARIZE", "EXPLAIN", "PREVIEW", "STATUS", "INFO"]);
const CX_WRITE = new Set(["SEND", "CREATE", "DELETE", "UPDATE", "POST", "ADD", "REMOVE", "INSERT", "UPLOAD", "WRITE", "EDIT", "MODIFY", "SET", "PUBLISH", "COMMENT", "REPLY", "FORWARD", "ARCHIVE", "TRASH", "MOVE", "RENAME", "SHARE", "INVITE", "ASSIGN", "CLOSE", "MERGE", "MARK", "SCHEDULE", "CANCEL", "START", "STOP", "RUN", "EXECUTE", "CALL", "PAY", "BUY", "ORDER", "SUBMIT", "APPROVE", "REJECT", "ENABLE", "DISABLE", "FOLLOW", "UNFOLLOW", "LIKE", "UNLIKE", "SUBSCRIBE", "UNSUBSCRIBE", "REVOKE", "GRANT", "TRANSFER", "DRAFT", "SAVE", "CLEAR", "PURGE", "RESET", "RESTART", "LOGOUT", "SIGN", "ACCEPT", "DECLINE", "BLOCK", "UNBLOCK", "PIN", "UNPIN", "REACT", "BOOK", "RESERVE", "REFUND", "CHARGE", "APPLY", "CONNECT", "ATTACH", "DETACH", "COPY", "DUPLICATE", "IMPORT", "SYNC", "TRIGGER", "PAUSE", "RESUME", "LOCK", "UNLOCK", "ACTIVATE", "DEACTIVATE", "VERIFY", "CONFIRM"]);
export function composioToolWeight(slug) {
  const parts = String(slug || "").toUpperCase().split("_").slice(1);
  if (!parts.length) return 2; if (parts.some((p) => CX_WRITE.has(p))) return 2; if (parts.some((p) => CX_READ.has(p))) return 0; return 2;
}
const cxUser = (uid) => "calex_" + String(uid).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
const cxUrl = (u) => { const s = String(u || ""); return /^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[A-Za-z0-9._~%!$&'()*+,;=:@/?#-]*)?$/.test(s) ? s : ""; };
const cxHit = (k) => { const v = CX_CACHE.get(k); if (v && v.exp > Date.now()) return v.v; if (v) CX_CACHE.delete(k); return null; };
const cxPut = (k, v, ttl = CX_TTL) => { if (CX_CACHE.size > 80) CX_CACHE.delete(CX_CACHE.keys().next().value); CX_CACHE.set(k, { v, exp: Date.now() + ttl }); };
const cxKey = (env) => String(env.COMPOSIO_API_KEY || "").slice(-10);

async function cxFetch(env, path, { method = "GET", body } = {}) {
  const key = String(env.COMPOSIO_API_KEY || ""); if (!key) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
  const r = await fetch(CXB + path, { method, headers: { "x-api-key": key, Accept: "application/json", ...(body && { "Content-Type": "application/json" }) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = {}; try { j = t ? JSON.parse(t) : {}; } catch { }
  if (!r.ok) {
    let m = j?.error?.message || j?.message || (typeof j?.error === "string" ? j.error : "") || "";
    if (r.status === 402) m = "Se agotó el cupo o saldo de Composio"; else if (r.status === 401) m = "La clave de Composio no es válida"; else if (r.status === 429) m = "Composio pidió esperar un momento (demasiadas consultas)";
    throw Object.assign(new Error(String(m || ("Composio respondió " + r.status)).slice(0, 200)), { status: r.status });
  }
  return j;
}
async function cxMeta(uid, { store }) { try { const d = (await store.all(uid))?.composio; return d && typeof d === "object" ? { accounts: d.accounts && typeof d.accounts === "object" ? d.accounts : {} } : { accounts: {} }; } catch { return { accounts: {} }; } }
export async function composioApps(uid, { store }) {
  try { const d = (await store.all(uid)).composio, a = d && d.accounts ? d.accounts : {}; return Object.keys(a).filter((s) => a[s] && (a[s].status === "ACTIVE" || a[s].no_auth)); } catch { return []; }
}
async function cxInfo(env, slug) {
  const ck = cxKey(env) + "|info|" + slug, c = cxHit(ck); if (c) return c;
  const j = await cxFetch(env, "/toolkits/" + encodeURIComponent(slug)), t = j.toolkit && j.toolkit.slug ? j.toolkit : (j.slug ? j : { slug }), m = t.meta || {};
  const out = { slug: t.slug || slug, name: clip(t.name || slug, 60), logo: cxUrl(m.logo), no_auth: !!t.no_auth, desc: clip(m.description || "", 150) };
  cxPut(ck, out); return out;
}
async function cxAuthConfig(env, slug) {
  if (!env.COMPOSIO_API_KEY) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
  const ck = cxKey(env) + "|auth|" + slug, c = CX_AUTH.get(ck); if (c && c.exp > Date.now()) return c.id;
  const lista = async () => { try { const j = await cxFetch(env, "/auth_configs?" + new URLSearchParams({ toolkit_slug: slug, is_composio_managed: "true", limit: "10" })); return (j.items || []).find((x) => x && x.id && (x.status === "ENABLED" || !x.status))?.id || ""; } catch { return ""; } };
  let id = await lista();
  if (!id) {
    try { const j = await cxFetch(env, "/auth_configs", { method: "POST", body: { toolkit: { slug }, auth_config: { type: "use_composio_managed_auth" } } }); id = j.auth_config?.id || j.id || ""; }
    catch (e) { id = await lista(); if (!id) throw e; }
  }
  if (!id) throw new Error("No se pudo preparar la vinculación de " + slug + " en Composio");
  CX_AUTH.set(ck, { id, exp: Date.now() + 36e5 }); return id;
}
async function cxSync(uid, { env, store }, onlySlug) {
  const meta = await cxMeta(uid, { store }); if (!env.COMPOSIO_API_KEY) return meta;
  const qs = new URLSearchParams({ user_ids: cxUser(uid), limit: "100" }); if (onlySlug) qs.set("toolkit_slugs", onlySlug);
  const j = await cxFetch(env, "/connected_accounts?" + qs), best = {};
  for (const it of j.items || []) {
    const s = it?.toolkit?.slug; if (!s) continue;
    const st = String(it.status || "").toUpperCase() || "INITIATED", ts = Date.parse(it.updated_at || it.created_at || "") || Date.now(), prev = best[s], cur = meta.accounts[s];
    if (prev && prev.st === "ACTIVE" && st !== "ACTIVE") continue;
    if (cur && cur.status === "ACTIVE" && st !== "ACTIVE" && !onlySlug) continue;
    if (st === "ACTIVE" || !prev || ts >= (prev.ts || 0)) best[s] = { id: it.id || "", st, ts, why: st !== "ACTIVE" && it.status_reason ? clip(it.status_reason, 100) : "" };
  }
  let changed = false;
  for (const [s, x] of Object.entries(best)) {
    const cur = meta.accounts[s] || {}, nx = { ...cur, id: x.id || cur.id || "", status: x.st, at: cur.at || Date.now(), ts: x.ts, why: x.why || "" };
    if (cur.status !== nx.status || cur.id !== nx.id || (cur.why || "") !== nx.why) { meta.accounts[s] = nx; changed = true; }
  }
  if (changed) await store.put(uid, "composio", meta); return meta;
}
const cxLista = (meta) => Object.entries(meta.accounts || {}).map(([slug, a]) => ({ slug, status: a.status || "", at: a.at || 0, name: a.name || slug, logo: a.logo || "", why: a.why || "" }));
async function composioSummary(ctx) {
  const out = { ready: !!ctx.env.COMPOSIO_API_KEY, conectados: [] }; if (!out.ready) return out;
  let meta = await cxMeta(ctx.uid, ctx);
  if (Object.values(meta.accounts).some((a) => a && a.status !== "ACTIVE" && a.status !== "FAILED")) { try { meta = await cxSync(ctx.uid, ctx); } catch { } }
  out.conectados = cxLista(meta); return out;
}
export async function composioCatalog(q, cursor, ctx) {
  const env = ctx.env; if (!env.COMPOSIO_API_KEY) return { ready: false, items: [], next: null, total: 0 };
  const query = clip(String(q || "").trim(), 60), cur = clip(String(cursor || ""), 300), ck = cxKey(env) + "|cat|" + cur + "|" + query.toLowerCase(), cached = cxHit(ck); if (cached) return cached;
  const qs = new URLSearchParams({ limit: "24", sort_by: "usage" }); if (query) qs.set("search", query); if (cur) qs.set("cursor", cur);
  const j = await cxFetch(env, "/toolkits?" + qs);
  const items = (j.items || []).filter((x) => x && /^[a-z0-9_]{1,60}$/.test(String(x.slug || ""))).map((x) => { const m = x.meta || {}; return { slug: x.slug, name: clip(x.name || x.slug, 60), desc: clip(m.description || "", 150), logo: cxUrl(m.logo), tools: Math.max(0, +m.tools_count || 0), cats: Array.isArray(m.categories) ? m.categories.slice(0, 3).map((c) => clip(typeof c === "string" ? c : c?.name || "", 24)).filter(Boolean) : [], no_auth: !!x.no_auth }; });
  const out = { ready: true, items, next: j.next_cursor || null, total: Math.max(0, +j.total_items || items.length) };
  cxPut(ck, out); return out;
}
async function cxConnect(slug, { env, uid, store }) {
  if (!/^[a-z0-9_]{1,60}$/.test(slug)) throw new Error("App de Composio no válida");
  if (!env.COMPOSIO_API_KEY) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
  const meta = await cxMeta(uid, { store });
  if (meta.accounts[slug] && (meta.accounts[slug].status === "ACTIVE" || meta.accounts[slug].no_auth)) return { slug, ya: true, url: "" };
  const info = await cxInfo(env, slug), auth_config_id = await cxAuthConfig(env, slug);
  let link;
  try { link = await cxFetch(env, "/connected_accounts/link", { method: "POST", body: { auth_config_id, user_id: cxUser(uid) } }); }
  catch (e) { if (info.no_auth) { meta.accounts[slug] = { ...(meta.accounts[slug] || {}), status: "ACTIVE", no_auth: true, at: Date.now(), name: info.name, logo: info.logo }; await store.put(uid, "composio", meta); return { slug, ya: true, url: "" }; } throw e; }
  if (!link.redirect_url) throw new Error("Composio no devolvió el enlace de vinculación");
  meta.accounts[slug] = { ...(meta.accounts[slug] || {}), id: link.connected_account_id || "", status: "INITIATED", at: Date.now(), name: info.name, logo: info.logo, why: "" };
  await store.put(uid, "composio", meta);
  return { slug, url: String(link.redirect_url).slice(0, 1500) };
}
async function cxDisconnect(slug, { env, uid, store }) {
  if (!/^[a-z0-9_]{1,60}$/.test(slug)) throw new Error("App de Composio no válida");
  const meta = await cxMeta(uid, { store }), acc = meta.accounts[slug];
  if (env.COMPOSIO_API_KEY) {
    let id = acc?.id || "";
    if (!id) { try { const m = await cxSync(uid, { env, store }, slug); id = m.accounts[slug]?.id || ""; } catch { } }
    if (id) { try { await cxFetch(env, "/connected_accounts/" + encodeURIComponent(id), { method: "DELETE" }); } catch { } }
  }
  delete meta.accounts[slug];
  if (Object.keys(meta.accounts).length) await store.put(uid, "composio", meta); else await store.del(uid, "composio");
  return true;
}
async function cxToolSearch(a, { env, uid, store }) {
  if (!env.COMPOSIO_API_KEY) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
  const tk = String(a.toolkit || "").trim().toLowerCase(); if (!/^[a-z0-9_]{1,60}$/.test(tk)) throw new Error("App de Composio no válida");
  const meta = await cxMeta(uid, { store }); if (!meta.accounts[tk]) throw new Error("Primero vinculá " + tk + " en Configuración → Conectores.");
  const q = clip(typeof a.q === "string" ? a.q : "", 80), ck = cxKey(env) + "|tools|" + tk + "|" + q.toLowerCase(), cached = cxHit(ck); if (cached) return cached;
  const qs = new URLSearchParams({ toolkit_slug: tk, limit: "12" }); if (q) qs.set("query", q);
  const j = await cxFetch(env, "/tools?" + qs), out = (j.items || []).filter((t) => t && t.slug).map((t) => ({ tool: String(t.slug), desc: clip(t.description || t.human_description || t.name || "", 160), args: Object.keys(t.input_parameters?.properties || {}).slice(0, 14), ...(t.is_deprecated ? { deprecada: true } : {}) }));
  cxPut(ck, out); return out;
}
async function cxRunCall(tool, rawArgs, { env, uid, store }) {
  if (!env.COMPOSIO_API_KEY) throw new Error("Composio no está activado en este servidor (falta COMPOSIO_API_KEY)");
  const a = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {}, s = JSON.stringify(a); if (s.length > 20000) throw new Error("Los argumentos son demasiado largos");
  const meta = await cxMeta(uid, { store }), accounts = meta.accounts || {};
  let tk = Object.keys(accounts).find((k) => { const u = k.toUpperCase(); return tool.startsWith(u + "_") || tool.startsWith(u.replace(/_/g, "") + "_"); }) || "";
  let info = null;
  if (!tk) { try { const j = await cxFetch(env, "/tools?" + new URLSearchParams({ tool_slugs: tool, limit: "1" })); info = (j.items || [])[0]; tk = info?.toolkit?.slug || ""; } catch { } }
  const acc = tk ? accounts[tk] : null;
  if (!tk || (!acc && !(info && info.no_auth))) throw new Error("Esa herramienta no pertenece a una app de Composio vinculada. Vincúlala en Configuración → Conectores.");
  if (acc && acc.status !== "ACTIVE" && !acc.no_auth) throw new Error("La vinculación de " + tk + " todavía no está activa. Termina de conectarla en Configuración → Conectores.");
  const body = { user_id: cxUser(uid), arguments: a, ...(acc && acc.id && !acc.no_auth ? { connected_account_id: acc.id } : {}) };
  const j = await cxFetch(env, "/tools/execute/" + encodeURIComponent(tool), { method: "POST", body });
  if (j.successful === false || j.error) { const m = typeof j.error === "string" ? j.error : (j.error?.message || j.message || "Composio no pudo ejecutar la herramienta"); throw new Error(String(m).slice(0, 240)); }
  const out = j.data ?? j, os = JSON.stringify(out); return os && os.length > 20000 ? { recortado: true, texto: os.slice(0, 12000) } : out;
}

// ---------- rutas HTTP (las mismas en Calex y en Dot) ----------
// ctx: { env, uid, store, base, limit?(clave,n,seg)->bool }. Devuelve una Response o null si la ruta no es de conectores.
const J = (v, code = 200, h = {}) => new Response(JSON.stringify(v), { status: code, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...h } });
export async function handle(req, url, ctx, sec = {}) {
  const P = url.pathname; if (!P.startsWith("/connectors")) return null;
  if (P === "/connectors/callback" && req.method === "GET") {
    try { const r = await finish(url.searchParams, ctx);
      if (r.app) return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Listo</title><body style="font:18px system-ui;background:#15140f;color:#ece7db;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><p>Listo. Ya puedes volver a Calex.</p><p><a href="calex://connected" style="color:#15140f;background:#d4a35f;padding:12px 22px;border-radius:999px;text-decoration:none">Volver a Calex</a></p></div><script>setTimeout(function(){location.href="calex://connected"},400)</script>`, { headers: { "Content-Type": "text/html; charset=utf-8", ...sec } });
      return new Response(null, { status: 302, headers: { Location: "/?conn=ok&c=" + r.id } });
    } catch (e) { const msg = String(e.message || "No se pudo vincular").slice(0, 200);
      if (e.app) return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px system-ui;background:#15140f;color:#ece7db;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><p>No se pudo vincular.</p><p style="color:#a79f8d;font-size:15px">${msg.replace(/[&<>"]/g, "")}</p></div>`, { headers: { "Content-Type": "text/html; charset=utf-8", ...sec } });
      return new Response(null, { status: 302, headers: { Location: "/?conn=err&msg=" + encodeURIComponent(msg) } }); }
  }
  if (!ctx.uid) return J({ error: "Inicia sesión" }, 401);
  if (req.method === "GET" && P === "/connectors") return J({ list: await describe(ctx.uid, ctx), composio: await composioSummary(ctx) });
  if (req.method === "GET" && P === "/connectors/composio/catalogo") {
    if (ctx.limit && !(await ctx.limit("comp-cat:" + ctx.uid, 90, 60))) return J({ error: "Demasiadas consultas" }, 429);
    try { return J(await composioCatalog(url.searchParams.get("q") || "", url.searchParams.get("cursor") || "", ctx)); }
    catch (e) { return J({ error: String(e.message || e).slice(0, 240) }, 400); }
  }
  if (req.method === "GET" && P === "/connectors/music") { const ids = await connectedIds(ctx.uid, ctx); if (!ids.includes("spotify")) return J({ provider: null });
    if (ctx.limit && !(await ctx.limit("conn-music:" + ctx.uid, 40, 60))) return J({ error: "Demasiadas consultas" }, 429);
    try { const n = await run("spotify.now", {}, ctx); return J({ provider: "spotify", ...n }); } catch (e) { return J({ provider: "spotify", activo: false, error: e.message }); } }
  if (req.method !== "POST") return J({ error: "No encontrado" }, 404);
  if (ctx.limit && !(await ctx.limit("conn:" + ctx.uid, 60, 60))) return J({ error: "Demasiadas acciones seguidas, espera un momento" }, 429);
  const b = await req.json().catch(() => ({}));
  try {
    if (P === "/connectors/connect") return J({ url: await begin(String(b.id), { ...ctx, app: !!b.app }) });
    if (P === "/connectors/composio/connect") return J({ ok: true, ...(await cxConnect(String(b.slug || "").trim().toLowerCase(), ctx)) });
    if (P === "/connectors/composio/sync") {
      if (!ctx.env.COMPOSIO_API_KEY) return J({ ok: false, error: "Composio no está activado en este servidor (falta COMPOSIO_API_KEY)" }, 400);
      const slug = String(b.slug || "").trim().toLowerCase(), meta = await cxSync(ctx.uid, ctx, /^[a-z0-9_]{1,60}$/.test(slug) ? slug : "");
      return J({ ok: true, accounts: cxLista(meta) });
    }
    if (P === "/connectors/composio/disconnect") { await cxDisconnect(String(b.slug || "").trim().toLowerCase(), ctx); return J({ ok: true }); }
    if (P === "/connectors/save") { await saveToken(String(b.id), b.fields, ctx); return J({ ok: true }); }
    if (P === "/connectors/disconnect") { await disconnect(String(b.id), ctx); return J({ ok: true }); }
    if (P === "/connectors/run") { const out = await run(String(b.action), b.args, { ...ctx, confirm: b.confirm === true }); return J({ ok: true, data: out }); }
  } catch (e) { return J({ ok: false, error: String(e.message || e).slice(0, 300) }, 400); }
  return J({ error: "No encontrado" }, 404);
}
