// Five spatial experiments. Rules and constants were settled on development
// seeds 1-6; everything below uses seeds from 100 up and ran once.
//   node simulation3d/experiments.mjs        all five, about half an hour
//   node simulation3d/experiments.mjs A C    only those
// Writes evidence/simulation3d/<letter>.json
import { mkdirSync, writeFileSync } from "node:fs";
import { build, load } from "../worlds/world.mjs";
import { mulberry } from "../worlds/random.mjs";
import { BODY, GENES, random } from "../morphogenesis/genome.mjs";
import { Ecosystem, means, order } from "./ecosystem.mjs";

const OUT = new URL("../evidence/simulation3d/", import.meta.url);
const seeds = (n) => Array.from({ length: n }, (_, i) => 100 + i);
const mean = (a) => { const b = a.filter((v) => v !== null && Number.isFinite(v)); return b.length ? b.reduce((s, v) => s + v, 0) / b.length : null; };
const r3 = (v) => (typeof v === "number" ? +v.toFixed(4) : v);
const tidy = (o) => JSON.parse(JSON.stringify(o, (_, v) => r3(v)));
// Two-sided exact sign test on paired differences; ties are dropped.
export function sign(diffs) {
  const d = diffs.filter((v) => v !== null && v !== 0), n = d.length, up = d.filter((v) => v > 0).length, k = Math.max(up, n - up);
  let p = 0, c = 1;
  for (let i = 0; i <= n; i++) { if (i >= k) p += c; c = (c * (n - i)) / (i + 1); }
  return { positive: up, of: n, p: n ? Math.min(1, (2 * p) / 2 ** n) : 1 };
}
const PEACEFUL = { jaw: [0, 0.3] };   // below the 0.5 at which a jaw can take prey
const survey = (e) => ({ tick: e.tick, alive: e.cells.length, hunters: e.cells.filter((c) => c.p.hunter).length, kills: e.ledger.kills, ...order(e.cells) });

// A. Can hunting appear in a population that starts with none?
function A() {
  const world = build(load("abyss")), runs = [];
  for (const seed of seeds(16)) for (const mutationRate of [0.12, 0]) {
    const course = [], e = new Ecosystem(world, seed, { foundersRange: PEACEFUL, mutationRate });
    let born = 0;
    e.run(8000, 200, (x) => { course.push(survey(x)); born = Math.max(born, course.at(-1).hunters); });
    runs.push({ seed, mutationRate, alive: e.cells.length, hunters: course.at(-1).hunters, peakHunters: born, kills: e.ledger.kills, firstKill: e.ledger.firstKill?.tick ?? null, generation: Math.max(0, ...e.cells.map((c) => c.generation)),
      energy: { harvested: e.ledger.harvested, transferred: e.ledger.transferred, metabolised: e.ledger.metabolised }, births: e.ledger.births, course: course.map((c) => [c.tick, c.alive, c.hunters, c.kills]) });
  }
  const on = runs.filter((r) => r.mutationRate), off = runs.filter((r) => !r.mutationRate);
  return { question: "Can hunting appear in a population that starts with none?", world: "abyss", ticks: 8000, columns: ["tick", "alive", "hunters", "kills"], runs,
    summary: { seeds: 16, withMutation: { worldsWithHunters: on.filter((r) => r.peakHunters).length, worldsWithKills: on.filter((r) => r.kills).length, huntersAtEnd: on.filter((r) => r.hunters).length, extinct: on.filter((r) => !r.alive).length, medianFirstKill: on.map((r) => r.firstKill).filter(Boolean).sort((a, b) => a - b)[Math.floor(on.filter((r) => r.firstKill).length / 2)] ?? null, shareOfEnergyFromPrey: mean(on.map((r) => r.energy.transferred / (r.energy.harvested + r.energy.transferred))) },
      withoutMutation: { worldsWithHunters: off.filter((r) => r.peakHunters).length, worldsWithKills: off.filter((r) => r.kills).length, extinct: off.filter((r) => !r.alive).length } } };
}

