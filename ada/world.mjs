// The creator's seat for the 3D worlds: a connected model writes a complete
// world configuration, the validator checks it and the engine runs it.
//   node ada/world.mjs --packet    print what the model will read
//   node ada/world.mjs --model     ask the configured model (ADA_URL, ADA_MODEL, ADA_API_KEY)
//   node ada/world.mjs file.json   check and run a world written by hand
// An answer is data. Nothing in it is executed.
import { readFileSync, writeFileSync } from "node:fs";
import { WORLDS, build, load, validate } from "../worlds/world.mjs";
import { Ecosystem } from "../simulation3d/ecosystem.mjs";

export const TICKS = 4000, SEEDS = [1, 2, 3];
const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));

export function packet() {
  return {
    task: "Design one new world for the Project Genesis world engine. Choose its terrain, physics, resources and ecology so that evolving animals survive in it, and state one prediction that a run can refute.",
    rules: "Use the same fields as the examples. Every number must stay inside the ranges that the validator enforces; an invalid world is returned with its errors and is not run.",
    examples: WORLDS.map(load),
    outcomes: Object.fromEntries(["A", "B", "D", "E"].map((k) => { const { question, summary } = read(`evidence/simulation3d/${k}.json`); return [k, { question, summary }]; })),
    answer: { format: "JSON only", shape: { world: "object with every field of the examples", prediction: "one sentence" } },
  };
}
export function parse(text) {
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("no JSON object in the answer");
  const { world, prediction } = JSON.parse(text.slice(a, b + 1)), errors = validate(world);
  if (errors.length) throw new RangeError(errors.join("; "));
  return { world, prediction: typeof prediction === "string" ? prediction.slice(0, 400) : null };
}
export function trial(config, ticks = TICKS, seeds = SEEDS) {
  const world = build(config);
  return seeds.map((seed) => { const e = new Ecosystem(world, seed).run(ticks); return { seed, alive: e.cells.length, hunters: e.cells.filter((c) => c.p.hunter).length, births: e.ledger.births, kills: e.ledger.kills, generation: Math.max(0, ...e.cells.map((c) => c.generation)) }; });
}
export async function ask(env = process.env) {
  const { ADA_URL, ADA_MODEL, ADA_API_KEY } = env;
  if (!ADA_URL || !ADA_MODEL || !ADA_API_KEY || new URL(ADA_URL).protocol !== "https:") throw new Error("Set ADA_URL (https), ADA_MODEL and ADA_API_KEY to run the model creator");
  const input = JSON.stringify(packet());
  const r = await fetch(ADA_URL, { method: "POST", redirect: "error", headers: { Authorization: "Bearer " + ADA_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ model: ADA_MODEL, input }), signal: AbortSignal.timeout(300000) });
  if (!r.ok) throw new Error("creator request returned HTTP " + r.status);
  const j = await r.json(), text = (j.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === "output_text").map((c) => c.text).join("\n");
  return { ...parse(text), source: { responseId: j.id ?? null, returnedModel: j.model ?? null, time: new Date().toISOString(), input, text } };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv[2];
  if (arg === "--packet") console.log(JSON.stringify(packet(), null, 2));
  else if (arg === "--model") {
    const made = await ask(), result = { ...made, runs: trial(made.world) };
    writeFileSync(new URL("../evidence/world-model.json", import.meta.url), JSON.stringify(result, null, 1) + "\n"); console.log(result.prediction, result.runs);
  } else if (arg) { const { world } = parse(JSON.stringify({ world: JSON.parse(readFileSync(arg, "utf8")) })); console.table(trial(world)); }
  else console.log("usage: node ada/world.mjs --packet | --model | <world.json>");
}
