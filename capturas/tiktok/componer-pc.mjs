// Arma el video de PC (1920x1080, 60 fps) a partir de los cuadros + subtítulos.
// Uso: node capturas/tiktok/componer-pc.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const HERE = import.meta.dirname, RAW = path.join(HERE, "raw-pc");
const FF = "C:\\Users\\fede\\LaunchBox\\ThirdParty\\FFMPEG\\ffmpeg.exe";
const OUT = path.join(HERE, "..", "Calex-PC.mp4");
const g = JSON.parse(fs.readFileSync(path.join(HERE, "grabacion-pc.json"), "utf8"));
const t0 = g.frames[0].t;
const marks = Object.fromEntries(g.marks.map((m) => [m.label, m.t]));

const inicio = Math.max(0, (marks.entrada ?? 2) - 0.6);
// aire muerto: la respuesta ya terminó (~marcador respuesta − 8.7) y la pantalla no cambia
// hasta el clic en Code; se salta ese tramo para que el video no se sienta congelado.
const cutA = (marks.respuesta ?? 0) - 8.0;
const cutB = (marks.respuesta ?? 0) - 1.5;
const fs2 = g.frames.filter((f) => {
  const r = f.t - t0;
  return r >= inicio && !(r > cutA && r < cutB);
});

// duración de cada cuadro según el siguiente (mismo esquema que la lista concat)
const durs = fs2.map((f, i) => {
  const next = fs2[i + 1]?.t ?? (f.t + 1.2);
  return i === fs2.length - 1 ? 3.0 : Math.min(Math.max(next - f.t, 0.008), 0.5);
});
const outs = [];
let acc = 0;
for (let i = 0; i < fs2.length; i++) { outs.push(acc); acc += durs[i]; }
const total = acc;
const outOf = (relMark) => {
  const i = fs2.findIndex((f) => f.t - t0 >= relMark);
  return i < 0 ? total : outs[i];
};

let lst = [];
for (let i = 0; i < fs2.length; i++) {
  lst.push(`file '${path.join(RAW, fs2[i].f).replace(/\\/g, "/")}'`, `duration ${durs[i].toFixed(3)}`);
}
lst.push(`file '${path.join(RAW, fs2.at(-1).f).replace(/\\/g, "/")}'`, "duration 3.0");
fs.writeFileSync(path.join(HERE, "lista-pc.txt"), "ffconcat version 1.0\n" + lst.join("\n") + "\n");

const S = {
  app: outOf(marks.app ?? 10),
  mensaje: outOf(marks.mensaje ?? 14),
  respuesta: outOf(marks.respuesta ?? 30),
  code: outOf(marks.code ?? marks.codesin ?? 99),
};
const end = total + 3.0;
const caps = [
  [0, S.app, "Así se ve Calex en la computadora"],
  [S.app, S.mensaje, "Estilo iOS, a pantalla completa"],
  [S.mensaje, S.respuesta, "Pregunte lo que sea: responde Zyra"],
  [S.respuesta, S.code, "Y con Code sigue la misma charla"],
  [S.code, end, "Programe con Code, sin salir de Calex"],
];
const font = "C\\:/Windows/Fonts/seguisb.ttf";
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/:/g, "\\:").replace(/%/g, "\\%");
const draw = (text, size, x, y, a, b, color = "white") =>
  `drawtext=fontfile='${font}':text='${esc(text)}':fontcolor=${color}:fontsize=${size}:x=${x}:y=${y}:box=1:boxcolor=black@0.58:boxborderw=20:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'`;

const vf = [
  "scale=1920:1080:flags=lanczos",
  "fps=60",
  draw("calex.federicoreta773.workers.dev", 22, "w-text_w-28", "h-52", 0, 999, "white@0.8"),
  ...caps.map(([a, b, t]) => draw(t, 48, "(w-text_w)/2", "h-175", a, b)),
].join(",");

execFileSync(FF, [
  "-y", "-hide_banner", "-f", "concat", "-safe", "0", "-i", path.join(HERE, "lista-pc.txt"),
  "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "18",
  "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT,
], { stdio: "inherit" });
console.log("listo:", OUT, "·", end.toFixed(1) + "s");
