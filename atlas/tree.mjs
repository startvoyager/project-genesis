// Tree of life for world 735, the run in which hunting first appeared.
// Replays the mutation-enabled origin run, checks every birth against
// evidence/births.ndjson, and records when and how each cell died.
// Writes evidence/lifespans.json, public/tree-735.json and plates/tree-735.stl.
import { PairWorld } from "./engine.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const END = 10000;
const journal = readFileSync("evidence/births.ndjson", "utf8")
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l));

class Replay extends PairWorld {
  constructor() {
    super(735);
    this.mutation = 16;
    this.fate = new Map();
    this.born = new Map();
    for (const c of this.cells) {
      c.dna.diet *= 0.72;
      this.born.set(c.id, { ...c, dna: { ...c.dna }, tick: 0 });
    }
  }
  spawn(parent) {
    super.spawn(parent);
    if (!parent) return;
    const c = this.cells.at(-1);
    this.born.set(c.id, { ...c, dna: { ...c.dna }, tick: this.tick });
  }
  move(c) {
    const before = this.kills;
    super.move(c);
    if (this.kills > before) {
      const prey = this.cells.find((p) => p.energy === 0 && !this.fate.has(p.id) && p !== c);
      this.fate.set(prey.id, { tick: this.tick, cause: "eaten", by: c.id });
    }
  }
  step() {
    const alive = new Map(this.cells.map((c) => [c.id, c]));
    super.step();
    const still = new Set(this.cells.map((c) => c.id));
    for (const [id, c] of alive) {
      if (still.has(id) || this.fate.has(id)) continue;
      this.fate.set(id, { tick: this.tick, cause: c.age >= 1800 ? "age" : "starved" });
    }
  }
}

const w = new Replay();
while (w.tick < END) w.step();

// The replay must reproduce the archived journal exactly.
assert.equal(w.born.size, journal.length);
for (const row of journal) {
  const b = w.born.get(row.id);
  assert.equal(b.tick, row.tick);
  assert.equal(b.parent, row.parent);
  assert.deepEqual(b.dna, row.dna);
}

const nodes = [...w.born.values()].map((b) => ({
  id: b.id,
  parent: b.parent,
  family: b.family,
  generation: b.generation,
  born: b.tick,
  died: w.fate.get(b.id)?.tick ?? null,
  cause: w.fate.get(b.id)?.cause ?? "alive",
  by: w.fate.get(b.id)?.by ?? null,
  dna: Object.fromEntries(Object.entries(b.dna).map(([k, v]) => [k, +v.toFixed(4)])),
}));
const kids = new Map(nodes.map((n) => [n.id, []]));
for (const n of nodes) if (n.parent) kids.get(n.parent).push(n);

// Angular layout: every lineage receives a wedge proportional to its size.
// Founders without descendants share the circle like everyone else.
const size = new Map();
const count = (n) => {
  const s = 1 + kids.get(n.id).reduce((a, k) => a + count(k), 0);
  size.set(n.id, s);
  return s;
};
const founders = nodes.filter((n) => !n.parent);
const total = founders.reduce((a, f) => a + count(f), 0);
const place = (n, from, to) => {
  n.angle = +(((from + to) / 2) * 2 * Math.PI).toFixed(5);
  let at = from + (to - from) / size.get(n.id); // the cell keeps its own slot
  for (const k of kids.get(n.id)) {
    const span = ((to - from) * size.get(k.id)) / size.get(n.id);
    place(k, at, at + span);
    at += span;
  }
};
let at = 0;
for (const f of founders) {
  place(f, at, at + size.get(f.id) / total);
  at += size.get(f.id) / total;
}

const CODE = { starved: "s", age: "o", eaten: "e", alive: "l" };
const fates = nodes.reduce((m, n) => ((m[n.cause] = (m[n.cause] ?? 0) + 1), m), {});
writeFileSync(
  "evidence/lifespans.json",
  JSON.stringify({ world: 735, end: END, fates, cells: nodes }, null, 1) + "\n",
);
writeFileSync(
  "public/tree-735.json",
  JSON.stringify(
    nodes.map((n) => [n.id, n.parent ?? 0, n.family, n.generation, n.born, n.died ?? END, n.angle, n.dna.diet, n.dna.speed, n.dna.size, n.dna.sense, CODE[n.cause]]),
  ) + "\n",
);

// STL: time is the vertical axis (Z), generation is the radius. Each life
// is a hexagonal prism from birth to death; each birth is a radial bridge
// from the parent's prism to the child's.
const faces = [];
const R = (g) => 14 + 7 * g;
const Z = (t) => t * 0.012;
const pos = (n, t) => [R(n.generation) * Math.cos(n.angle), R(n.generation) * Math.sin(n.angle), Z(t)];
function prism(a, b, r) {
  const d = b.map((v, i) => v - a[i]);
  const len = Math.hypot(...d);
  if (len < 1e-6) return;
  const u = d.map((v) => v / len);
  const ref = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let p = [u[1] * ref[2] - u[2] * ref[1], u[2] * ref[0] - u[0] * ref[2], u[0] * ref[1] - u[1] * ref[0]];
  const pl = Math.hypot(...p);
  p = p.map((v) => v / pl);
  const q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]];
  const ring = (c) =>
    Array.from({ length: 6 }, (_, k) => {
      const t = (k * Math.PI) / 3;
      return c.map((v, i) => v + r * (Math.cos(t) * p[i] + Math.sin(t) * q[i]));
    });
  const A = ring(a),
    B = ring(b);
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    faces.push([A[i], A[j], B[i]], [B[i], A[j], B[j]]);
  }
  for (let j = 1; j < 5; j++) faces.push([A[0], A[j + 1], A[j]], [B[0], B[j], B[j + 1]]);
}
const byId = new Map(nodes.map((n) => [n.id, n]));
for (const n of nodes) {
  const thick = n.dna.diet > 0.72 ? 0.9 : 0.5;
  prism(pos(n, n.born), pos(n, n.died ?? END), thick);
  if (n.parent) prism(pos(byId.get(n.parent), n.born), pos(n, n.born), 0.3);
}
const mesh = Buffer.alloc(84 + 50 * faces.length);
mesh.write("GENESIS / 735 / tree of life / Z = time");
mesh.writeUInt32LE(faces.length, 80);
faces.forEach(([a, b, c], i) => {
  const u = b.map((v, j) => v - a[j]),
    v = c.map((x, j) => x - a[j]);
  const nrm = [0, 1, 2].map((j) => u[(j + 1) % 3] * v[(j + 2) % 3] - u[(j + 2) % 3] * v[(j + 1) % 3]);
  const l = Math.hypot(...nrm) || 1;
  [...nrm.map((x) => x / l), ...a, ...b, ...c].forEach((x, j) => mesh.writeFloatLE(x, 84 + i * 50 + j * 4));
});
writeFileSync("plates/tree-735.stl", mesh);
console.log(JSON.stringify({ cells: nodes.length, fates, triangles: faces.length }));
