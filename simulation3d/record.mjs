// Prepares the observatory: archives an evolved population for every world,
// quantises the terrain and copies the simulation modules next to the page, so
// the browser runs the same code as the experiments.
//   node simulation3d/record.mjs [ticks]
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { WORLDS, load, build } from "../worlds/world.mjs";
import { Ecosystem, order, means } from "./ecosystem.mjs";
import { BODY, BEHAVIOUR } from "../morphogenesis/genome.mjs";

export const MODULES = ["worlds/random.mjs", "worlds/terrain.mjs", "worlds/rocks.mjs", "morphogenesis/genome.mjs", "morphogenesis/phenotype.mjs", "morphogenesis/surface.mjs", "morphogenesis/body.mjs", "simulation3d/ecosystem.mjs"];
const root = new URL("../", import.meta.url), here = (p) => new URL(p, root), out = "public/observatory/";
export const SEEDS = { abyss: 2, eden: 2, exogenesis: 2 };

export function archive(id, ticks) {
  const world = build(load(id)), eco = new Ecosystem(world, SEEDS[id], { journal: true }), history = [];
  const genes = [...Object.keys(BODY), ...Object.keys(BEHAVIOUR)], note = () => { const m = means(eco.cells, genes), o = order(eco.cells); history.push([eco.tick, eco.cells.length, eco.cells.filter((c) => c.p.hunter).length, eco.food.length, +(o.alignment ?? 0).toFixed(3), +(m.glow ?? 0).toFixed(3), +(m.girth ?? 0).toFixed(3), +(m.fan ?? 0).toFixed(3)]); };
  note(); eco.run(ticks, 25, note);
  // The unbroken line of ancestors behind the youngest living animal.
  const born = new Map(eco.births.map((b) => [b.id, b])), last = eco.cells.reduce((a, b) => (b.generation > a.generation ? b : a)), line = [];
  for (let b = born.get(last.id); b; b = born.get(b.parent)) line.unshift({ id: b.id, tick: b.tick, generation: b.generation, genome: genes.map((g) => +b.genome[g].toFixed(4)) });
  return { world, data: { id, seed: SEEDS[id], tick: eco.tick, genes, columns: ["tick", "alive", "hunters", "food", "alignment", "glow", "girth", "fan"], history, serial: eco.serial, ledger: eco.ledger, lineage: line,
    cells: eco.cells.map((c) => ({ id: c.id, parent: c.parent, family: c.family, generation: c.generation, born: c.born, age: c.age, energy: +c.energy.toFixed(2), at: [c.x, c.y, c.z, c.vx, c.vy, c.vz].map((v) => +v.toFixed(3)), genome: genes.map((g) => +c.genome[g].toFixed(4)) })) } };
}

if (process.argv[1]?.endsWith("record.mjs")) {
  const ticks = +(process.argv[2] ?? 6000);
  for (const m of MODULES) { mkdirSync(here(`${out}lib/${m.split("/")[0]}`), { recursive: true }); copyFileSync(here(m), here(`${out}lib/${m}`)); }
  for (const id of WORLDS) {
    const { world, data } = archive(id, ticks), { n } = world;
    const range = (a) => { let lo = Infinity, hi = -Infinity; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
    const fields = {}, packed = new Uint16Array(3 * n * n);
    ["height", "water", "fertile"].forEach((k, i) => { const [lo, hi] = (fields[k] = range(world[k])); world[k].forEach((v, j) => (packed[i * n * n + j] = Math.round(((v - lo) / (hi - lo || 1)) * 65535))); });
    writeFileSync(here(`${out}${id}.field.gz`), gzipSync(Buffer.from(packed.buffer), { level: 9 }));
    writeFileSync(here(`${out}${id}.json`), JSON.stringify({ config: world.config, n, size: world.size, fields, landmarks: world.landmarks, ...data }));
    console.log(id, "alive", data.cells.length, "hunters", data.cells.filter((c) => c.genome[data.genes.indexOf("jaw")] > 0.5).length, "lineage", data.lineage.length, "born", data.serial);
  }
}
