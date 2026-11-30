#!/usr/bin/env node
// calex-pkgd: servicio local de Calex OS. Sirve el escritorio y una API para Flatpak, pacman, AUR,
// actualizaciones, lanzamiento de apps nativas y control de ventanas (sway). Sin dependencias.
//   node daemon/calex-pkgd.mjs            -> http://127.0.0.1:8800
// Seguridad: solo escucha en 127.0.0.1, exige token (inyectado en la página, mismo origen), valida el
// encabezado Host/Origin, y ejecuta siempre programas con argumentos en array (nunca por shell).
import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.CALEX_PORT || 8800;
const SHELL = process.env.CALEX_SHELL || path.join(HERE, '..', 'shell');
const AUR_RPC = process.env.CALEX_AUR_RPC || 'https://aur.archlinux.org';
const FLATHUB_API = process.env.CALEX_FLATHUB_API || 'https://flathub.org';
const CONFIG_FILE = process.env.CALEX_CONFIG || '/etc/calex-os/config.json';
const TOKEN = crypto.randomBytes(24).toString('hex');
const HOME = process.env.HOME || os.homedir();
const VERSION = (() => { try { return fs.readFileSync(path.join(SHELL, '..', 'VERSION'), 'utf8').trim(); } catch { return '0.0.0'; } })();

/* ---------- utilidades ---------- */
const RE_PKG = /^[a-zA-Z0-9][a-zA-Z0-9@._+-]{0,127}$/;                       // pacman / AUR
const RE_FLAT = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+){2,}$/;                      // org.gnome.Calculator
const RE_QUERY = /^[\p{L}\p{N} ._+@-]{1,60}$/u;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const which = cmd => (process.env.PATH || '').split(path.delimiter).some(d => { try { fs.accessSync(path.join(d, cmd), fs.constants.X_OK); return true; } catch { return false; } });

function run(cmd, args = [], { timeout = 60000, onLine, env } = {}) {
  return new Promise(resolve => {
    let out = '', err = '', buf = '';
    let p;
    try { p = spawn(cmd, args, { env: { ...process.env, LC_ALL: 'C.UTF-8', LANG: 'C.UTF-8', ...env }, stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { return resolve({ code: 127, out: '', err: String(e.message) }); }
    const t = timeout ? setTimeout(() => { try { p.kill('SIGTERM'); } catch {} }, timeout) : null;
    const feed = d => { const s = d.toString(); buf += s; let i; while ((i = buf.search(/[\r\n]/)) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); if (l.trim() && onLine) onLine(l); } };
    p.stdout.on('data', d => { out += d; feed(d); });
    p.stderr.on('data', d => { err += d; feed(d); });
    p.on('error', e => { clearTimeout(t); resolve({ code: 127, out, err: String(e.message) }); });
    p.on('close', code => { clearTimeout(t); if (buf.trim() && onLine) onLine(buf); resolve({ code, out, err }); });
  });
}
const readConfig = () => { try { return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); } catch { return {}; } };
const aurHelper = () => (which('paru') ? 'paru' : which('yay') ? 'yay' : null);

function caps() {
  let pretty = 'Linux';
  try { pretty = /^PRETTY_NAME="?([^"\n]*)/m.exec(fs.readFileSync('/etc/os-release', 'utf8'))[1]; } catch {}
  return { calex: which('calex'), version: VERSION, os: pretty, flatpak: which('flatpak'), pacman: which('pacman'), aur: !!aurHelper(), aurHelper: aurHelper(),
    live: fs.existsSync('/run/archiso') || !!process.env.CALEX_INSTALLER, checkupdates: which('checkupdates'), sway: which('swaymsg'), hypr: which('hyprctl'), compositor: compositor(), gio: which('gio'), git: which('git'), sudo: which('sudo') };
}

