// Empaqueta el escritorio de Calex OS en UN solo archivo HTML (modo navegador, sin servicio) para abrirlo en el celular.
//   node tools/bundle.mjs  ->  out/calexos-movil.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'shell');
let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
h = h.replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, f) => '<script>\n' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script>/g, '<\\/script>') + '\n</script>');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(root, 'logo.svg')).toString('base64');
h = h.replaceAll('src="logo.svg"', `src="${logo}"`);
h = h.replace(/<link rel="manifest"[^>]*>\n?/, '');
fs.mkdirSync(path.join(root, '..', 'out'), { recursive: true });
const out = path.join(root, '..', 'out', 'calexos-movil.html');
fs.writeFileSync(out, h);
console.log(out, (h.length / 1024).toFixed(0) + ' KB');
