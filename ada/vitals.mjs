// The life index: one number from 0 to 100 for how alive a universe stayed.
// It is a design choice, written down so it can be argued with.
//
//   survival   share of the run during which anything was alive
//   food web   share of samples in which hunters and grazers coexisted
//   lineages   effective number of founder families at the end (4 or more = 1)
//   variety    spread of the five genes among the living at the end (0.2 = 1)
//   schooling  aligned, grouped grazers over the second half of the run
//
//   index = 100 x survival x (0.25 + 0.25 web + 0.2 lineages + 0.15 variety + 0.15 schooling)
import { Universe } from "./universe.mjs";

export const TICKS = 6000;
export const WEIGHTS = { base: 0.25, web: 0.25, lineages: 0.2, variety: 0.15, schooling: 0.15 };

export function vitals(history, ticks = TICKS) {
  const rows = history.filter((h) => h.tick > 0);
  const lived = rows.filter((h) => h.alive > 0);
  const last = rows.at(-1);
  const half = rows.filter((h) => h.tick > ticks / 2 && h.alive > 0);
  const v = {
    survival: lived.length / rows.length,
    web: rows.filter((h) => h.hunters > 0 && h.hunters < h.alive).length / rows.length,
    lineages: Math.min(1, last.families / 4),
    variety: Math.min(1, last.spread / 0.2),
    schooling: half.length ? half.reduce((s, h) => s + h.school, 0) / half.length : 0,
  };
  const W = WEIGHTS;
  v.index = 100 * v.survival * (W.base + W.web * v.web + W.lineages * v.lineages + W.variety * v.variety + W.schooling * v.schooling);
  return v;
}

export function live(seed, laws, ticks = TICKS) {
  const u = new Universe(seed, laws);
  while (u.tick < ticks) u.step();
  return { ...vitals(u.history, ticks), alive: u.cells.length, depth: u.history.at(-1).depth, universe: u };
}

// Mean vital signs over a panel of seeds.
export function examine(laws, seeds, ticks = TICKS) {
  const runs = seeds.map((s) => live(s, laws, ticks));
  const mean = (k) => +(runs.reduce((a, r) => a + r[k], 0) / runs.length).toFixed(4);
  return {
    index: mean("index"),
    survival: mean("survival"),
    web: mean("web"),
    lineages: mean("lineages"),
    variety: mean("variety"),
    schooling: mean("schooling"),
    extinct: runs.filter((r) => !r.alive).length,
    perSeed: runs.map((r) => +r.index.toFixed(2)),
  };
}