// B. Do cells evolve to move together when something hunts them?
// The steering terms exist from the start with weights near zero. Compared:
// weights set by hand, evolved with wardens, evolved without.
const HAND = { wFood: 1, wFlee: 1, wAlign: 1, wCohere: 0.8, wSpace: 0.5 };
function trial(world, seed, genomes, steering = null) {
  const e = new Ecosystem(world, seed, { founders: genomes, wardens: 5, mutationRate: 0, steering, lifespan: 1e9 });
  e.c = { ...e.c, ecology: { ...e.c.ecology, limit: 0 } };   // no births during a trial
  const o = [];
  e.run(1200, 50, (x) => o.push(order(x.cells)));
  return { caught: e.wardens.reduce((s, w) => s + w.caught, 0), alignment: mean(o.map((v) => v.alignment)), nearest: mean(o.map((v) => v.nearest)) };
}
function B() {
  const world = build(load("abyss")), runs = [];
  for (const seed of seeds(16)) {
    const row = { seed }, r = mulberry(seed + 9000);
    const first = Array.from({ length: 100 }, () => random(r, PEACEFUL));
    row.founders = trial(world, seed + 5000, first); row.hand = trial(world, seed + 5000, first, HAND);
    for (const [arm, wardens] of [["hunted", 5], ["safe", 0]]) {
      const e = new Ecosystem(world, seed, { foundersRange: PEACEFUL, wardens }).run(8000);
      const g = Array.from({ length: 100 }, (_, i) => e.cells[i % (e.cells.length || 1)]?.genome);
      row[arm] = e.cells.length ? { alive: e.cells.length, weights: means(e.cells, Object.keys(HAND)), trial: trial(world, seed + 5000, g) } : null;
    }
    runs.push(row);
  }
  const ok = runs.filter((r) => r.hunted && r.safe), W = Object.keys(HAND);
  return { question: "Do cells evolve to move together when something hunts them?", world: "abyss", ticks: 8000, handWeights: HAND, runs,
    summary: { seeds: 16, resolved: ok.length, weights: Object.fromEntries(W.map((w) => [w, { hunted: mean(ok.map((r) => r.hunted.weights[w])), safe: mean(ok.map((r) => r.safe.weights[w])), huntedAboveZero: sign(ok.map((r) => r.hunted.weights[w])), huntedVsSafe: sign(ok.map((r) => r.hunted.weights[w] - r.safe.weights[w])) }])),
      trial: Object.fromEntries([["founders", (r) => r.founders], ["hand", (r) => r.hand], ["safe", (r) => r.safe.trial], ["hunted", (r) => r.hunted.trial]].map(([k, f]) => [k, { caughtOf100: mean(ok.map((r) => f(r).caught)), alignment: mean(ok.map((r) => f(r).alignment)), nearest: mean(ok.map((r) => f(r).nearest)) }])),
      huntedCaughtLessThanSafe: sign(ok.map((r) => r.safe.trial.caught - r.hunted.trial.caught)) } };
}

// C. One line of descent, from founder to its deepest living descendant.
function C() {
  const lines = [];
  for (const id of ["abyss", "eden", "exogenesis"]) for (const seed of seeds(4)) {
    const e = new Ecosystem(build(load(id)), seed, { journal: true }).run(16000);
    if (!e.cells.length) { lines.push({ world: id, seed, extinct: true }); continue; }
    const by = new Map(e.births.map((b) => [b.id, b])), tip = e.cells.reduce((a, b) => (b.generation > a.generation ? b : a)), line = [];
    for (let b = by.get(tip.id); b; b = by.get(b.parent)) line.unshift(b);
    const d = (a, b) => Math.sqrt(Object.keys(BODY).reduce((s, g) => s + (a[g] - b[g]) ** 2, 0));
    lines.push({ world: id, seed, generations: tip.generation, bodyDistance: d(line[0].genome, line.at(-1).genome), line });
  }
  return { question: "How far does one body travel along a recorded lineage?", ticks: 16000, lines,
    summary: { lines: lines.length, extinct: lines.filter((l) => l.extinct).length, generations: mean(lines.map((l) => l.generations ?? null)), bodyDistance: mean(lines.map((l) => l.bodyDistance ?? null)) } };
}

