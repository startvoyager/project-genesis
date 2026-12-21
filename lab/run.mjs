import { World } from "../public/world.mjs";
import { readFileSync } from "node:fs";
const args = process.argv.slice(2);
if (args[0] === "--resume") {
  const { world } = JSON.parse(readFileSync(args[1], "utf8"));
  const w = Object.assign(new World(), world);
  console.log(JSON.stringify(w.stats()));
  for (let t = 0; t < 1000; t++) w.step();
  console.log(JSON.stringify(w.stats()));
} else {
  const [seed = 731, rain = 55, mutation = 16] = args.map(Number);
  if (
    args.length > 3 ||
    ![seed, rain, mutation].every(Number.isInteger) ||
    seed < 0 ||
    seed > 4294967295 ||
    Math.min(rain, mutation) < 0 ||
    Math.max(rain, mutation) > 100
  )
    throw Error("Expected uint32 seed, food % and mutation %");
  const w = new World(seed, rain, mutation);
  const samples = [w.stats()];
  for (let i = 1; i <= 10000; i++) {
    w.step();
    if ([200, 600, 1200, 3000, 10000].includes(i)) samples.push(w.stats());
  }
  console.log(JSON.stringify({ seed, rain, mutation, samples }, null, 2));
}
