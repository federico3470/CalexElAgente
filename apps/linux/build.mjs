// Empaqueta Calex para Linux sin herramientas externas: un .deb (Debian, Ubuntu, Mint) y un .tar.gz (cualquier distribucion).
//   node apps/linux/build.mjs [version]
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib";
const HERE = import.meta.dirname, OUT = path.join(HERE, "..", "dist"), VER = process.argv[2] || "3.10";
const text = (f) => Buffer.from(fs.readFileSync(path.join(HERE, f), "utf8").replace(/\r\n/g, "\n")); // saltos de linea de Linux
const icon = fs.readFileSync(path.join(HERE, "..", "icon-256.png"));
const mtime = Math.floor(Date.now() / 1000);

// archivo tar (formato ustar); los directorios terminan en "/"
function tar(entries, comprimir = (b) => zlib.gzipSync(b, { level: 9 })) {
  const blocks = [];
  for (const [name, data, mode] of entries) {
    const dir = name.endsWith("/"), body = dir ? Buffer.alloc(0) : data, h = Buffer.alloc(512);
    const oct = (v, off, len) => h.write(v.toString(8).padStart(len - 1, "0") + "\0", off);
    h.write(name, 0, 100); oct(mode, 100, 8); oct(0, 108, 8); oct(0, 116, 8); oct(body.length, 124, 12); oct(mtime, 136, 12);
    h.fill(" ", 148, 156); h.write(dir ? "5" : "0", 156); h.write("ustar\0", 257); h.write("00", 263); h.write("root", 265); h.write("root", 297);
    h.write(h.reduce((a, b) => a + b, 0).toString(8).padStart(6, "0") + "\0 ", 148);
    blocks.push(h, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  return comprimir(Buffer.concat(blocks));
}
// contenedor ar (el formato exterior de un .deb)
function ar(files) {
  const out = [Buffer.from("!<arch>\n")];
  for (const [name, data] of files) {
    const h = name.padEnd(16) + String(mtime).padEnd(12) + "0".padEnd(6) + "0".padEnd(6) + "100644".padEnd(8) + String(data.length).padEnd(10) + "`\n";
    out.push(Buffer.from(h), data, Buffer.from(data.length % 2 ? "\n" : ""));
  }
  return Buffer.concat(out);
}

const bin = text("calex").toString().replace(/Calex [\d.]+ para Linux/, `Calex ${VER} para Linux`);
const files = [["usr/bin/calex", Buffer.from(bin), 0o755], ["usr/share/applications/calex.desktop", text("calex.desktop"), 0o644], ["usr/share/icons/hicolor/256x256/apps/calex.png", icon, 0o644]];
const dirs = new Set(["./"]);
for (const [f] of files) { const p = f.split("/"); for (let i = 1; i < p.length; i++) dirs.add("./" + p.slice(0, i).join("/") + "/"); }
const data = tar([...[...dirs].sort().map((d) => [d, null, 0o755]), ...files.map(([f, d, m]) => ["./" + f, d, m])]);
const size = Math.ceil(files.reduce((a, [, d]) => a + d.length, 0) / 1024);
const control = `Package: calex
Version: ${VER}
Section: utils
Priority: optional
Architecture: all
Installed-Size: ${size}
Depends: xdg-utils
Recommends: chromium | chromium-browser | google-chrome-stable | microsoft-edge-stable | brave-browser | firefox
Maintainer: Calex <federico3470@users.noreply.github.com>
Homepage: https://github.com/federico3470/CalexElAgente
Description: Calex, su asistente personal
 Abre Calex como una aplicacion de escritorio, con acceso directo al asistente de voz.
`;
fs.mkdirSync(OUT, { recursive: true });
const deb = path.join(OUT, `calex_${VER}_all.deb`), tgz = path.join(OUT, `Calex-${VER}-linux.tar.gz`);
fs.writeFileSync(deb, ar([["debian-binary", Buffer.from("2.0\n")], ["control.tar.gz", tar([["./", null, 0o755], ["./control", Buffer.from(control), 0o644]])], ["data.tar.gz", data]]));
const R = `calex-${VER}/`;
fs.writeFileSync(tgz, tar([[R, null, 0o755], [R + "calex", Buffer.from(bin), 0o755], [R + "install.sh", text("install.sh"), 0o755], [R + "calex.desktop", text("calex.desktop"), 0o644], [R + "calex.png", icon, 0o644]]));
console.log(deb, fs.statSync(deb).size); console.log(tgz, fs.statSync(tgz).size);
// Arch Linux, Manjaro, EndeavourOS: sudo pacman -U calex-<ver>-1-any.pkg.tar.zst
const bytes = files.reduce((a, [, d]) => a + d.length, 0);
const pkginfo = ["pkgname = calex", "pkgbase = calex", "xdata = pkgtype=pkg", `pkgver = ${VER}-1`, "pkgdesc = Calex, su asistente personal", "url = https://github.com/federico3470/CalexElAgente",
  `builddate = ${mtime}`, "packager = Calex <federico3470@users.noreply.github.com>", `size = ${bytes}`, "arch = any", "license = custom", "depend = sh", "depend = xdg-utils",
  "optdepend = chromium: ventana de aplicacion y asistente de voz", "optdepend = firefox: navegador alternativo", ""].join(String.fromCharCode(10));
const usr = [...dirs].filter((d) => d !== "./").sort().map((d) => [d.slice(2), null, 0o755]);
const arch = path.join(OUT, `calex-${VER}-1-any.pkg.tar.zst`);
fs.writeFileSync(arch, tar([[".PKGINFO", Buffer.from(pkginfo), 0o644], ...usr, ...files], (b) => zlib.zstdCompressSync(b)));
console.log(arch, fs.statSync(arch).size);
