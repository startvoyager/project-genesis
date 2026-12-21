// Film and sculpture of world 1042, the held-out world with the highest final
// flock gene under predation. Both arms are replayed from the frozen rules.
//   node atlas/school.mjs            -> frames in /tmp/school, plates/school.stl
//   bash: see atlas/film.sh for the FFmpeg step (school section)
import { run, HUNT } from "./swarm.mjs";
import { W, H } from "../public/world.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";

const SEED = 1042,
  FROM = 9400,
  STEP = 2;
const arms = [5, 0].map((n) => {
  const frames = [];
  const w = run(SEED, n, (w) => {
    if (w.tick < FROM || w.tick % STEP) return;
    frames.push({
      tick: w.tick,
      kills: w.kills + w.bites,
      cells: w.cells.map((c) => [c.id, c.x, c.y, c.angle, c.dna.flock, c.dna.diet > HUNT, c.dna.size]),
      food: w.food.map((f) => [f.x, f.y]),
      lev: w.leviathans.map((L) => [L.x, L.y, L.angle, L.rest]),
    });
  });
  return { n, frames, final: w.history.at(-1) };
});

// ---------- film ----------
const out = "/tmp/school";
mkdirSync(out, { recursive: true });
const WIDTH = 1600,
  HEIGHT = 900,
  PW = 740,
  PH = (PW * H) / W,
  TOP = 170;
const cv = createCanvas(WIDTH, HEIGHT),
  g = cv.getContext("2d");
const mono = "15px 'DejaVu Sans Mono'";
const trails = arms.map(() => new Map());
const flash = arms.map(() => []);
const lastAlive = arms.map(() => new Set());

