// Freeze two genomes from the eternal pool for the 3D portraits:
// the founder of the leading family and its deepest living descendant.
// Writes evidence/bestiary.json. Render with python3 atlas/bestiary.py.
import { readFileSync, writeFileSync } from "node:fs";
import { SwarmWorld } from "./swarm.mjs";
import { restore } from "./eternal.mjs";

const { age, world } = JSON.parse(readFileSync("eternal/state.json", "utf8"));
const w = restore(world);
const leader = [...w.cells].sort((a, b) => b.generation - a.generation)[0];
const founder = new SwarmWorld(age.seed).cells.find((c) => c.id === leader.family);
const pick = (c) => ({ id: c.id, family: c.family, generation: c.generation, dna: c.dna });
writeFileSync(
  "evidence/bestiary.json",
  JSON.stringify({ age: age.age, seed: age.seed, tick: w.tick, founder: pick(founder), descendant: pick(leader) }, null, 2) + "\n",
);
console.log(pick(founder), pick(leader));
