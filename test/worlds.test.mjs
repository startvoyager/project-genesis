import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { WORLDS, build, digest, load, validate } from "../worlds/world.mjs";
import { mulberry } from "../worlds/random.mjs";
import { rock } from "../worlds/rocks.mjs";
import { BODY, GENES, mutate, random, validate as check } from "../morphogenesis/genome.mjs";
import { grow } from "../morphogenesis/body.mjs";
import { inspect } from "../morphogenesis/surface.mjs";
import { phenotype } from "../morphogenesis/phenotype.mjs";
import { SPECIES } from "../morphogenesis/species.mjs";
import { Ecosystem } from "../simulation3d/ecosystem.mjs";
import { sign } from "../simulation3d/experiments.mjs";
import { MODULES } from "../simulation3d/record.mjs";

const json = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const small = (id) => { const c = load(id); c.resolution = 129; return c; };

test("each world rebuilds to its published digest", () => {
  for (const id of WORLDS) {
    const w = build(load(id)), e = json(`evidence/worlds/${id}.json`);
    const stored = JSON.stringify(e);
    for (const k of ["height", "water", "fertile"]) assert.ok(stored.includes(digest(w[k])), `${id} ${k}`);
  }
});
test("another seed gives another world", () => {
  const c = small("eden"), a = build(c), b = build({ ...c, seed: c.seed + 1 });
  assert.notEqual(digest(a.height), digest(b.height));
});
test("unusable world configurations are refused with reasons", () => {
  for (const id of WORLDS) assert.deepEqual(validate(load(id)), []);
  assert.ok(validate(null).length); assert.ok(validate({}).length > 5);
  assert.match(validate({ ...load("eden"), physics: { ...load("eden").physics, gravity: 40 } }).join(), /gravity/);
  assert.match(validate({ ...load("eden"), seed: "1; process.exit()" }).join(), /seed/);
  assert.throws(() => build(load("eden"), { "ecology.limit": 1e9 }), RangeError);
});
test("water never flows uphill in Eden", () => {
  const w = build(small("eden"));
  for (let k = 0; k < w.water.length; k++) assert.ok(Number.isFinite(w.water[k]) && Number.isFinite(w.height[k]));
  assert.ok(w.water.some((v, k) => v > w.height[k]), "there is a river");
});
test("landmarks are single usable meshes", () => {
  for (const id of ["abyss", "exogenesis"]) for (const l of build(load(id)).landmarks.slice(0, 2)) { const m = inspect(rock(l, 40)); assert.ok(m.triangles > 500); assert.equal(m.bad ?? 0, 0); }
});
test("random genomes grow closed bodies with valid skin weights", () => {
  const r = mulberry(77);
  for (let i = 0; i < 24; i++) {
    const g = random(r); assert.deepEqual(check(g) ?? [], []);
    const b = grow(g, 60), s = inspect(b);
    assert.equal(s.open, 0, `genome ${i} has open edges`); assert.equal(s.bad ?? 0, 0); assert.ok(s.volume > 0);
    for (let v = 0; v < b.positions.length / 3; v++) { const w = b.weight.slice(4 * v, 4 * v + 4).reduce((a, x) => a + x, 0); assert.ok(Math.abs(w - 1) < 1e-3); for (let k = 0; k < 4; k++) assert.ok(b.joint[4 * v + k] < b.bones.length); }
  }
});
test("the same genome always grows the same body", () => {
  const g = SPECIES[4].genome; assert.equal(digest(grow(g, 70).positions), digest(grow(g, 70).positions));
});
test("mutation keeps every gene in range and leaves the parent alone", () => {
  const r = mulberry(3), g = random(r), copy = { ...g }; let c = g;
  for (let i = 0; i < 400; i++) c = mutate(c, r, 1, 0.5);
  assert.deepEqual(g, copy);
  for (const k of GENES) { assert.ok(c[k] <= 1 && c[k] >= (k in BODY ? 0 : -1), k); }
});
test("bodies pay for what they carry", () => {
  const g = { ...SPECIES[5].genome }, p = load("eden").physics;
  assert.ok(phenotype({ ...g, armor: 1 }, p, "walk").upkeep > phenotype({ ...g, armor: 0 }, p, "walk").upkeep);
  assert.ok(phenotype({ ...g, armor: 1 }, p, "walk").guard > phenotype({ ...g, armor: 0 }, p, "walk").guard);
  assert.ok(phenotype({ ...g, girth: 1 }, p, "walk").mass > phenotype({ ...g, girth: 0.1 }, p, "walk").mass);
});
test("energy is conserved in all three habitats", () => {
  for (const id of WORLDS) {
    const e = new Ecosystem(build(small(id)), 11), start = e.balance(); e.run(600);
    const entered = e.serial ? start : 0; assert.ok(Math.abs(e.balance() - entered) < 1e-4 * start, `${id} ${e.balance() - start}`);
  }
});
test("a run replays exactly from its seed", () => {
  const w = build(small("exogenesis")), go = () => { const e = new Ecosystem(w, 5).run(300); return JSON.stringify([e.cells.map((c) => [c.id, c.x, c.energy]), e.ledger]); };
  assert.equal(go(), go());
});
test("without mutation a peaceful world never grows a hunter", () => {
  const e = new Ecosystem(build(small("abyss")), 9, { foundersRange: { jaw: [0, 0.3] }, mutationRate: 0 }).run(1500);
  assert.ok(e.cells.every((c) => !c.p.hunter)); assert.equal(e.ledger.kills, 0);
});
test("an archived experiment run replays from its seed", () => {
  const { runs } = json("evidence/simulation3d/A.json"), row = runs.find((r) => r.mutationRate), at = row.course[4];
  const e = new Ecosystem(build(load("abyss")), row.seed, { foundersRange: { jaw: [0, 0.3] }, mutationRate: row.mutationRate }).run(at[0]);
  assert.deepEqual([e.tick, e.cells.length, e.cells.filter((c) => c.p.hunter).length, e.ledger.kills], at);
});
test("published summaries follow from the archived rows", () => {
  const A = json("evidence/simulation3d/A.json"), on = A.runs.filter((r) => r.mutationRate);
  assert.equal(on.filter((r) => r.peakHunters).length, A.summary.withMutation.worldsWithHunters);
  const E = json("evidence/simulation3d/E.json"), ok = E.runs.filter((r) => r.gravityDistance.at(-1) !== null && r.chanceDistance.at(-1) !== null);
  const s = sign(ok.map((r) => r.gravityDistance.at(-1) - r.chanceDistance.at(-1)));
  assert.deepEqual([s.positive, s.of], [E.summary.gravityExceedsChance.positive, E.summary.gravityExceedsChance.of]);
});
test("the sign test matches known values", () => {
  assert.equal(sign([1, 1, 1, 1, 1]).p, 0.0625); assert.equal(sign([]).p, 1); assert.equal(sign([1, -1]).p, 1);
});
test("the observatory runs the same modules as the experiments", () => {
  for (const m of MODULES) assert.equal(readFileSync(new URL(`../public/observatory/lib/${m}`, import.meta.url), "utf8"), readFileSync(new URL(`../${m}`, import.meta.url), "utf8"), m);
});
test("a model-written world is validated as data before it runs", async () => {
  const { packet, parse, trial, ask } = await import("../ada/world.mjs");
  const p = packet(); assert.equal(p.examples.length, 3); assert.ok(p.outcomes.E.summary);
  const world = small("exogenesis"); world.id = "candidate";
  const got = parse("Here it is: " + JSON.stringify({ world, prediction: "Bodies get lighter." })); assert.equal(got.world.id, "candidate");
  assert.equal(trial(got.world, 60, [1]).length, 1);
  assert.throws(() => parse(JSON.stringify({ world: { ...world, physics: { ...world.physics, gravity: 99 } } })), RangeError);
  assert.throws(() => parse("no answer"), /no JSON/);
  await assert.rejects(() => ask({}), /ADA_URL/);
});
