// Sweep hexagons in planes normal to the time axis. Each tube starts
// and ends at an observed position. Separate cells are never joined.
import { pair } from "./record.mjs";
import { writeFileSync } from "node:fs";
const faces = [];
let phase = 0;
function tube(points, branch) {
  phase += 0.12;
  let previous;
  for (const [tick, x, y] of points) {
    const ring = Array.from({ length: 6 }, (_, k) => {
      const a = (k * Math.PI) / 3 + phase;
      return [
        tick * 0.05,
        (x - 500) * 0.08 + 0.35 * Math.cos(a),
        (y - 325) * 0.08 + 0.35 * Math.sin(a) + (branch ? -35 : 35),
      ];
    });
    if (previous) {
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        faces.push(
          [previous[i], previous[j], ring[i]],
          [ring[i], previous[j], ring[j]],
        );
      }
    } else
      for (let j = 1; j < 5; j++) faces.push([ring[0], ring[j + 1], ring[j]]);
    previous = ring;
  }
  for (let j = 1; j < 5; j++)
    faces.push([previous[0], previous[j], previous[j + 1]]);
}
for (const [branch, world] of pair.entries()) {
  for (const { points } of world.paths) {
    if (points.length < 2 || points.at(-1)[0] !== 5000) continue;
    tube(
      points.filter((_, i) => i % 3 === 0 || i === points.length - 1),
      branch,
    );
  }
}
const mesh = Buffer.alloc(84 + 50 * faces.length);
mesh.write("GENESIS / 734 / survivors / X = time");
mesh.writeUInt32LE(faces.length, 80);
faces.forEach(([a, b, c], i) => {
  const u = b.map((v, j) => v - a[j]),
    v = c.map((n, j) => n - a[j]);
  const normal = [0, 1, 2].map(
    (j) => u[(j + 1) % 3] * v[(j + 2) % 3] - u[(j + 2) % 3] * v[(j + 1) % 3],
  );
  const length = Math.hypot(...normal);
  if (!length) throw Error("Degenerate face");
  const fields = [...normal.map((x) => x / length), ...a, ...b, ...c];
  fields.forEach((v, j) => mesh.writeFloatLE(v, 84 + i * 50 + j * 4));
});
writeFileSync("plates/survivors.stl", mesh);
