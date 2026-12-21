import { simulate, endpoint } from "./engine.mjs";
import { writeFileSync } from "node:fs";

export function record(seed, missing) {
  const frames = [],
    paths = new Map();
  const counts = simulate(seed, missing, (w) => {
    if (w.tick % 10) return;
    const frame = { tick: w.tick, counts: w.counts(), cells: [] };
    for (const c of w.cells) {
      const x = +c.x.toFixed(2),
        y = +c.y.toFixed(2);
      frame.cells.push([c.id, x, y, c.family]);
      if (!paths.has(c.id)) paths.set(c.id, { family: c.family, points: [] });
      paths.get(c.id).points.push([w.tick, x, y]);
    }
    frames.push(frame);
  });
  return {
    seed,
    missing,
    frames,
    paths: [...paths.values()],
    ...endpoint(counts),
  };
}
export const pair = [record(734, -1), record(734, 6)];
if (process.argv.includes("--export")) {
  writeFileSync(
    "paths.local.json",
    JSON.stringify(pair.map(({ paths }) => paths)),
  );
}
