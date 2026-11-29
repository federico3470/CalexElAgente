// Pruebas de calex-pkgd con programas SIMULADOS (flatpak, pacman, paru, checkupdates, sudo, swaymsg, gio)
// y un servidor falso de AUR/Flathub. No toca el sistema real.   node daemon/test.mjs
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'calexpkgd-'));
const bin = path.join(tmp, 'bin'); fs.mkdirSync(bin);
const LOG = path.join(tmp, 'calls.log');
const shim = (name, body) => { const f = path.join(bin, name); fs.writeFileSync(f, `#!/bin/sh\necho "${name} $*" >> "${LOG}"\n${body}\n`); fs.chmodSync(f, 0o755); };
shim('sudo', 'while [ "$1" = "-n" ] || [ "$1" = "-E" ]; do shift; done; exec "$@"');
shim('flatpak', `case "$1" in
 list) printf 'org.gnome.Calculator\\tCalculadora\\t46.1\\n';;
 remote-ls) printf 'org.mozilla.firefox\\tFirefox\\t130.0\\n';;
 search) printf 'org.gimp.GIMP\\tGIMP\\tEditor de imagen\\t2.10\\n';;
 *) echo "flatpak ok $*";; esac`);
shim('pacman', `case "$1" in
 -Ss) printf 'extra/htop 3.3.0-1 [installed]\\n    Interactive process viewer\\nextra/htop-extra 1.0-1\\n    Cosa\\n';;
 -Qe) printf 'htop 3.3.0-1\\nneovim 0.10-1\\nmi-aur-pkg 1.0-1\\n';;
 -Qm) printf 'mi-aur-pkg 1.0-1\\n';;
 *) echo "pacman ok $*";; esac`);
shim('checkupdates', `printf 'linux 6.10.1-1 -> 6.10.2-1\\nhtop 3.3.0-1 -> 3.3.1-1\\n'; exit 0`);
shim('paru', `case "$1" in -Qua) printf 'mi-aur-pkg 1.0-1 -> 1.1-1\\n';; *) echo "paru ok $*";; esac`);
shim('gio', 'echo "gio ok $*"');
shim('chromium', 'echo "chromium ok $*"');
shim('swaymsg', `case "$*" in *get_tree*) cat <<'J'
{"type":"root","nodes":[{"type":"output","nodes":[{"type":"workspace","nodes":[
 {"id":7,"type":"con","app_id":"org.gnome.Calculator","name":"Calculadora","focused":false,"pid":111,"nodes":[]},
 {"id":8,"type":"con","app_id":"chromium","name":"Calex OS","focused":true,"pid":112,"nodes":[]}],"floating_nodes":[]}]}]}
J
;; *) echo '[{"success":true}]';; esac`);

shim('hyprctl', `case "$1" in clients) cat <<'J'
[{"address":"0xaaa111","mapped":true,"class":"org.gnome.Calculator","title":"Calculadora","pid":1,"focusHistoryID":1},
 {"address":"0xbbb222","mapped":true,"class":"chromium","title":"Calex OS","pid":2,"focusHistoryID":0}]
J
;; *) echo ok;; esac`);
const apps = path.join(tmp, 'apps'); fs.mkdirSync(apps);
fs.writeFileSync(path.join(apps, 'htop.desktop'), '[Desktop Entry]\nType=Application\nName=Htop\nExec=htop\nIcon=htop\nCategories=System;Monitor;\n');
fs.writeFileSync(path.join(apps, 'oculta.desktop'), '[Desktop Entry]\nType=Application\nName=Oculta\nExec=x\nNoDisplay=true\n');

