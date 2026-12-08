// Arma el video vertical 1080x1920 a partir de los cuadros grabados + subtítulos por paso.
// Uso: node capturas/tiktok/componer.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const HERE = import.meta.dirname, RAW = path.join(HERE, "raw");
const FF = "C:\\Users\\fede\\LaunchBox\\ThirdParty\\FFMPEG\\ffmpeg.exe";
const OUT = path.join(HERE, "..", "Calex-TikTok.mp4");
const g = JSON.parse(fs.readFileSync(path.join(HERE, "grabacion.json"), "utf8"));
const t0 = g.frames[0].t;
const marks = Object.fromEntries(g.marks.map((m) => [m.label, m.t]));

// recortar la carga inicial en blanco (hasta ~1 s antes de la portada)
const inicio = Math.max(0, (marks.portada ?? 2) - 1.0);
const fs2 = g.frames.filter((f) => f.t - t0 >= inicio);
const dur = fs2.at(-1).t - fs2[0].t;

let lst = [];
for (let i = 0; i < fs2.length; i++) {
  const next = fs2[i + 1]?.t ?? (fs2[i].t + 1.2);
  const d = i === fs2.length - 1 ? 4.0 : Math.min(Math.max(next - fs2[i].t, 0.02), 0.9);
  lst.push(`file '${path.join(RAW, fs2[i].f).replace(/\\/g, "/")}'`, `duration ${d.toFixed(3)}`);
}
lst.push(`file '${path.join(RAW, fs2.at(-1).f).replace(/\\/g, "/")}'`, "duration 4.0");
fs.writeFileSync(path.join(HERE, "lista.txt"), "ffconcat version 1.0\n" + lst.join("\n") + "\n");

const S = {
  portada: (marks.portada ?? 2.6) - inicio,
  invitado: (marks.invitado ?? 9) - inicio,
  app: (marks.app ?? 14) - inicio,
  mensaje: (marks.mensaje ?? 20) - inicio,
  respuesta: (marks.respuesta ?? 35) - inicio,
  code: (marks.code ?? marks.codesin ?? dur) - inicio,
};
const end = dur + 4.0;
const caps = [
  [0, S.portada, "Así es Calex"],
  [S.portada, S.invitado, "Entre como invitado: sin cuenta ni contraseña"],
  [S.invitado, S.app, "Cada uno lo deja a su gusto"],
  [S.app, S.mensaje, "Y ya está dentro"],
  [S.mensaje, S.respuesta, "Pregunte lo que sea: responde Zyra"],
  [S.respuesta, S.code, "También programa, con Code"],
  [S.code, end, "Calex · calex.federicoreta773.workers.dev"],
];
const font = "C\\:/Windows/Fonts/seguisb.ttf";const esc = (s) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/:/g, "\\:").replace(/%/g, "\\%");
const draw = (text, size, y, a, b, color = "white") =>
  `drawtext=fontfile='${font}':text='${esc(text)}':fontcolor=${color}:fontsize=${size}:x=(w-text_w)/2:y=${y}:box=1:boxcolor=black@0.62:boxborderw=22:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'`;

const vf = [
  "scale=1080:1920:flags=lanczos",
  draw("calex.federicoreta773.workers.dev", 28, 56, 0, 999, "white@0.8"),
  ...caps.map(([a, b, t]) => draw(t, 46, 150, a, b)),
].join(",");

execFileSync(FF, [
  "-y", "-hide_banner", "-f", "concat", "-safe", "0", "-i", path.join(HERE, "lista.txt"),
  "-vf", vf, "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
  "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT,
], { stdio: "inherit" });
console.log("listo:", OUT, "·", end.toFixed(1) + "s");
