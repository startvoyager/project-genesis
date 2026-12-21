// Film, brain diagram and 3D "shape of fear" for world 130, the held-out
// world whose evolved brains escaped best in the arena (27 of 64 caught,
// against 63 for its own founders). Chosen because it is vivid, not typical.
//   node atlas/minds-show.mjs && bash atlas/minds.sh
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { MindWorld, think, probe, IN, HID, OUT, LEVIATHAN } from "../public/mind.mjs";
import { W, H } from "../public/world.mjs";

const SEED = 130, TICKS = 30000;
const evolve = (n) => {
  const w = new MindWorld(SEED, { leviathans: n });
  const founders = w.cells.map((c) => c.brain);
  while (w.tick < TICKS) w.step();
  return { founders, brains: w.cells.map((c) => c.brain) };
};
const hunted = evolve(4), safe = evolve(0);

// ---------- the shape of fear: mean turn for every bearing and closeness ----------
const A = 48, R = 10;
function surface(brains) {
  const x = new Float64Array(IN), grid = [];
  for (let r = 0; r <= R; r++) {
    const row = [];
    for (let a = 0; a < A; a++) {
      const b = -Math.PI + (a * 2 * Math.PI) / A;
      let s = 0;
      for (const w of brains) {
        x.fill(0); x[0] = 1; x[10] = 0.5;
        x[LEVIATHAN] = Math.sin(b); x[LEVIATHAN + 1] = Math.cos(b); x[LEVIATHAN + 2] = r / R;
        s += think(w, x)[0];
      }
      row.push(+(s / brains.length).toFixed(4));
    }
    grid.push(row);
  }
  return grid;
}
const fear = { hunted: surface(hunted.brains), safe: surface(safe.brains), founders: surface(hunted.founders) };

// STL: a disc. Angle = where the leviathan is. Distance from the rim inward =
// how close it is (centre = touching). Height = the turn the brain orders:
// up is a turn to one side, down to the other. A flat disc ignores leviathans;
// a tilted one leans away from wherever the leviathan is.
function disc(grid, dx, faces, a = A, rr = R) {
  const sa = A / a, sr = R / rr;
  const P = (r, k) => {
    const g = grid[r * sr][((k % a) * sa) % A], b = -Math.PI + ((k % a) * 2 * Math.PI) / a;
    const rad = 30 * (1 - r / rr) + 2;
    return [dx + rad * Math.cos(b), rad * Math.sin(b), 14 * g];
  };
  for (let r = 0; r < rr; r++)
    for (let k = 0; k < a; k++) faces.push([P(r, k), P(r, k + 1), P(r + 1, k)], [P(r + 1, k), P(r, k + 1), P(r + 1, k + 1)]);
}
const faces = [];
disc(fear.hunted, -36, faces);
disc(fear.safe, 36, faces);
const mesh = Buffer.alloc(84 + 50 * faces.length);
mesh.write("GENESIS / shape of fear / left: evolved with leviathans, right: without");
mesh.writeUInt32LE(faces.length, 80);
faces.forEach(([a, b, c], i) => {
  const u = b.map((v, j) => v - a[j]), v = c.map((x, j) => x - a[j]);
  const n = [0, 1, 2].map((j) => u[(j + 1) % 3] * v[(j + 2) % 3] - u[(j + 2) % 3] * v[(j + 1) % 3]);
  const l = Math.hypot(...n) || 1;
  [...n.map((x) => x / l), ...a, ...b, ...c].forEach((x, j) => mesh.writeFloatLE(x, 84 + i * 50 + j * 4));
});
writeFileSync("plates/fear.stl", mesh);
// ---------- one brain ----------
const scores = hunted.brains.map((b) => probe(b, LEVIATHAN).score);
const sorted = [...scores].sort((a, b) => a - b);
const pick = hunted.brains[scores.indexOf(sorted[Math.floor(sorted.length / 2)])];
writeFileSync("evidence/minds-show.json", JSON.stringify({ seed: SEED, ticks: TICKS, bearings: A, closeness: R, fear, brain: Array.from(pick, (v) => +v.toFixed(4)), brainScore: sorted[Math.floor(sorted.length / 2)] }) + "\n");