const PKGBUILD = 'pkgname=mi-aur-pkg\npkgver=1.1\n';
const mock = http.createServer((req, res) => {
  if (req.url.startsWith('/rpc/v5/search/')) { res.end(JSON.stringify({ results: [{ Name: 'yay', Description: 'AUR helper', Version: '12', NumVotes: 100, Popularity: 9.5, Maintainer: 'x', OutOfDate: null, LastModified: 1 }, { Name: 'bad name;rm', Description: '', Version: '1', NumVotes: 0, Popularity: 0 }] })); }
  else if (req.url.startsWith('/cgit/aur.git/plain/PKGBUILD')) { res.end(globalThis.CURRENT_PKGBUILD || PKGBUILD); }
  else if (req.url === '/api/v2/search') { res.end(JSON.stringify({ hits: [{ app_id: 'org.gimp.GIMP', name: 'GIMP', summary: 'Imágenes', icon: 'https://dl.flathub.org/media/x.png' }, { app_id: 'no-valido', name: 'x' }] })); }
  else { res.statusCode = 404; res.end(); }
});
await new Promise(r => mock.listen(18801, '127.0.0.1', r));

const PORT = 18800, B = `http://127.0.0.1:${PORT}`;
const child = spawn(process.execPath, [path.join(HERE, 'calex-pkgd.mjs')], { env: { ...process.env, PATH: bin + ':' + process.env.PATH, HOME: tmp, CALEX_PORT: PORT, CALEX_AUR_RPC: 'http://127.0.0.1:18801', CALEX_FLATHUB_API: 'http://127.0.0.1:18801', CALEX_APP_DIRS: apps, CALEX_CONFIG: path.join(tmp, 'none.json') }, stdio: 'inherit' });
await new Promise(r => setTimeout(r, 900));

let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : (fail++, console.log('  ✗', name, extra)); console.log(ok ? '  ✓' : '  ✗', name); };
const html = await (await fetch(B + '/')).text();
const TOKEN = /name="calex-token" content="([0-9a-f]+)"/.exec(html)?.[1];
t('la página inyecta el token', !!TOKEN);
const get = (p, tok = TOKEN) => fetch(B + p, { headers: { 'x-calex-token': tok } });
const post = (p, b, extra = {}) => fetch(B + p, { method: 'POST', headers: { 'x-calex-token': TOKEN, 'content-type': 'application/json', ...extra }, body: JSON.stringify(b) });
const J = async r => r.json();
const calls = () => fs.readFileSync(LOG, 'utf8');
const waitJob = async id => { for (let i = 0; i < 60; i++) { const j = await J(await get('/api/jobs/' + id)); if (j.status === 'done' || j.status === 'error') return j; await new Promise(r => setTimeout(r, 100)); } };

t('sin token → 401', (await get('/api/caps', 'x')).status === 401);
const rawStatus = hdr => new Promise(ok => { const q = http.request({ host: '127.0.0.1', port: PORT, path: '/api/caps', headers: hdr }, r => { r.resume(); ok(r.statusCode); }); q.end(); });
t('Host ajeno (DNS rebinding) → 403', (await rawStatus({ host: 'evil.com', 'x-calex-token': TOKEN })) === 403);
t('Origin ajeno en POST → 403', (await post('/api/jobs', { kind: 'update-all' }, { origin: 'http://evil.com' })).status === 403);
const caps = await J(await get('/api/caps'));
t('detecta herramientas', caps.flatpak && caps.pacman && caps.aur && caps.aurHelper === 'paru' && caps.sway);

const sp = await J(await get('/api/search?src=pacman&q=htop'));
t('búsqueda pacman', sp.results.length === 2 && sp.results[0].id === 'htop' && sp.results[0].installed === true && sp.results[0].repo === 'extra');
const sa = await J(await get('/api/search?src=aur&q=yay'));
t('búsqueda AUR (descarta nombres no válidos)', sa.results.length === 1 && sa.results[0].id === 'yay' && sa.results[0].votes === 100);
const sf = await J(await get('/api/search?src=flatpak&q=gimp'));
t('búsqueda Flathub (descarta IDs no válidos)', sf.results.length === 1 && sf.results[0].id === 'org.gimp.GIMP' && sf.results[0].icon.startsWith('https://dl.flathub.org/'));
t('consulta con caracteres peligrosos → 400', (await get('/api/search?src=pacman&q=' + encodeURIComponent('x;rm -rf /'))).status === 400);

