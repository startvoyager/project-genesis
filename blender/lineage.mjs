// Bodies along one recorded line of descent (experiment C), for Blender.
//   node blender/lineage.mjs [world] [seed] [frames]
// Station k is an ancestor exactly as it was born. Frames between stations
// interpolate the genomes, so the film is a morph, not a set of real animals.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { grow } from "../morphogenesis/body.mjs";
import { GENES } from "../morphogenesis/genome.mjs";
const [world = "exogenesis", seed = "100", frames = "72"] = process.argv.slice(2), OUT = "build/lineage";
mkdirSync(OUT, { recursive: true });
const { lines } = JSON.parse(readFileSync(new URL("../evidence/simulation3d/C.json", import.meta.url), "utf8"));
const { line } = lines.find((l) => l.world === world && l.seed === +seed), raw = (n, a) => writeFileSync(`${OUT}/${n}`, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
function put(name, genome, detail) { const m = grow(genome, detail); raw(`${name}.pos`, m.positions); raw(`${name}.idx`, m.indices); raw(`${name}.col`, m.color); return { name, eyes: m.eyes.map((e) => ({ p: e.p, r: e.r })) }; }
const stations = Array.from({ length: 7 }, (_, k) => line[Math.round((k * (line.length - 1)) / 6)]);
const index = { world, seed: +seed, stations: stations.map((b, k) => ({ ...put(`station${k}`, b.genome, 190), generation: b.generation, tick: b.tick, id: b.id })), frames: [] };
for (let f = 0; f < +frames; f++) {
  const u = (f / (+frames - 1)) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(u)), t = u - i;
  const g = Object.fromEntries(GENES.map((k) => [k, line[i].genome[k] * (1 - t) + line[i + 1].genome[k] * t]));
  index.frames.push({ ...put(`f${f}`, g, 130), generation: Math.round(u) });
}
writeFileSync(`${OUT}/index.json`, JSON.stringify(index));
console.log(world, seed, "generations", line.at(-1).generation, "frames", frames);
