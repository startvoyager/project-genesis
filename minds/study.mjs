// Does fear evolve only where there is something to fear?
// 32 held-out worlds, each run twice from the same founders: with four
// leviathans and with none. Settings were fixed after a three-seed smoke test
// (seeds 1-3) and were not tuned. Writes evidence/minds.json.
//
// Two measurements:
//   probe  show each brain a lone leviathan (or food, or neighbour) at 36
//          bearings and read the turn it orders. Negative = turns away.
//   arena  drop 64 evolved brains into a fresh pool with four leviathans and
//          no food, hunger or birth. Count how many are caught in 1,500 ticks.
import { writeFileSync } from "node:fs";
import { MindWorld, probe, FOOD, LEVIATHAN, NEIGHBOUR } from "../public/mind.mjs";

export const TICKS = 30000, SEEDS = Array.from({ length: 32 }, (_, i) => 100 + i);
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
const r3 = (x) => (x === null ? null : +x.toFixed(3));

export function census(w) {
  const of = (ch) => r3(mean(w.cells.map((c) => probe(c.brain, ch).score)));
  return { tick: w.tick, alive: w.cells.length, food: of(FOOD), leviathan: of(LEVIATHAN), neighbour: of(NEIGHBOUR), generation: Math.max(0, ...w.cells.map((c) => c.generation)) };
}
export function curve(cells, ch) {
  const curves = cells.map((c) => probe(c.brain, ch).curve);
  return curves[0].map((_, k) => r3(mean(curves.map((c) => c[k]))));
}
export function arena(brains, seed) {
  const w = new MindWorld(seed, { leviathans: 4, arena: true });
  w.cells.forEach((c, i) => (c.brain = brains[i % brains.length]));
  while (w.tick < 1500) w.step();
  return w.bites;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runs = [];
  for (const seed of SEEDS) {
    const row = { seed };
    for (const n of [4, 0]) {
      const w = new MindWorld(seed, { leviathans: n });
      const founders = w.cells.map((c) => c.brain);
      const course = [census(w)];
      while (w.tick < TICKS && w.cells.length) {
        w.step();
        if (w.tick % 2000 === 0) course.push(census(w));
      }
      const brains = w.cells.map((c) => c.brain);
      row[n ? "leviathans" : "control"] = {
        course,
        bites: w.bites,
        curve: brains.length ? curve(w.cells, LEVIATHAN) : null,
        caught: brains.length ? arena(brains, seed + 5000) : null,
      };
      if (n) row.founders = { curve: curve(founders.map((brain) => ({ brain })), LEVIATHAN), caught: arena(founders, seed + 5000) };
    }
    runs.push(row);
    console.error(seed, row.leviathans.course.at(-1).leviathan, row.control.course.at(-1).leviathan, row.founders.caught, row.control.caught, row.leviathans.caught);
  }
  // Paired summary over worlds where both arms survived.
  const ok = runs.filter((r) => r.leviathans.curve && r.control.curve);
  const last = (r, arm, k) => r[arm].course.at(-1)[k];
  const sign = (k, n) => { let p = 0, c = 1; for (let i = 0; i <= n; i++) { if (i >= k) p += c; c = (c * (n - i)) / (i + 1); } return p / 2 ** n; };
  const fearful = ok.filter((r) => last(r, "leviathans", "leviathan") < last(r, "control", "leviathan")).length;
  const safer = ok.filter((r) => r.leviathans.caught < r.control.caught).length;
  const summary = {
    worlds: runs.length, resolved: ok.length, ticks: TICKS,
    turn: {
      founders: r3(mean(runs.map((r) => r.leviathans.course[0].leviathan))),
      control: r3(mean(ok.map((r) => last(r, "control", "leviathan")))),
      leviathans: r3(mean(ok.map((r) => last(r, "leviathans", "leviathan")))),
      moreAvoidant: fearful, signTest: sign(fearful, ok.length),
    },
    food: { founders: r3(mean(runs.map((r) => r.leviathans.course[0].food))), control: r3(mean(ok.map((r) => last(r, "control", "food")))), leviathans: r3(mean(ok.map((r) => last(r, "leviathans", "food")))) },
    neighbour: { control: r3(mean(ok.map((r) => last(r, "control", "neighbour")))), leviathans: r3(mean(ok.map((r) => last(r, "leviathans", "neighbour")))) },
    arena: {
      of: 64,
      founders: r3(mean(runs.map((r) => r.founders.caught))),
      control: r3(mean(ok.map((r) => r.control.caught))),
      leviathans: r3(mean(ok.map((r) => r.leviathans.caught))),
      safer, signTest: sign(safer, ok.length),
    },
  };
  writeFileSync("evidence/minds.json", JSON.stringify({ summary, runs }) + "\n");
  console.log(JSON.stringify(summary, null, 1));
}