const ins = await J(await get('/api/installed'));
t('instaladas: flatpak, pacman y AUR separados', ins.flatpak[0].id === 'org.gnome.Calculator' && ins.aur[0].id === 'mi-aur-pkg' && !ins.pacman.some(p => p.id === 'mi-aur-pkg') && ins.pacman.some(p => p.id === 'htop'));
const up = await J(await get('/api/updates'));
t('actualizaciones de Flatpak, Arch y AUR', up.flatpak.length === 1 && up.pacman.length === 2 && up.pacman[0].to === '6.10.2-1' && up.aur[0].id === 'mi-aur-pkg');
t('Calex OS sin git → no configurado', up.os && up.os.configured === false);

// instalaciones
let r = await post('/api/jobs', { kind: 'install', src: 'flatpak', id: 'org.gimp.GIMP' });
let j = await waitJob((await J(r)).id);
t('instalar Flatpak (--user, flathub)', j.status === 'done' && /flatpak install --user -y --noninteractive flathub org\.gimp\.GIMP/.test(calls()));
r = await post('/api/jobs', { kind: 'install', src: 'pacman', id: 'htop' }); j = await waitJob((await J(r)).id);
t('instalar pacman (sudo -n, --needed, --)', j.status === 'done' && /pacman -S --noconfirm --needed -- htop/.test(calls()));
r = await post('/api/jobs', { kind: 'remove', src: 'pacman', id: 'htop' }); j = await waitJob((await J(r)).id);
t('quitar pacman (-Rns)', j.status === 'done' && /pacman -Rns --noconfirm -- htop/.test(calls()));
for (const bad of [['pacman', 'x; rm -rf /'], ['pacman', '--root=/x'], ['pacman', '-Syu'], ['flatpak', 'no-valido'], ['flatpak', 'org.x.y; ls'], ['aur', '$(id)']])
  t(`rechaza id peligroso ${bad[0]}:${bad[1]}`, (await post('/api/jobs', { kind: 'install', src: bad[0], id: bad[1], confirmAur: true, pkgbuildSha: 'a'.repeat(64) })).status === 400);

// AUR: exige revisar el PKGBUILD
t('AUR sin confirmación → 400', (await post('/api/jobs', { kind: 'install', src: 'aur', id: 'mi-aur-pkg' })).status === 400);
const pk = await J(await get('/api/aur/pkgbuild?name=mi-aur-pkg'));
t('PKGBUILD con sha256', pk.text === PKGBUILD && pk.sha === crypto.createHash('sha256').update(PKGBUILD).digest('hex'));
r = await post('/api/jobs', { kind: 'install', src: 'aur', id: 'mi-aur-pkg', confirmAur: true, pkgbuildSha: pk.sha }); j = await waitJob((await J(r)).id);
t('AUR con PKGBUILD revisado → paru', j.status === 'done' && /paru -S --noconfirm --skipreview --needed -- mi-aur-pkg/.test(calls()));
globalThis.CURRENT_PKGBUILD = null;
t('AUR con sha equivocado → 400', (await post('/api/jobs', { kind: 'install', src: 'aur', id: 'mi-aur-pkg', confirmAur: true, pkgbuildSha: 'b'.repeat(64) })).status === 400);

r = await post('/api/jobs', { kind: 'update-all' }); j = await waitJob((await J(r)).id);
t('actualizar todo: flatpak y pacman -Syu en orden', j.status === 'done' && calls().indexOf('flatpak update --user') < calls().indexOf('pacman -Syu --noconfirm'));
t('trabajo con log y estado', j.lines.some(l => l.startsWith('$ ')) && j.lines.at(-1).includes('listo'));

