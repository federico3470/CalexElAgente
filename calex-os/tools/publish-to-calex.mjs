// Copia el escritorio de Calex OS a ../public/os/ para que lo sirva el propio servidor de Calex (https://TU-URL/os/).
// Asi Calex corre DENTRO del sistema (mismo origen: sin bloqueos de iframe y con tu sesion).   node calex-os/tools/publish-to-calex.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, '..', 'shell'), dst = path.join(here, '..', '..', 'public', 'os');
fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(dst, f));
// el manifiesto apunta al icono de Calex y arranca en /os/
const m = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
m.start_url = '/os/'; m.scope = '/os/'; m.icons = [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-192.png', sizes: '192x192', type: 'image/png' }];
fs.writeFileSync(path.join(dst, 'manifest.json'), JSON.stringify(m));
console.log('Publicado en public/os/ (' + fs.readdirSync(dst).length + ' archivos). Despliega con: npx wrangler deploy  ->  https://TU-URL/os/');
