// Six genomes for the portrait plate, each taken from a recorded run.
import { readFileSync, writeFileSync } from "node:fs";
import { run } from "../atlas/swarm.mjs";
import { Universe } from "./universe.mjs";

const births = readFileSync("evidence/births.ndjson", "utf8").trim().split("\n").map((l) => JSON.parse(l));
const bestiary = JSON.parse(readFileSync("evidence/bestiary.json"));
const creation = JSON.parse(readFileSync("evidence/creation.json"));
const cell = (id) => births.find((b) => b.id === id);
const school = run(1042, 5).cells.sort((a, b) => b.dna.flock - a.dna.flock)[0];
const laws = creation.history[creation.best].laws;
const u = new Universe(2000, laws);
while (u.tick < 6000) u.step();
const apex = u.cells.filter((c) => u.hunts(c)).sort((a, b) => b.dna.size - a.dna.size)[0];
const drifter = u.cells.filter((c) => !u.hunts(c)).sort((a, b) => b.generation - a.generation)[0];
const out = [
  { name: "The grazer", note: "World 735 · cell 153 · parent of the first hunter", threshold: 0.72, dna: { ...cell(153).dna, flock: 0 } },
  { name: "The first hunter", note: "World 735 · cell 176 · first kill at tick 2,481", threshold: 0.72, dna: { ...cell(176).dna, flock: 0 } },
  { name: "The schooler", note: `World 1042 · cell ${school.id} · highest flock gene alive`, threshold: 0.72, dna: school.dna },
  { name: "The long line", note: `Eternal pool · cell ${bestiary.descendant.id.toLocaleString("en")} · generation ${bestiary.descendant.generation.toLocaleString("en")}`, threshold: 0.72, dna: bestiary.descendant.dna },
  { name: "The apex", note: `Created universe · cell ${apex.id} · largest hunter alive`, threshold: laws.huntThreshold, dna: apex.dna },
  { name: "The drifter", note: `Created universe · cell ${drifter.id} · generation ${drifter.generation}`, threshold: laws.huntThreshold, dna: drifter.dna },
];
writeFileSync("evidence/specimens.json", JSON.stringify(out, null, 1) + "\n");
console.log(out.map((o) => o.name + " " + JSON.stringify(Object.values(o.dna).map((v) => +v.toFixed(2)))).join("\n"));