// apps y ventanas
const ap = await J(await get('/api/apps'));
t('lista apps (.desktop) y oculta NoDisplay', ap.apps.some(a => a.name === 'Htop') && !ap.apps.some(a => a.name === 'Oculta'));
r = await post('/api/launch', { id: 'htop.desktop' }); await new Promise(r => setTimeout(r, 200));
t('lanzar app con gio', (await r.json()).ok && /gio launch .*htop\.desktop/.test(calls()));
t('lanzar app desconocida → 400', (await post('/api/launch', { id: '../../etc/passwd' })).status === 400);
const w = await J(await get('/api/windows'));
t('ventanas de sway (oculta el propio shell)', w.windows.length === 1 && w.windows[0].con === 7);
t('enfocar ventana', (await post('/api/window/focus', { con: 7 })).ok && /swaymsg \[con_id=7\] focus/.test(calls()));
t('ventana inexistente → 400', (await post('/api/window/focus', { con: 99 })).status === 400);
t('con no numérico → 400', (await post('/api/window/focus', { con: '7; reboot' })).status === 400);
t('ruta fuera de shell → 403/404', [403, 404].includes((await fetch(B + '/..%2f..%2fetc/passwd')).status));

// ---- Hyprland (hyprctl simulado) ----
const child2 = spawn(process.execPath, [path.join(HERE, 'calex-pkgd.mjs')], { env: { ...process.env, PATH: bin + ':' + process.env.PATH, HOME: tmp, CALEX_PORT: 18802, CALEX_COMPOSITOR: 'hyprland', CALEX_APP_DIRS: apps, CALEX_CONFIG: path.join(tmp, 'none.json') }, stdio: 'inherit' });
await new Promise(r => setTimeout(r, 900));
const B2 = 'http://127.0.0.1:18802', T2 = /name="calex-token" content="([0-9a-f]+)"/.exec(await (await fetch(B2 + '/')).text())?.[1];
const get2 = p => fetch(B2 + p, { headers: { 'x-calex-token': T2 } }), post2 = (p, b) => fetch(B2 + p, { method: 'POST', headers: { 'x-calex-token': T2, 'content-type': 'application/json' }, body: JSON.stringify(b) });
t('Hyprland: detecta el compositor', (await J(await get2('/api/caps'))).compositor === 'hyprland');
const hw = await J(await get2('/api/windows'));
t('Hyprland: lista ventanas (oculta el escritorio Calex)', hw.windows.length === 1 && hw.windows[0].con === '0xaaa111' && hw.windows[0].app === 'org.gnome.Calculator');
t('Hyprland: enfocar por dirección', (await post2('/api/window/focus', { con: '0xaaa111' })).ok && /hyprctl dispatch focuswindow address:0xaaa111/.test(calls()));
t('Hyprland: cerrar ventana', (await post2('/api/window/focus', { con: '0xaaa111', action: 'close' })).ok && /hyprctl dispatch closewindow address:0xaaa111/.test(calls()));
t('Hyprland: dirección inválida → 400', (await post2('/api/window/focus', { con: '0xzz; reboot' })).status === 400);
t('Hyprland: ventana inexistente → 400', (await post2('/api/window/focus', { con: '0xdead' })).status === 400);
child2.kill();

// ---- apps web como ventana propia ----
r = await post('/api/openurl', { url: 'https://web.whatsapp.com/' }); await new Promise(r => setTimeout(r, 300));
t('abrir web: https válida lanza chromium --app', (await r.json()).ok && /chromium --app=https:\/\/web\.whatsapp\.com\/ .*--user-data-dir=.*calex-web\/web\.whatsapp\.com/.test(calls()));
for (const u of ['http://web.whatsapp.com/', 'javascript:alert(1)', 'https://x.com/a b', 'https://x.com/"; reboot', '--no-sandbox', 'file:///etc/passwd'])
  t('abrir web: rechaza ' + u, (await post('/api/openurl', { url: u })).status === 400);
child.kill(); mock.close();
console.log(`\n${pass} correctas, ${fail} fallidas`);
process.exit(fail ? 1 : 0);
