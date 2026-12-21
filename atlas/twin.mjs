// plates/twin.png: the same founders under hand-written laws and under the
// best laws found by the creation loop, at tick 6,000 of held-out seed 2000.
import { createCanvas } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { Universe, defaults } from "../ada/universe.mjs";
import { vitals } from "../ada/vitals.mjs";
import { W, H } from "../public/world.mjs";

const C = JSON.parse(readFileSync("evidence/creation.json"));
const arms = [
  ["Laws written by hand", defaults()],
  ["Laws found by the loop", C.history[C.best].laws],
];
const cv = createCanvas(2400, 1280),
  g = cv.getContext("2d");
g.fillStyle = "#08090a";
g.fillRect(0, 0, 2400, 1280);
g.fillStyle = "#efe6d8";
g.font = "600 26px Inter";
g.fillText("PROJECT GENESIS", 90, 100);
g.fillStyle = "#8a877f";
g.font = "26px Inter";
g.textAlign = "right";
g.fillText("Seed 2000  ·  tick 6,000", 2310, 100);
g.textAlign = "left";
g.fillStyle = "#fff";
g.font = "600 76px 'Inter Display'";
g.fillText("Same founders. Different physics.", 90, 210);
const PW = 1080, s = PW / W, PH = H * s;
arms.forEach(([name, laws], k) => {
  const u = new Universe(2000, laws);
  const trails = new Map();
  while (u.tick < 6000) {
    u.step();
    if (u.tick > 5900) for (const c of u.cells) (trails.get(c.id) ?? trails.set(c.id, []).get(c.id)).push([c.x, c.y]);
  }
  const ox = 90 + k * (PW + 60), oy = 290;
  g.save();
  g.beginPath();
  g.roundRect(ox, oy, PW, PH, 18);
  g.clip();
  const bg = g.createRadialGradient(ox + PW / 2, oy + PH / 2, 60, ox + PW / 2, oy + PH / 2, PW * 0.75);
  bg.addColorStop(0, "#111c1c");
  bg.addColorStop(1, "#0a0d0e");
  g.fillStyle = bg;
  g.fillRect(ox, oy, PW, PH);
  g.fillStyle = "rgba(239,230,216,.3)";
  for (const f of u.food) g.fillRect(ox + f.x * s - 1.5, oy + f.y * s - 1.5, 3, 3);
  for (const c of u.cells) {
    const hunter = u.hunts(c), t = trails.get(c.id) ?? [];
    g.strokeStyle = hunter ? "rgba(255,88,39,.35)" : "rgba(155,238,221,.28)";
    g.lineWidth = 2;
    g.beginPath();
    t.forEach(([x, y], i) => (i ? g.lineTo(ox + x * s, oy + y * s) : g.moveTo(ox + x * s, oy + y * s)));
    g.stroke();
  }
  for (const c of u.cells) {
    const hunter = u.hunts(c), r = 3.5 + 5.5 * c.dna.size;
    g.save();
    g.translate(ox + c.x * s, oy + c.y * s);
    g.rotate(c.angle);
    g.shadowColor = hunter ? "#ff5827" : "#9beedd";
    g.shadowBlur = 16;
    g.fillStyle = hunter ? "#ff6a3d" : "#aef2e3";
    g.beginPath();
    g.ellipse(0, 0, r * 1.7, r, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  for (const L of u.leviathans) {
    g.strokeStyle = "#ff5827";
    g.lineWidth = 3;
    g.shadowColor = "#ff5827";
    g.shadowBlur = 24;
    g.beginPath();
    g.arc(ox + L.x * s, oy + L.y * s, 15, 0, Math.PI * 2);
    g.stroke();
    g.shadowBlur = 0;
  }
  g.restore();
  const v = vitals(u.history);
  const hunters = u.cells.filter((c) => u.hunts(c)).length;
  const fam = new Set(u.cells.map((c) => c.family)).size;
  g.fillStyle = k ? "#ff5827" : "#efe6d8";
  g.font = "600 38px 'Inter Display'";
  g.fillText(name, ox, oy + PH + 70);
  g.fillStyle = "#8a877f";
  g.font = "24px Inter";
  g.fillText(`${u.cells.length} cells  ·  ${hunters} hunters  ·  ${fam} founder ${fam === 1 ? "family" : "families"}  ·  life index ${v.index.toFixed(0)}`, ox, oy + PH + 112);
});
g.fillStyle = "#8a877f";
g.font = "22px Inter";
g.fillText("Mint cells graze. Orange cells hunt. Rings are leviathans. Tails show the last 100 ticks.", 90, 1220);
writeFileSync("plates/twin.png", cv.toBuffer("image/png"));
