import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SwarmWorld, run, PACK, HUNT } from "../atlas/swarm.mjs";
import { restore } from "../atlas/eternal.mjs";

const read = (p) => JSON.parse(readFileSync(new URL("../" + p, import.meta.url)));

test("archived swarm runs replay exactly", () => {
  const { runs } = read("evidence/swarm.json");
  for (const n of [PACK, 0]) {
    const w = run(734, n);
    const archived = runs.find((r) => r.seed === 734 && r.leviathans === n && r.panel === "first");
    const { panel, ...rest } = archived;
    assert.deepEqual(w.report(), rest);
  }
});

test("control pool has no leviathans and no bites", () => {
  const w = new SwarmWorld(1042, { leviathans: 0 });
  for (let i = 0; i < 3000; i++) w.step();
  assert.equal(w.leviathans.length, 0);
  assert.equal(w.bites, 0);
});

test("flock is inherited, bounded and mutates only at birth", () => {
  const w = new SwarmWorld(900, { mutation: 0 });
  const p = w.cells[0];
  w.spawn(p);
  assert.equal(w.cells.at(-1).dna.flock, p.dna.flock);
  const m = new SwarmWorld(917, { mutation: 100 });
  for (let i = 0; i < 2000; i++) {
    m.step();
    for (const c of m.cells) assert.ok(c.dna.flock >= 0 && c.dna.flock <= 1);
  }
});

test("a lone or non-schooling cell gets no shelter", () => {
  const w = new SwarmWorld(5);
  const c = w.cells[0];
  w.cells = [c];
  assert.equal(w.shelter(c), 0);
  w.cells = w.cells.concat(Array.from({ length: 4 }, () => ({ ...c, id: -1, dna: { ...c.dna, diet: 0 } })));
  c.dna.flock = 0;
  assert.equal(w.shelter(c), 0);
  c.dna.flock = 1;
  assert.ok(Math.abs(w.shelter(c) - 0.8) < 1e-12);
});

test("eternal snapshots resume without drift", () => {
  const a = new SwarmWorld(3);
  for (let i = 0; i < 1500; i++) a.step();
  const b = restore(JSON.parse(JSON.stringify(a)));
  for (let i = 0; i < 1500; i++) {
    a.step();
    b.step();
  }
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
});

test("tree of life agrees with the origin study", () => {
  const { cells, fates } = read("evidence/lifespans.json");
  const origin = read("evidence/origin.json").find((r) => r.seed === 735 && r.mutation === 16);
  assert.equal(cells.length, 64 + origin.births);
  assert.equal(fates.alive, origin.alive);
  assert.equal(fates.eaten, origin.kills);
  for (const c of cells) if (c.cause === "eaten") assert.ok(cells.find((k) => k.id === c.by).dna.diet > HUNT);
});
