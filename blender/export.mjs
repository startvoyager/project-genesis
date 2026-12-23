// Hands everything Blender needs from the deterministic core to disk:
// heightfields, rocks, bodies with skin weights, and a recorded lineage.
//   node blender/export.mjs [output folder, default build/]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { build, digest, load, WORLDS } from "../worlds/world.mjs";
import { rock } from "../worlds/rocks.mjs";
import { SPECIES } from "../morphogenesis/species.mjs";
import { grow } from "../morphogenesis/body.mjs";
import { inspect } from "../morphogenesis/surface.mjs";
import { phenotype } from "../morphogenesis/phenotype.mjs";
import { GENES } from "../morphogenesis/genome.mjs";

const OUT = process.argv[2] ?? "build";
mkdirSync(OUT, { recursive: true });
const raw = (name, a) => writeFileSync(`${OUT}/${name}`, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
export function body(name, genome, detail) {
  const m = grow(genome, detail);
  raw(`${name}.pos`, m.positions); raw(`${name}.idx`, m.indices); raw(`${name}.col`, m.color); raw(`${name}.joint`, m.joint); raw(`${name}.weight`, m.weight); raw(`${name}.part`, m.part);
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ genome, bones: m.bones, eyes: m.eyes, parts: m.parts }));
  return inspect(m);
}
for (const id of WORLDS) {
  const w = build(load(id)), marks = [...w.landmarks];
  raw(`${id}.height`, w.height); raw(`${id}.water`, w.water); raw(`${id}.fertile`, w.fertile);
  if (id === "abyss") marks.push({ type: "cavern", x: 0, y: 0, z: 0, height: 13, radius: 14, seed: 4242 });
  const rocks = marks.map((l, i) => { const m = rock(l, l.type === "cavern" ? 150 : l.type === "arch" ? 130 : 90), s = inspect(m); raw(`${id}-rock${i}.pos`, m.positions); raw(`${id}-rock${i}.idx`, m.indices); return { ...l, triangles: s.triangles, open: s.open }; });
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ ...w.config, n: w.n, landmarks: rocks }));
  let lo = Infinity, hi = -Infinity, wet = 0; for (let k = 0; k < w.height.length; k++) { lo = Math.min(lo, w.height[k]); hi = Math.max(hi, w.height[k]); if (w.water[k] > w.height[k]) wet++; }
  writeFileSync(new URL(`../evidence/worlds/${id}.json`, import.meta.url), JSON.stringify({ world: id, seed: w.config.seed, samples: w.height.length, lowest: +lo.toFixed(3), highest: +hi.toFixed(3), openWater: +(wet / w.height.length).toFixed(4), landmarks: rocks, sha256: { height: digest(w.height), water: digest(w.water), fertile: digest(w.fertile) } }, null, 1) + "\n");
}
const catalogue = SPECIES.map((s) => {
  const c = load(s.world), mesh = body(s.id, s.genome, 230), p = phenotype(s.genome, c.physics, c.habitat);
  return { id: s.id, name: s.name, world: s.world, role: s.role, note: s.note, genome: s.genome, traits: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === "number" ? +v.toFixed(4) : v])), mesh: { ...mesh, volume: +mesh.volume.toFixed(4) } };
});
writeFileSync(new URL("../evidence/worlds/species.json", import.meta.url), JSON.stringify({ genes: GENES, species: catalogue }, null, 1) + "\n");
console.log(catalogue.map((c) => `${c.id} ${c.mesh.triangles} open ${c.mesh.open}`).join("\n"));