/* ---------- búsquedas ---------- */
async function searchFlatpak(q) {
  try {
    const r = await fetch(FLATHUB_API + '/api/v2/search', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: q, hitsPerPage: 30 }), signal: AbortSignal.timeout(15000) });
    if (r.ok) {
      const j = await r.json();
      return (j.hits || []).filter(h => RE_FLAT.test(h.app_id || '')).map(h => ({ src: 'flatpak', id: h.app_id, name: h.name, desc: h.summary || '', icon: /^https:\/\/dl\.flathub\.org\//.test(h.icon || '') ? h.icon : '', version: '', extra: h.developer_name || '' }));
    }
  } catch {}
  if (!which('flatpak')) return [];
  const r = await run('flatpak', ['search', '--columns=application,name,description,version', q], { timeout: 30000 });
  return r.out.split('\n').map(l => l.split('\t')).filter(c => c.length >= 3 && RE_FLAT.test(c[0])).slice(0, 30).map(c => ({ src: 'flatpak', id: c[0], name: c[1], desc: c[2], version: c[3] || '', icon: '', extra: '' }));
}
async function searchAur(q) {
  const r = await fetch(`${AUR_RPC}/rpc/v5/search/${encodeURIComponent(q)}?by=name-desc`, { signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  return (j.results || []).filter(p => RE_PKG.test(p.Name)).sort((a, b) => b.Popularity - a.Popularity).slice(0, 40).map(p => ({
    src: 'aur', id: p.Name, name: p.Name, desc: p.Description || '', version: p.Version, icon: '',
    votes: p.NumVotes, pop: +(+p.Popularity).toFixed(2), maintainer: p.Maintainer || 'huérfano', outdated: !!p.OutOfDate, modified: p.LastModified }));
}
async function searchPacman(q) {
  if (!which('pacman')) return [];
  const r = await run('pacman', ['-Ss', '--color', 'never', '--', q], { timeout: 30000 });
  const lines = r.out.split('\n'), res = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^([\w.+-]+)\/([\w@.+-]+) (\S+)(.*)$/.exec(lines[i]);
    if (m && RE_PKG.test(m[2])) res.push({ src: 'pacman', id: m[2], name: m[2], repo: m[1], version: m[3], desc: (lines[i + 1] || '').trim(), icon: '', installed: /\[(installed|instalado)/.test(m[4]) });
    if (res.length >= 40) break;
  }
  return res;
}
const SEARCH = { flatpak: searchFlatpak, aur: searchAur, pacman: searchPacman };

async function installed() {
  const out = { flatpak: [], pacman: [], aur: [] };
  if (which('flatpak')) {
    const r = await run('flatpak', ['list', '--app', '--columns=application,name,version']);
    out.flatpak = r.out.split('\n').map(l => l.split('\t')).filter(c => RE_FLAT.test(c[0] || '')).map(c => ({ src: 'flatpak', id: c[0], name: c[1], version: c[2] || '' }));
  }
  if (which('pacman')) {
    const e = await run('pacman', ['-Qe']); const m = await run('pacman', ['-Qm']);
    const parse = (s, src) => s.split('\n').map(l => l.split(' ')).filter(c => RE_PKG.test(c[0] || '')).map(c => ({ src, id: c[0], name: c[0], version: c[1] || '' }));
    const foreign = new Set(parse(m.out, 'aur').map(x => x.id));
    out.aur = parse(m.out, 'aur'); out.pacman = parse(e.out, 'pacman').filter(x => !foreign.has(x.id));
  }
  return out;
}
async function updates() {
  const u = { flatpak: [], pacman: [], aur: [], os: null, errors: [] };
  if (which('flatpak')) {
    const r = await run('flatpak', ['remote-ls', '--updates', '--app', '--columns=application,name,version'], { timeout: 60000 });
    if (r.code === 0) u.flatpak = r.out.split('\n').map(l => l.split('\t')).filter(c => RE_FLAT.test(c[0] || '')).map(c => ({ src: 'flatpak', id: c[0], name: c[1], to: c[2] || '' }));
    else u.errors.push('flatpak: ' + (r.err.trim().split('\n')[0] || 'error'));
  }
  if (which('checkupdates')) {
    const r = await run('checkupdates', [], { timeout: 90000 });
    if (r.code === 0 || r.code === 2) u.pacman = parseUpd(r.out, 'pacman'); else u.errors.push('pacman: ' + (r.err.trim().split('\n')[0] || 'error'));
  }
  const h = aurHelper();
  if (h) { const r = await run(h, ['-Qua'], { timeout: 90000 }); if (r.code === 0 || r.code === 1) u.aur = parseUpd(r.out, 'aur'); else u.errors.push('AUR: ' + (r.err.trim().split('\n')[0] || 'error')); }
  u.os = await selfCheck();
  return u;
}
const parseUpd = (s, src) => s.split('\n').map(l => /^(\S+) (\S+) -> (\S+)/.exec(l.trim())).filter(m => m && RE_PKG.test(m[1])).map(m => ({ src, id: m[1], name: m[1], from: m[2], to: m[3] }));

/* ---------- actualización del propio Calex OS (git) ---------- */
async function selfCheck() {
  const root = path.join(SHELL, '..');
  if (!which('git') || !fs.existsSync(path.join(root, '.git'))) return { configured: false, current: VERSION, reason: 'Esta copia no es un repositorio git (instala con install-arch.sh y CALEX_OS_REPO).' };
  const f = await run('git', ['-C', root, 'fetch', '--quiet', 'origin'], { timeout: 45000 });
  if (f.code !== 0) return { configured: true, current: VERSION, error: f.err.trim().split('\n')[0] || 'no se pudo consultar' };
  const c = await run('git', ['-C', root, 'rev-list', '--count', 'HEAD..@{u}']);
  const n = parseInt(c.out, 10) || 0;
  const log = n ? (await run('git', ['-C', root, 'log', '--format=%s', '-n', '5', 'HEAD..@{u}'])).out.trim().split('\n') : [];
  return { configured: true, current: VERSION, behind: n, changes: log };
}

/* ---------- apps nativas (.desktop) ---------- */
const APP_DIRS = ['/usr/share/applications', '/usr/local/share/applications', path.join(HOME, '.local/share/applications'), '/var/lib/flatpak/exports/share/applications', path.join(HOME, '.local/share/flatpak/exports/share/applications'), ...(process.env.CALEX_APP_DIRS ? process.env.CALEX_APP_DIRS.split(':') : [])];
const ICON_DIRS = [path.join(HOME, '.local/share/flatpak/exports/share/icons/hicolor'), '/var/lib/flatpak/exports/share/icons/hicolor', '/usr/share/icons/hicolor'];
function scanApps() {
  const apps = new Map();
  for (const d of APP_DIRS) {
    let files = []; try { files = fs.readdirSync(d); } catch { continue; }
    for (const f of files) {
      if (!f.endsWith('.desktop')) continue;
      let t; try { t = fs.readFileSync(path.join(d, f), 'utf8'); } catch { continue; }
      const sec = t.split(/^\[/m).find(s => s.startsWith('Desktop Entry]')) || '';
      const g = k => { const m = new RegExp('^' + k + '=(.*)$', 'm').exec(sec); return m ? m[1].trim() : ''; };
      if (g('Type') !== 'Application' || /^true$/i.test(g('NoDisplay')) || /^true$/i.test(g('Hidden')) || !g('Name') || !g('Exec')) continue;
      if (g('OnlyShowIn') && !/sway|wlroots/i.test(g('OnlyShowIn'))) continue;
      apps.set(f, { id: f, name: g('Name'), comment: g('Comment'), icon: g('Icon'), cats: g('Categories').split(';').filter(Boolean), path: path.join(d, f) });
    }
  }
  return [...apps.values()].sort((a, b) => a.name.localeCompare(b.name));
}
function findIcon(name) {
  if (!name) return null;
  if (path.isAbsolute(name)) { return /\.(png|svg)$/.test(name) && fs.existsSync(name) && /^\/(usr|var\/lib\/flatpak|home)\//.test(name) ? name : null; }
  if (!/^[\w.+-]+$/.test(name)) return null;
  for (const base of ICON_DIRS) for (const sz of ['256x256', '128x128', '512x512', '64x64', '48x48', 'scalable']) for (const ext of ['png', 'svg']) {
    const p = path.join(base, sz, 'apps', name + '.' + ext); if (fs.existsSync(p)) return p;
  }
  for (const ext of ['png', 'svg']) { const p = `/usr/share/pixmaps/${name}.${ext}`; if (fs.existsSync(p)) return p; }
  return null;
}

/* ---------- ventanas (Hyprland o sway) ---------- */
const UID = process.getuid ? process.getuid() : 1000;
const RUN = process.env.XDG_RUNTIME_DIR || `/run/user/${UID}`;
const newest = (dir, re) => { try { return fs.readdirSync(dir).filter(f => re.test(f)).map(f => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0]?.f; } catch { return null; } };
function compositor() {
  if (process.env.CALEX_COMPOSITOR) return process.env.CALEX_COMPOSITOR;
  if (which('hyprctl') && newest(path.join(RUN, 'hypr'), /./)) return 'hyprland';
  if (which('swaymsg')) return 'sway';
  return which('hyprctl') ? 'hyprland' : null;
}
// el servicio no corre dentro de la sesión gráfica: se localiza su socket
function ipcEnv() {
  const env = { XDG_RUNTIME_DIR: RUN };
  const h = newest(path.join(RUN, 'hypr'), /./); if (h) env.HYPRLAND_INSTANCE_SIGNATURE = h;
  const s = newest(RUN, /^sway-ipc\..*\.sock$/); if (s) env.SWAYSOCK = path.join(RUN, s);
  const wl = newest(RUN, /^wayland-\d+$/); if (wl) env.WAYLAND_DISPLAY = wl;
  return env;
}
const RE_ADDR = /^0x[0-9a-f]{1,16}$/;
async function windows() {
  if (compositor() === 'hyprland') {
    const r = await run('hyprctl', ['clients', '-j'], { timeout: 5000, env: ipcEnv() });
    let arr; try { arr = JSON.parse(r.out); } catch { return []; }
    return arr.filter(w => w.mapped !== false && RE_ADDR.test(w.address || '')).map(w => ({ con: w.address, app: w.class || w.initialClass || '', title: w.title || w.class, focused: w.focusHistoryID === 0, pid: w.pid })).filter(w => w.title !== 'Calex OS');
  }
  if (!which('swaymsg')) return [];
  const r = await run('swaymsg', ['-t', 'get_tree', '-r'], { timeout: 5000, env: ipcEnv() });
  let tree; try { tree = JSON.parse(r.out); } catch { return []; }
  const out = [];
  (function walk(n) {
    if (n && (n.type === 'con' || n.type === 'floating_con') && (n.app_id || (n.window_properties && n.window_properties.class)) && !(n.nodes && n.nodes.length)) {
      const id = n.app_id || n.window_properties.class;
      out.push({ con: n.id, app: id, title: n.name || id, focused: !!n.focused, pid: n.pid });
    }
    (n.nodes || []).concat(n.floating_nodes || []).forEach(walk);
  })(tree);
  return out.filter(w => w.title !== 'Calex OS');
}

/* ---------- trabajos (cola en serie: pacman y flatpak usan bloqueos) ---------- */
const jobs = new Map(); let queue = Promise.resolve(); let jobSeq = 0;
function newJob(title, steps) {
  const id = 'j' + (++jobSeq) + '-' + crypto.randomBytes(3).toString('hex');
  const job = { id, title, status: 'queued', log: [], code: null, started: Date.now() };
  jobs.set(id, job);
  queue = queue.then(async () => {
    job.status = 'running';
    for (const s of steps) {
      job.log.push('$ ' + [s.cmd, ...s.args].join(' '));
      const r = await run(s.cmd, s.args, { timeout: 0, env: s.env, onLine: l => { job.log.push(l); if (job.log.length > 4000) job.log.splice(0, 1000); } });
      if (r.code !== 0) { job.status = 'error'; job.code = r.code; job.log.push(`✗ terminó con código ${r.code}`); return; }
    }
    job.status = 'done'; job.code = 0; job.log.push('✓ listo');
  }).catch(e => { job.status = 'error'; job.log.push(String(e)); });
  if (jobs.size > 60) jobs.delete(jobs.keys().next().value);
  return job;
}
async function aurPkgbuild(name) {
  const r = await fetch(`${AUR_RPC}/cgit/aur.git/plain/PKGBUILD?h=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('No se pudo leer el PKGBUILD (' + r.status + ')');
  const t = await r.text(); if (t.length > 400000) throw new Error('PKGBUILD demasiado grande');
  return t;
}
const sudo = (...a) => ({ cmd: 'sudo', args: ['-n', ...a] });
const needTool = (ok, msg) => { if (!ok) { const e = new Error(msg); e.status = 501; throw e; } };
const bad = msg => { const e = new Error(msg); e.status = 400; return e; };

const INSTALLER = process.env.CALEX_INSTALLER || '/usr/local/bin/calex-install';
async function listDisks() {
  if (process.env.CALEX_FAKE_DISKS) return [{ path: '/dev/nvme0n1', size: 512110190592, model: 'Samsung SSD 980', tran: 'nvme', removable: false }, { path: '/dev/sda', size: 1000204886016, model: 'WDC WD10EZEX', tran: 'sata', removable: false }];
  const r = await run('lsblk', ['-J', '-d', '-b', '-p', '-o', 'NAME,SIZE,MODEL,TRAN,RM,TYPE', '-e', '7,11,2']);
  let j; try { j = JSON.parse(r.out); } catch { return []; }
  const live = (await run('findmnt', ['-no', 'SOURCE', '/run/archiso/bootmnt'])).out.trim();
  const liveDisk = live ? (await run('lsblk', ['-no', 'PKNAME', live])).out.trim().split('\n')[0] : '';
  return (j.blockdevices || []).filter(d => d.type === 'disk' && d.size > 4e9 && path.basename(d.name) !== liveDisk)
    .map(d => ({ path: d.name, size: d.size, model: (d.model || 'Disco').trim(), tran: d.tran || '', removable: !!d.rm }));
}
async function installInfo() {
  const mem = (() => { try { return Math.round(/MemTotal:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo', 'utf8'))[1] / 1024); } catch { return 0; } })();
  let online = !!process.env.CALEX_FAKE_DISKS; if (!online) try { online = (await fetch('https://geo.mirror.pkgbuild.com/', { method: 'HEAD', signal: AbortSignal.timeout(8000) })).ok; } catch {}
  const tz = (await run('timedatectl', ['list-timezones'])).out.split('\n').filter(Boolean);
  return { live: fs.existsSync('/run/archiso') || !!process.env.CALEX_INSTALLER, uefi: fs.existsSync('/sys/firmware/efi/efivars'), ram: mem, online, timezones: tz, disks: await listDisks() };
}

async function createJob(b) {
  const { kind, src, id } = b || {};
  const c = caps();
  if (kind === 'update-all') {
    const steps = [];
    if (c.flatpak) steps.push({ cmd: 'flatpak', args: ['update', '--user', '-y', '--noninteractive'] });
    if (c.pacman) { needTool(c.sudo, 'Falta sudo'); steps.push(sudo('pacman', '-Syu', '--noconfirm')); }
    needTool(steps.length, 'No hay gestores de paquetes disponibles');
    return newJob('Actualizar el sistema', steps);
  }
  if (kind === 'self-update') {
    const root = path.join(SHELL, '..');
    needTool(c.git && fs.existsSync(path.join(root, '.git')), 'Calex OS no está instalado desde un repositorio git');
    return newJob('Actualizar Calex OS', [{ cmd: 'git', args: ['-C', root, 'pull', '--ff-only'] }]);
  }
  if (kind === 'install-os') {
    needTool(c.live || process.env.CALEX_INSTALLER, 'El instalador solo funciona desde el USB/ISO de Calex OS');
    const { disk, pass, hostname, tz, keymap, confirm } = b;
    if (confirm !== 'BORRAR') throw bad('Falta la confirmación BORRAR');
    const disks = await listDisks(); if (!disks.some(d => d.path === disk)) throw bad('Disco no válido');
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(hostname || '')) throw bad('Nombre de equipo no válido (minúsculas, números y guiones)');
    if (!/^[A-Za-z0-9_+\-\/]{1,60}$/.test(tz || '') || !fs.existsSync('/usr/share/zoneinfo/' + tz)) throw bad('Zona horaria no válida');
    if (!/^[a-z0-9_.-]{1,24}$/.test(keymap || '')) throw bad('Teclado no válido');
    if (typeof pass !== 'string' || pass.length < 1 || pass.length > 100 || /[\r\n\0]/.test(pass)) throw bad('Contraseña no válida');
    const env = { CALEX_AUTO: '1', CALEX_DISK: disk, CALEX_CONFIRM: 'BORRAR', CALEX_PASS: pass, CALEX_HOSTNAME: hostname, CALEX_TZ: tz, CALEX_KEYMAP: keymap };
    return newJob('Instalar Calex OS', [{ cmd: 'sudo', args: ['-n', '-E', INSTALLER], env }]);
  }
  if (kind === 'refresh-flatpak') { needTool(c.flatpak, 'Flatpak no está instalado'); return newJob('Actualizar catálogo Flatpak', [{ cmd: 'flatpak', args: ['update', '--user', '--appstream', '-y', '--noninteractive'] }]); }
  if (kind !== 'install' && kind !== 'remove' && kind !== 'update') throw bad('Tipo de trabajo no válido');
  if (src === 'flatpak') {
    needTool(c.flatpak, 'Flatpak no está instalado'); if (!RE_FLAT.test(id || '')) throw bad('ID de Flatpak no válido');
    const steps = [];
    if (kind === 'install') { steps.push({ cmd: 'flatpak', args: ['remote-add', '--user', '--if-not-exists', 'flathub', 'https://dl.flathub.org/repo/flathub.flatpakrepo'] }); steps.push({ cmd: 'flatpak', args: ['install', '--user', '-y', '--noninteractive', 'flathub', id] }); }
    else if (kind === 'update') steps.push({ cmd: 'flatpak', args: ['update', '--user', '-y', '--noninteractive', id] });
    else steps.push({ cmd: 'flatpak', args: ['uninstall', '--user', '-y', '--noninteractive', id] });
    return newJob(`${kind === 'install' ? 'Instalar' : kind === 'update' ? 'Actualizar' : 'Quitar'} ${id}`, steps);
  }
  if (src === 'pacman') {
    needTool(c.pacman && c.sudo, 'pacman/sudo no disponibles (¿no es Arch?)'); if (!RE_PKG.test(id || '')) throw bad('Nombre de paquete no válido');
    const step = kind === 'remove' ? sudo('pacman', '-Rns', '--noconfirm', '--', id) : sudo('pacman', '-S', '--noconfirm', '--needed', '--', id);
    return newJob(`${kind === 'remove' ? 'Quitar' : 'Instalar'} ${id}`, [step]);
  }
  if (src === 'aur') {
    needTool(c.pacman, 'pacman no disponible'); if (!RE_PKG.test(id || '')) throw bad('Nombre de paquete no válido');
    if (kind === 'remove') { needTool(c.sudo, 'Falta sudo'); return newJob('Quitar ' + id, [sudo('pacman', '-Rns', '--noconfirm', '--', id)]); }
    needTool(c.aur, 'No hay ayudante de AUR (paru o yay). Ejecuta install-arch.sh');
    if (!b.confirmAur || !/^[0-9a-f]{64}$/.test(b.pkgbuildSha || '')) throw bad('Los paquetes AUR requieren revisar el PKGBUILD y confirmar');
    let now; try { now = await aurPkgbuild(id); } catch (e) { throw bad(e.message); }
    if (sha(now) !== b.pkgbuildSha) throw bad('El PKGBUILD cambió desde que lo revisaste. Vuelve a abrirlo.');
    const h = aurHelper();
    const args = h === 'paru' ? ['-S', '--noconfirm', '--skipreview', '--needed', '--', id] : ['-S', '--noconfirm', '--needed', '--answerclean', 'None', '--answerdiff', 'None', '--answeredit', 'None', '--answerupgrade', 'None', '--', id];
    return newJob((kind === 'update' ? 'Actualizar ' : 'Instalar ') + id + ' (AUR)', [{ cmd: h, args }]);
  }
  throw bad('Origen no válido');
}

/* ---------- servidor ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
const json = (res, code, o) => { const b = JSON.stringify(o); res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(b); };
const readBody = req => new Promise((ok, no) => { let s = ''; req.on('data', d => { s += d; if (s.length > 20000) { req.destroy(); no(bad('Cuerpo demasiado grande')); } }); req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch { no(bad('JSON no válido')); } }); });
const HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);

async function api(req, res, url) {
  const route = url.pathname.slice(5);
  const m = req.method;
  if (route === 'caps') return json(res, 200, caps());
  if (route === 'search' && m === 'GET') {
    const src = url.searchParams.get('src'), q = (url.searchParams.get('q') || '').trim();
    if (!SEARCH[src]) throw bad('Origen no válido'); if (!RE_QUERY.test(q)) throw bad('Búsqueda no válida');
    try { return json(res, 200, { results: await SEARCH[src](q) }); } catch (e) { return json(res, 502, { error: 'No se pudo consultar ' + src + ': ' + e.message }); }
  }
  if (route === 'installed') return json(res, 200, await installed());
  if (route === 'updates') return json(res, 200, await updates());
  if (route === 'aur/pkgbuild') {
    const name = url.searchParams.get('name') || ''; if (!RE_PKG.test(name)) throw bad('Nombre no válido');
    try { const t = await aurPkgbuild(name); return json(res, 200, { name, sha: sha(t), text: t, url: `${AUR_RPC}/packages/${name}` }); } catch (e) { return json(res, 502, { error: e.message }); }
  }
  if (route === 'install/info') return json(res, 200, await installInfo());
  if (route === 'jobs' && m === 'POST') { const j = await createJob(await readBody(req)); return json(res, 200, { id: j.id }); }
  if (route.startsWith('jobs/') && m === 'GET') {
    const j = jobs.get(route.slice(5)); if (!j) return json(res, 404, { error: 'no existe' });
    const since = +url.searchParams.get('since') || 0; return json(res, 200, { id: j.id, title: j.title, status: j.status, code: j.code, next: j.log.length, lines: j.log.slice(since) });
  }
  if (route === 'apps') return json(res, 200, { apps: scanApps().map(a => ({ id: a.id, name: a.name, comment: a.comment, cats: a.cats, icon: !!findIcon(a.icon) })) });
  if (route.startsWith('icon/')) {
    const a = scanApps().find(x => x.id === decodeURIComponent(route.slice(5))); const p = a && findIcon(a.icon);
    if (!p) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); return fs.createReadStream(p).pipe(res);
  }
  if (route === 'openurl' && m === 'POST') {
    const { url } = await readBody(req); const RE_URL = /^https:\/\/[a-z0-9]([a-z0-9.-]{0,120})(:\d{1,5})?(\/[^\s"'<>\\]{0,300})?$/i;
    if (typeof url !== 'string' || !RE_URL.test(url)) throw bad('Dirección no válida (solo https)');
    const host = new URL(url).hostname.replace(/[^a-z0-9.-]/gi, '_');
    const bin = which('chromium') ? 'chromium' : which('google-chrome-stable') ? 'google-chrome-stable' : null; needTool(bin, 'Falta Chromium');
    const p = spawn(bin, ['--app=' + url, '--ozone-platform=wayland', '--user-data-dir=' + path.join(HOME, '.config/calex-web', host), '--lang=es', '--no-first-run', '--disable-features=Translate,TranslateUI'], { detached: true, stdio: 'ignore', env: { ...process.env, ...ipcEnv() } });
    p.on('error', () => {}); p.unref(); return json(res, 200, { ok: true });
  }
  if (route === 'installer' && m === 'POST') {
    // Instalador nativo (terminal + whiptail): solo desde el USB/ISO
    needTool(caps().live || process.env.CALEX_INSTALLER, 'El instalador solo funciona desde el USB/ISO de Calex OS');
    needTool(which('foot') ? 'foot' : null, 'Falta la terminal foot');
    const p = spawn('foot', ['-T', 'Instalar Calex OS', '-e', 'sudo', '-n', '/usr/local/bin/calex-install'], { detached: true, stdio: 'ignore', env: { ...process.env, ...ipcEnv() } });
    p.on('error', () => {}); p.unref(); return json(res, 200, { ok: true });
  }
  if (route === 'calex' && m === 'POST') {
    // Calex nativo: el paquete oficial instala /usr/bin/calex (ventana de app o asistente de voz)
    const { voz } = await readBody(req); needTool(which('calex') ? 'calex' : null, 'Calex no está instalado (paquete calex)');
    const p = spawn('calex', voz ? ['--voz'] : [], { detached: true, stdio: 'ignore', env: { ...process.env, ...ipcEnv() } });
    p.on('error', () => {}); p.unref(); return json(res, 200, { ok: true });
  }
  if (route === 'launch' && m === 'POST') {
    const { id } = await readBody(req); const a = scanApps().find(x => x.id === id); if (!a) throw bad('App desconocida');
    needTool(which('gio'), 'Falta gio (paquete glib2)');
    const p = spawn('gio', ['launch', a.path], { detached: true, stdio: 'ignore', env: { ...process.env, ...ipcEnv() } }); p.on('error', () => {}); p.unref(); return json(res, 200, { ok: true });
  }
  if (route === 'windows') return json(res, 200, { windows: await windows() });
  if (route === 'window/focus' && m === 'POST') {
    const { con, action } = await readBody(req); const comp = compositor();
    if (!(Number.isInteger(con) || (typeof con === 'string' && RE_ADDR.test(con)))) throw bad('Ventana no válida');
    needTool(comp, 'Requiere Hyprland o sway');
    const known = (await windows()).some(w => w.con === con); if (!known) throw bad('Esa ventana ya no existe');
    if (comp === 'hyprland') await run('hyprctl', ['dispatch', action === 'close' ? 'closewindow' : 'focuswindow', 'address:' + con], { env: ipcEnv() });
    else await run('swaymsg', [`[con_id=${con}]`, action === 'close' ? 'kill' : 'focus'], { env: ipcEnv() });
    return json(res, 200, { ok: true });
  }
  if (route === 'shell/focus' && m === 'POST') { const comp = compositor(); needTool(comp, 'Requiere Hyprland o sway');
    if (comp === 'hyprland') await run('hyprctl', ['dispatch', 'focuswindow', 'title:^Calex OS$'], { env: ipcEnv() }); else await run('swaymsg', ['[title="Calex OS"]', 'focus'], { env: ipcEnv() });
    return json(res, 200, { ok: true }); }
  if (route === 'power' && m === 'POST') {
    const { action } = await readBody(req); const map = { poweroff: ['systemctl', 'poweroff'], reboot: ['systemctl', 'reboot'], suspend: ['systemctl', 'suspend'] };
    if (!map[action]) throw bad('Acción no válida'); const r = await run(map[action][0], map[action].slice(1)); return json(res, r.code === 0 ? 200 : 500, { ok: r.code === 0 });
  }
  return json(res, 404, { error: 'ruta desconocida' });
}

const server = http.createServer(async (req, res) => {
  try {
    if (!HOSTS.has(req.headers.host || '')) { res.writeHead(403); return res.end('host no permitido'); }
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) {
      if (req.headers['x-calex-token'] !== TOKEN) return json(res, 401, { error: 'token' });
      if (req.method === 'POST' && req.headers.origin && !HOSTS.has(new URL(req.headers.origin).host)) return json(res, 403, { error: 'origen' });
      return await api(req, res, url);
    }
    let p = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    if (p.endsWith('/') || p === '.' || p === path.sep) p = 'index.html';
    const file = path.join(SHELL, p);
    if (!file.startsWith(SHELL)) { res.writeHead(403); return res.end(); }
    let data; try { data = fs.readFileSync(file); } catch { res.writeHead(404); return res.end('no encontrado'); }
    if (p === 'index.html') data = Buffer.from(data.toString('utf8').replace('<head>', `<head>\n<meta name="calex-token" content="${TOKEN}">`));
    res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': p === 'index.html' ? 'no-store' : 'no-cache', 'x-content-type-options': 'nosniff' });
    res.end(data);
  } catch (e) { json(res, e.status || 500, { error: e.message || 'error' }); }
});
server.listen(PORT, '127.0.0.1', () => console.log(`Calex OS en http://127.0.0.1:${PORT}  (calex-pkgd ${VERSION})`));
export { server, TOKEN };