// D. The same founders in three worlds, then every population tried everywhere.
function D() {
  const ids = ["abyss", "eden", "exogenesis"], worlds = ids.map((id) => build(load(id))), runs = [];
  for (const seed of seeds(12)) {
    const r = mulberry(seed + 7000), founders = Array.from({ length: 120 }, () => random(r, PEACEFUL)), row = { seed, evolved: {}, transplant: {} }, pools = {};
    ids.forEach((id, i) => {
      const e = new Ecosystem(worlds[i], seed, { founders }).run(8000);
      pools[id] = e.cells.map((c) => c.genome);
      row.evolved[id] = e.cells.length ? { alive: e.cells.length, genes: means(e.cells, GENES), traits: Object.fromEntries(["mass", "speed", "lift", "upkeep", "sense"].map((k) => [k, mean(e.cells.map((c) => c.p[k]))])) } : null;
    });
    for (const from of ids) for (let i = 0; i < 3; i++) {
      if (!pools[from].length) continue;
      const g = Array.from({ length: 80 }, (_, k) => pools[from][Math.floor((k * pools[from].length) / 80)]);
      const e = new Ecosystem(worlds[i], seed + 5000, { founders: g }).run(1500);
      row.transplant[`${from}>${ids[i]}`] = e.ledger.births;
    }
    runs.push(row);
  }
  const ok = runs.filter((r) => ids.every((id) => r.evolved[id]));
  const pairs = [["abyss", "eden"], ["abyss", "exogenesis"], ["eden", "exogenesis"]];
  return { question: "Do different worlds build different bodies from the same founders?", ticks: 8000, runs,
    summary: { seeds: 12, resolved: ok.length, genes: Object.fromEntries(Object.keys(BODY).map((g) => [g, { ...Object.fromEntries(ids.map((id) => [id, mean(ok.map((r) => r.evolved[id].genes[g]))])), tests: Object.fromEntries(pairs.map(([a, b]) => [`${a}-${b}`, sign(ok.map((r) => r.evolved[a].genes[g] - r.evolved[b].genes[g]))])) }])),
      traits: Object.fromEntries(["mass", "speed", "lift", "upkeep", "sense"].map((k) => [k, Object.fromEntries(ids.map((id) => [id, mean(ok.map((r) => r.evolved[id].traits[k]))]))])),
      transplantBirths: Object.fromEntries(ids.map((a) => [a, Object.fromEntries(ids.map((b) => [b, mean(ok.map((r) => r.transplant[`${a}>${b}`]))]))])),
      homeAdvantage: Object.fromEntries(ids.map((b) => [b, sign(ok.map((r) => r.transplant[`${b}>${b}`] - mean(ids.filter((a) => a !== b).map((a) => r.transplant[`${a}>${b}`]))))])) } };
}

// E. Twin Edens. One twin gets stronger gravity. A second twin differs only by
// one missing plant, which measures how far chance alone drives them apart.
function E() {
  const base = build(load("eden")), heavy = build(load("eden"), { "physics.gravity": 1.6 }), runs = [], D = Object.keys(BODY);
  for (const seed of seeds(16)) {
    const go = (world, nudge) => { const e = new Ecosystem(world, seed); if (nudge) e.food.pop(); const c = []; e.run(8000, 200, (x) => c.push({ tick: x.tick, alive: x.cells.length, g: means(x.cells, D), mass: mean(x.cells.map((q) => q.p.mass)) })); return c; };
    const a = go(base), b = go(heavy), z = go(base, true);
    const dist = (p, q) => p.map((v, i) => (v.alive && q[i].alive ? Math.sqrt(D.reduce((s, g) => s + (v.g[g] - q[i].g[g]) ** 2, 0)) : null));
    runs.push({ seed, alive: { base: a.map((v) => v.alive), heavy: b.map((v) => v.alive), chance: z.map((v) => v.alive) }, gravityDistance: dist(a, b), chanceDistance: dist(a, z), endMass: { base: a.at(-1).mass, heavy: b.at(-1).mass, chance: z.at(-1).mass } });
  }
  const last = (r, k) => r[k].at(-1), ok = runs.filter((r) => last(r, "gravityDistance") !== null && last(r, "chanceDistance") !== null);
  return { question: "One world, one changed law: how fast do the histories part?", world: "eden", change: { "physics.gravity": [1, 1.6] }, ticks: 8000, every: 200, runs,
    summary: { seeds: 16, resolved: ok.length, extinct: { base: runs.filter((r) => !r.alive.base.at(-1)).length, heavy: runs.filter((r) => !r.alive.heavy.at(-1)).length, chance: runs.filter((r) => !r.alive.chance.at(-1)).length },
      finalDistance: { gravity: mean(ok.map((r) => last(r, "gravityDistance"))), chance: mean(ok.map((r) => last(r, "chanceDistance"))) }, gravityExceedsChance: sign(ok.map((r) => last(r, "gravityDistance") - last(r, "chanceDistance"))),
      endMass: { base: mean(ok.map((r) => r.endMass.base)), heavy: mean(ok.map((r) => r.endMass.heavy)) }, lighterUnderGravity: sign(ok.map((r) => r.endMass.base - r.endMass.heavy)) } };
}

export const EXPERIMENTS = { A, B, C, D, E };
if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(EXPERIMENTS)) {
    const t = Date.now(), result = tidy({ experiment: k, seeds: "100 up", ...EXPERIMENTS[k]() });
    writeFileSync(new URL(`${k}.json`, OUT), JSON.stringify(result) + "\n");
    console.log(k, Math.round((Date.now() - t) / 1000) + "s", JSON.stringify(result.summary));
  }
}
