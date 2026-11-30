// Modo demostración: arranca calex-pkgd con programas SIMULADOS (no instala nada real) para probar la
// interfaz de la Store y Actualizaciones sin Arch.   node daemon/demo-mock.mjs   → http://127.0.0.1:8800
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.CALEX_PORT || 8800, MOCK = PORT + 1;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'calexdemo-')), bin = path.join(tmp, 'bin'), apps = path.join(tmp, 'apps');
fs.mkdirSync(bin); fs.mkdirSync(apps);
const shim = (n, b) => { const f = path.join(bin, n); fs.writeFileSync(f, '#!/bin/sh\n' + b + '\n'); fs.chmodSync(f, 0o755); };
const prog = (what) => `for i in 1 2 3 4; do echo "${what} [$((i*25))%]"; sleep 0.5; done; echo "hecho"`;
shim('sudo', 'while [ "$1" = "-n" ] || [ "$1" = "-E" ]; do shift; done; exec "$@"');
shim('flatpak', `case "$1" in list) printf 'org.mozilla.firefox\\tFirefox\\t130.0\\norg.videolan.VLC\\tVLC\\t3.0.21\\n';; remote-ls) printf 'org.videolan.VLC\\tVLC\\t3.0.22\\norg.gimp.GIMP\\tGIMP\\t2.10.38\\n';; *) ${prog('flatpak')};; esac`);
shim('pacman', `case "$1" in -Ss) printf 'extra/htop 3.3.0-1\\n    Visor interactivo de procesos\\nextra/neovim 0.10.1-1\\n    Editor de texto\\n';; -Qe) printf 'base 3-2\\nlinux 6.10.1-1\\nhtop 3.3.0-1\\nyay 12.3.5-1\\n';; -Qm) printf 'yay 12.3.5-1\\n';; *) ${prog('pacman')};; esac`);
shim('checkupdates', `printf 'linux 6.10.1-1 -> 6.10.2-1\\nmesa 24.1.4-1 -> 24.1.5-1\\nfirefox 129.0-1 -> 130.0-1\\n'`);
shim('paru', `case "$1" in -Qua) printf 'yay 12.3.5-1 -> 12.4.0-1\\n';; *) ${prog('paru')};; esac`);
shim('gio', 'echo lanzado');
shim('swaymsg', `case "$*" in *get_tree*) echo '{"type":"root","nodes":[{"type":"workspace","nodes":[{"id":7,"type":"con","app_id":"org.mozilla.firefox","name":"Calex OS: nueva pestaña — Firefox","pid":1,"nodes":[]},{"id":8,"type":"con","app_id":"chromium","name":"Calex OS","pid":2,"nodes":[]}]}]}';; *) echo ok;; esac`);
const desk = (f, n, c, cats) => fs.writeFileSync(path.join(apps, f), `[Desktop Entry]\nType=Application\nName=${n}\nComment=${c}\nExec=${f}\nCategories=${cats}\n`);
desk('org.mozilla.firefox.desktop', 'Firefox', 'Navegador web', 'Network;'); desk('org.videolan.VLC.desktop', 'VLC', 'Reproductor multimedia', 'AudioVideo;');
desk('org.gnome.Calculator.desktop', 'Calculadora GNOME', 'Hace cuentas', 'Utility;'); desk('gimp.desktop', 'GIMP', 'Editor de imágenes', 'Graphics;'); desk('code.desktop', 'Visual Studio Code', 'Editor de código', 'Development;');
const FH = [['org.mozilla.firefox', 'Firefox', 'Navegador web rápido y privado'], ['org.videolan.VLC', 'VLC', 'Reproduce cualquier video o audio'], ['org.gimp.GIMP', 'GIMP', 'Editor de imágenes profesional'], ['com.valvesoftware.Steam', 'Steam', 'Tienda y juegos'], ['com.discordapp.Discord', 'Discord', 'Chat de voz y texto'], ['com.obsproject.Studio', 'OBS Studio', 'Grabación y streaming'], ['com.spotify.Client', 'Spotify', 'Música en streaming'], ['org.libreoffice.LibreOffice', 'LibreOffice', 'Suite ofimática'], ['org.telegram.desktop', 'Telegram', 'Mensajería']];
const AUR = [['yay', 'Yet another yogurt, ayudante de AUR', 'Jguer', 1800, 62.4], ['visual-studio-code-bin', 'Editor de código de Microsoft (binario)', 'Aur-maintainer', 1500, 30.1], ['spotify', 'Cliente de Spotify (binario oficial)', 'Eschwartz', 1100, 15.3], ['google-chrome', 'Navegador de Google', 'Pj', 2200, 40.2]];
fs.writeFileSync(path.join(tmp, 'calex-install-mock.sh'), '#!/bin/sh\nfor s in "Comprobaciones" "Disco de destino" "Datos del sistema" "Particionando /dev/nvme0n1" "Instalando el sistema base (simulado)" "Configurando" "Instalando el escritorio Calex (simulado)" "Instalando el cargador de arranque"; do printf "\\033[1m==> %s\\033[0m\\n" "$s"; sleep 1.2; echo "  ... simulado, no se toca ningun disco"; done\necho OK\n', { mode: 0o755 });
const mock = http.createServer(async (req, res) => {
  if (req.url.startsWith('/rpc/v5/search/')) { const q = decodeURIComponent(req.url.split('/').pop().split('?')[0]).toLowerCase(); return res.end(JSON.stringify({ results: AUR.filter(a => (a[0] + a[1]).toLowerCase().includes(q)).map(a => ({ Name: a[0], Description: a[1], Version: '1.0-1', Maintainer: a[2], NumVotes: a[3], Popularity: a[4], OutOfDate: null, LastModified: 1 })) })); }
  if (req.url.startsWith('/cgit/aur.git/plain/PKGBUILD')) { const n = new URL(req.url, 'http://x').searchParams.get('h'); return res.end(`# Maintainer: demostración\npkgname=${n}\npkgver=1.0\npkgrel=1\npkgdesc="Paquete de demostración"\narch=('x86_64')\nurl="https://aur.archlinux.org/packages/${n}"\nlicense=('custom')\ndepends=('glibc')\nsource=("https://example.com/${n}-1.0.tar.gz")\nsha256sums=('0000000000000000000000000000000000000000000000000000000000000000')\n\nbuild() {\n  cd "$srcdir/${n}-1.0"\n  make\n}\n\npackage() {\n  cd "$srcdir/${n}-1.0"\n  make DESTDIR="$pkgdir" install\n}\n`); }
  if (req.url === '/api/v2/search') { let b = ''; for await (const c of req) b += c; const q = (JSON.parse(b).query || '').toLowerCase(); return res.end(JSON.stringify({ hits: FH.filter(f => (f[1] + f[2]).toLowerCase().includes(q)).map(f => ({ app_id: f[0], name: f[1], summary: f[2], icon: '' })) })); }
  res.statusCode = 404; res.end();
});
await new Promise(r => mock.listen(MOCK, '127.0.0.1', r));
console.log('MODO DEMOSTRACIÓN: programas simulados, no se instala nada real.');
spawn(process.execPath, [path.join(HERE, 'calex-pkgd.mjs')], { stdio: 'inherit', env: { ...process.env, PATH: bin + ':' + process.env.PATH, HOME: tmp, CALEX_PORT: PORT, CALEX_AUR_RPC: 'http://127.0.0.1:' + MOCK, CALEX_FLATHUB_API: 'http://127.0.0.1:' + MOCK, CALEX_APP_DIRS: apps, CALEX_FAKE_DISKS: '1', CALEX_INSTALLER: path.join(tmp, 'calex-install-mock.sh'), CALEX_CONFIG: path.join(tmp, 'none.json') } });