// ---------- film: the same arena, founders' brains against evolved brains ----------
const out = "/tmp/minds";
mkdirSync(out, { recursive: true });
const arms = [["Random brains", hunted.founders], ["After 30,000 ticks among leviathans", hunted.brains]].map(([name, brains]) => {
  const w = new MindWorld(SEED + 5000, { leviathans: 4, arena: true });
  w.cells.forEach((c, i) => (c.brain = brains[i % brains.length]));
  return { name, w, trails: new Map(), flash: [], alive: new Set(w.cells.map((c) => c.id)) };
});
const cv = createCanvas(1600, 900), g = cv.getContext("2d");
const PW = 740, s = PW / W, PH = H * s;
let frame = 0;
for (let t = 0; t <= 1500; t++) {
  if (t) arms.forEach((a) => a.w.step());
  arms.forEach((a) => {
    const now = new Set();
    for (const c of a.w.cells) {
      now.add(c.id);
      const tr = a.trails.get(c.id) ?? a.trails.set(c.id, []).get(c.id);
      tr.push([c.x, c.y]);
      if (tr.length > 45) tr.shift();
    }
    for (const id of a.alive) if (!now.has(id)) { const tr = a.trails.get(id); a.flash.push({ x: tr.at(-1)[0], y: tr.at(-1)[1], age: 0 }); a.trails.delete(id); }
    a.alive = now;
  });
  if (t % 4) continue;
  g.fillStyle = "#08090a"; g.fillRect(0, 0, 1600, 900);
  g.fillStyle = "#efe6d8"; g.font = "600 17px Inter"; g.fillText("PROJECT GENESIS", 40, 52);
  g.fillStyle = "#8a877f"; g.font = "17px Inter"; g.textAlign = "right"; g.fillText("Arena  ·  world 130  ·  no food, no birth, four leviathans", 1560, 52); g.textAlign = "left";
  g.fillStyle = "#fff"; g.font = "600 48px 'Inter Display'"; g.fillText("Nobody told them to run.", 40, 128);
  arms.forEach((a, k) => {
    const ox = 40 + k * (PW + 40), oy = 170;
    g.save(); g.beginPath(); g.roundRect(ox, oy, PW, PH, 14); g.clip();
    const bg = g.createRadialGradient(ox + PW / 2, oy + PH / 2, 40, ox + PW / 2, oy + PH / 2, PW * 0.75);
    bg.addColorStop(0, "#111c1c"); bg.addColorStop(1, "#0a0d0e"); g.fillStyle = bg; g.fillRect(ox, oy, PW, PH);
    for (const c of a.w.cells) {
      const tr = a.trails.get(c.id); g.strokeStyle = "rgba(155,238,221,.3)"; g.lineWidth = 1.5; g.beginPath();
      tr.forEach(([x, y], i) => (i ? g.lineTo(ox + x * s, oy + y * s) : g.moveTo(ox + x * s, oy + y * s))); g.stroke();
    }
    a.flash = a.flash.filter((p) => p.age < 20);
    for (const p of a.flash) { g.strokeStyle = `rgba(255,88,39,${1 - p.age / 20})`; g.lineWidth = 2.5; g.beginPath(); g.arc(ox + p.x * s, oy + p.y * s, 5 + p.age * 1.6, 0, 7); g.stroke(); p.age++; }
    for (const c of a.w.cells) { g.save(); g.translate(ox + c.x * s, oy + c.y * s); g.rotate(c.angle); g.shadowColor = "#9beedd"; g.shadowBlur = 12; g.fillStyle = "#aef2e3"; g.beginPath(); g.ellipse(0, 0, 7.5, 4.2, 0, 0, 7); g.fill(); g.restore(); }
    for (const L of a.w.leviathans) {
      g.save(); g.translate(ox + L.x * s, oy + L.y * s); g.rotate(L.angle); g.globalAlpha = L.rest ? 0.5 : 1; g.strokeStyle = "#ff5827"; g.shadowColor = "#ff5827"; g.shadowBlur = 20; g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, 0, 11, 0, 7); for (let q = 0; q < 12; q++) { const b = (q * Math.PI) / 6; g.moveTo(11 * Math.cos(b), 11 * Math.sin(b)); g.lineTo(17 * Math.cos(b), 17 * Math.sin(b)); } g.stroke();
      g.fillStyle = "#ffb38a"; g.beginPath(); g.arc(7, 0, 3, 0, 7); g.fill(); g.restore();
    }
    g.restore();
    g.fillStyle = k ? "#9beedd" : "#efe6d8"; g.font = "600 26px 'Inter Display'"; g.fillText(a.name, ox, oy + PH + 48);
    g.fillStyle = "#ff5827"; g.font = "600 56px 'Inter Display'"; g.fillText(String(a.w.bites), ox, oy + PH + 118);
    const wd = g.measureText(String(a.w.bites)).width; g.fillStyle = "#8a877f"; g.font = "20px Inter"; g.fillText("of 64 caught", ox + wd + 14, oy + PH + 116);
  });
  g.fillStyle = "#8a877f"; g.font = "17px Inter"; g.textAlign = "right"; g.fillText("Tick " + t.toLocaleString("en"), 1560, 868); g.textAlign = "left";
  writeFileSync(`${out}/${String(frame++).padStart(4, "0")}.jpg`, cv.toBuffer("image/jpeg", 90));
}
console.log(JSON.stringify({ frames: frame, caught: arms.map((a) => a.w.bites), triangles: faces.length }));