for (let f = 0; f < arms[0].frames.length; f++) {
  g.fillStyle = "#0b0d0c";
  g.fillRect(0, 0, WIDTH, HEIGHT);
  g.fillStyle = "#efe6d8";
  g.font = mono;
  g.fillText("GENESIS   /   03", 40, 50);
  g.textAlign = "right";
  g.fillText("WORLD 1042   +   TICKS 9,400 – 10,000", WIDTH - 40, 50);
  g.textAlign = "left";
  g.strokeStyle = "#2a2a27";
  g.beginPath();
  g.moveTo(40, 72);
  g.lineTo(WIDTH - 40, 72);
  g.stroke();
  g.font = "bold 46px Inter";
  g.fillStyle = "#ffffff";
  g.fillText("Same world. Add danger.", 40, 132);

  arms.forEach((arm, k) => {
    const fr = arm.frames[f];
    const ox = 40 + k * (PW + 40),
      oy = TOP;
    const sx = PW / W;
    g.save();
    g.beginPath();
    g.rect(ox, oy, PW, PH);
    g.clip();
    const grad = g.createRadialGradient(ox + PW / 2, oy + PH / 2, 40, ox + PW / 2, oy + PH / 2, PW * 0.7);
    grad.addColorStop(0, "#10201e");
    grad.addColorStop(1, "#090c0c");
    g.fillStyle = grad;
    g.fillRect(ox, oy, PW, PH);
    g.fillStyle = "rgba(239,230,216,.28)";
    for (const [x, y] of fr.food) g.fillRect(ox + x * sx - 1, oy + y * sx - 1, 2, 2);
    // Trails: the last 40 frames of each grazer.
    const T = trails[k];
    const alive = new Set();
    for (const [id, x, y, , flock, hunter] of fr.cells) {
      alive.add(id);
      const t = T.get(id) ?? [];
      t.push([ox + x * sx, oy + y * sx]);
      if (t.length > 40) t.shift();
      T.set(id, t);
      g.strokeStyle = hunter ? "rgba(255,88,39,.35)" : `rgba(155,238,221,${0.12 + 0.5 * flock})`;
      g.lineWidth = 1.4;
      g.beginPath();
      t.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.stroke();
    }
    for (const id of lastAlive[k]) if (!alive.has(id)) {
      const t = T.get(id);
      if (t) flash[k].push({ x: t.at(-1)[0], y: t.at(-1)[1], age: 0 });
      T.delete(id);
    }
    lastAlive[k] = alive;
    // Deaths flash orange.
    flash[k] = flash[k].filter((p) => p.age < 18);
    for (const p of flash[k]) {
      g.strokeStyle = `rgba(255,88,39,${1 - p.age / 18})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, 4 + p.age * 1.4, 0, Math.PI * 2);
      g.stroke();
      p.age++;
    }
    // Cells: an oriented capsule; brightness follows the flock gene.
    for (const [, x, y, a, flock, hunter, size] of fr.cells) {
      g.save();
      g.translate(ox + x * sx, oy + y * sx);
      g.rotate(a);
      const r = 2.2 + 3 * size;
      g.fillStyle = hunter ? "#ff5827" : `rgb(${120 + 100 * flock},${220 + 30 * flock},${205 + 40 * flock})`;
      g.shadowColor = hunter ? "#ff5827" : "#9beedd";
      g.shadowBlur = 6 + 14 * flock;
      g.beginPath();
      g.ellipse(0, 0, r * 1.7, r, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    // Leviathans: a spiked ring. Resting ones dim.
    for (const [x, y, a, rest] of fr.lev) {
      g.save();
      g.translate(ox + x * sx, oy + y * sx);
      g.rotate(a);
      g.globalAlpha = rest ? 0.45 : 1;
      g.strokeStyle = "#ff5827";
      g.shadowColor = "#ff5827";
      g.shadowBlur = 18;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(0, 0, 11, 0, Math.PI * 2);
      for (let s = 0; s < 12; s++) {
        const t = (s * Math.PI) / 6;
        g.moveTo(11 * Math.cos(t), 11 * Math.sin(t));
        g.lineTo(17 * Math.cos(t), 17 * Math.sin(t));
      }
      g.stroke();
      g.fillStyle = "#ffb38a";
      g.beginPath();
      g.arc(7, 0, 3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.restore();
    g.strokeStyle = "#2a2a27";
    g.strokeRect(ox, oy, PW, PH);
    // Captions.
    const grazers = fr.cells.filter((c) => !c[5]);
    const mean = grazers.reduce((s, c) => s + c[4], 0) / (grazers.length || 1);
    g.font = mono;
    g.fillStyle = k ? "#efe6d8" : "#ff5827";
    g.fillText(k ? "●  CONTROL  /  NO LEVIATHANS" : "●  FIVE LEVIATHANS", ox, oy + PH + 40);
    g.fillStyle = "#8a877f";
    g.fillText(
      `FLOCK GENE  ${mean.toFixed(3)}     CELLS  ${fr.cells.length}`,
      ox,
      oy + PH + 70,
    );
    g.fillStyle = "#c9c4b8";
    g.fillRect(ox, oy + PH + 88, PW * Math.min(1, mean / 0.5), 3);
  });
  g.font = mono;
  g.fillStyle = "#8a877f";
  g.textAlign = "right";
  g.fillText("T  " + arms[0].frames[f].tick.toLocaleString("en"), WIDTH - 40, HEIGHT - 32);
  g.textAlign = "left";
  g.fillText("Brighter cells carry more of the flock gene. Orange rings mark deaths.", 40, HEIGHT - 32);
  writeFileSync(`${out}/${String(f).padStart(4, "0")}.jpg`, cv.toBuffer("image/jpeg", 90));
}

// ---------- sculpture ----------
// Space-time tubes for grazers and leviathans in the predation arm.
// X, Y: position. Z: time over the filmed 600 ticks.
const faces = [];
function tube(points, r, sides = 6) {
  let prev;
  for (const [x, y, z] of points) {
    const ring = Array.from({ length: sides }, (_, k) => {
      const a = (k * 2 * Math.PI) / sides;
      return [x + r * Math.cos(a), y + r * Math.sin(a), z];
    });
    if (prev)
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        faces.push([prev[i], prev[j], ring[i]], [ring[i], prev[j], ring[j]]);
      }
    else for (let j = 1; j < sides - 1; j++) faces.push([ring[0], ring[j + 1], ring[j]]);
    prev = ring;
  }
  if (prev) for (let j = 1; j < sides - 1; j++) faces.push([prev[0], prev[j], prev[j + 1]]);
}
const paths = new Map(),
  levPaths = [[], [], [], [], []];
const S = 0.1,
  Zs = 0.24; // time is stretched so the braids stand upright
arms[0].frames.forEach((fr, i) => {
  if (i % 3) return;
  const z = (fr.tick - FROM) * Zs;
  for (const [id, x, y, , , hunter] of fr.cells) {
    if (hunter) continue;
    if (!paths.has(id)) paths.set(id, []);
    paths.get(id).push([(x - W / 2) * S, (y - H / 2) * S, z]);
  }
  fr.lev.forEach(([x, y], j) => levPaths[j].push([(x - W / 2) * S, (y - H / 2) * S, z]));
});
for (const p of paths.values()) if (p.length > 1) tube(p, 0.35);
for (const p of levPaths) tube(p, 1.1, 8);
const mesh = Buffer.alloc(84 + 50 * faces.length);
mesh.write("GENESIS / 1042 / school and leviathans / Z = time");
mesh.writeUInt32LE(faces.length, 80);
faces.forEach(([a, b, c], i) => {
  const u = b.map((v, j) => v - a[j]),
    v = c.map((x, j) => x - a[j]);
  const n = [0, 1, 2].map((j) => u[(j + 1) % 3] * v[(j + 2) % 3] - u[(j + 2) % 3] * v[(j + 1) % 3]);
  const l = Math.hypot(...n) || 1;
  [...n.map((x) => x / l), ...a, ...b, ...c].forEach((x, j) => mesh.writeFloatLE(x, 84 + i * 50 + j * 4));
});
writeFileSync("plates/school.stl", mesh);
const r2 = (p) => p.map((v) => v.map((x) => +x.toFixed(2)));
writeFileSync(
  "evidence/school-tracks.json",
  JSON.stringify({ seed: SEED, from: FROM, grazers: [...paths.values()].map(r2), leviathans: levPaths.map(r2) }) + "\n",
);
console.log(JSON.stringify({ frames: arms[0].frames.length, triangles: faces.length, final: arms.map((a) => a.final) }));
