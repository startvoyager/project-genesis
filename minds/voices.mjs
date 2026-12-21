// Does a language appear? 32 held-out worlds, each run twice from the same
// founders: four leviathans, or none. Same seeds and length as minds/study.mjs.
// Settings were fixed after a four-seed smoke test (seeds 1-4) and not tuned.
// Writes evidence/voices.json.
//
//   alarm     how much louder a brain is with a leviathan close than with nothing near
//   foodCall  the same for food
//   listen    what a loud neighbour changes in the listener: thrust, and turning toward the caller
//   arena     64 evolved brains, four leviathans, 1,500 ticks; with hearing
//             intact, with everyone deaf, and with everyone hearing noise
import { writeFileSync } from "node:fs";
import { SignalWorld, alarm, foodCall, listen } from "../public/signal.mjs";

export const TICKS = 30000, SEEDS = Array.from({ length: 32 }, (_, i) => 100 + i);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const r3 = (x) => +x.toFixed(3);

export function arena(brains, seed, hearing) {
  const w = new SignalWorld(seed, { leviathans: 4, arena: true, hearing });
  w.cells.forEach((c, i) => (c.brain = brains[i % brains.length]));
  while (w.tick < 1500) w.step();
  return w.bites;
}
export function measure(w) {
  const B = w.cells.map((c) => c.brain), L = B.map(listen);
  return {
    alive: B.length,
    alarm: r3(mean(B.map(alarm))),
    foodCall: r3(mean(B.map(foodCall))),
    hearThrust: r3(mean(L.map((l) => l.thrust))),
    hearToward: r3(mean(L.map((l) => l.toward))),
    caught: { intact: arena(B, w.seed + 5000, "intact"), deaf: arena(B, w.seed + 5000, "deaf"), noise: arena(B, w.seed + 5000, "noise") },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runs = [];
  for (const seed of SEEDS) {
    const row = { seed };
    for (const n of [4, 0]) {
      const w = new SignalWorld(seed, { leviathans: n });
      while (w.tick < TICKS && w.cells.length) w.step();
      row[n ? "leviathans" : "control"] = w.cells.length ? measure(w) : null;
    }
    runs.push(row);
    console.error(seed, JSON.stringify(row.leviathans));
  }
  const ok = runs.filter((r) => r.leviathans && r.control);
  const sign = (k, n) => { let p = 0, c = 1; for (let i = 0; i <= n; i++) { if (i >= k) p += c; c = (c * (n - i)) / (i + 1); } return Math.min(1, p / 2 ** n); };
  const two = (k, n) => Math.min(1, 2 * sign(Math.max(k, n - k), n));
  const col = (arm, f) => ok.map((r) => f(r[arm]));
  const pos = (v) => v.filter((x) => x > 0).length;
  const stat = (f) => ({ leviathans: r3(mean(col("leviathans", f))), control: r3(mean(col("control", f))), positiveWithLeviathans: pos(col("leviathans", f)), twoSidedSign: r3(two(pos(col("leviathans", f)), ok.length)) });
  const deafWorse = ok.filter((r) => r.leviathans.caught.deaf > r.leviathans.caught.intact).length;
  const deafBetter = ok.filter((r) => r.leviathans.caught.deaf < r.leviathans.caught.intact).length;
  const summary = {
    worlds: runs.length, resolved: ok.length, ticks: TICKS,
    alarm: stat((m) => m.alarm), foodCall: stat((m) => m.foodCall), hearThrust: stat((m) => m.hearThrust), hearToward: stat((m) => m.hearToward),
    arena: {
      of: 64,
      intact: r3(mean(col("leviathans", (m) => m.caught.intact))), deaf: r3(mean(col("leviathans", (m) => m.caught.deaf))), noise: r3(mean(col("leviathans", (m) => m.caught.noise))),
      deafWorse, deafBetter, twoSidedSign: r3(two(deafWorse, deafWorse + deafBetter)),
    },
  };
  writeFileSync("evidence/voices.json", JSON.stringify({ summary, runs }, null, 1) + "\n");
  console.log(JSON.stringify(summary, null, 1));
}
