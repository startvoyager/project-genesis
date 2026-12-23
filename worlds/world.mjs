// A world is a configuration plus a seed. build() turns both into a heightfield,
// water, landmarks and a resource field. The same input always gives the same
// arrays; evidence/worlds/*.json stores their SHA-256 digests.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { generate } from "./terrain.mjs";

export const WORLDS = ["abyss", "eden", "exogenesis"];
const RANGES = {
  "physics.gravity": [0.05, 3], "physics.drag": [0, 3], "physics.cooling": [0, 0.9], "physics.darkness": [0, 1],
  "resources.rate": [0, 20], "resources.cap": [10, 2000], "resources.energy": [1, 60],
  "ecology.founders": [2, 400], "ecology.limit": [10, 600],
  size: [40, 400], resolution: [65, 1025], ceiling: [5, 120], "terrain.relief": [0, 80],
};
const KINDS = { rift: "swim", valley: "walk", mesa: "glide" };

// Returns a list of problems; an empty list means the configuration is usable.
// A model-written universe passes through here before anything runs.
export function validate(c) {
  if (!c || typeof c !== "object" || Array.isArray(c)) return ["world must be an object"];
  const errors = [];
  if (!/^[a-z][a-z0-9-]*$/.test(c.id ?? "")) errors.push("id must be a lowercase slug");
  if (!Number.isInteger(c.seed) || c.seed < 0) errors.push("seed must be a non-negative integer");
  if (!["swim", "walk", "glide"].includes(c.habitat)) errors.push("habitat must be swim, walk or glide");
  if (!(c.terrain?.kind in KINDS)) errors.push("terrain.kind must be rift, valley or mesa");
  for (const [path, [min, max]] of Object.entries(RANGES)) {
    const v = path.split(".").reduce((o, k) => o?.[k], c);
    if (typeof v !== "number" || !Number.isFinite(v)) errors.push(`${path} must be a number`);
    else if (v < min || v > max) errors.push(`${path} must lie in [${min}, ${max}]`);
  }
  if (Number.isInteger(c.resolution) && (c.resolution - 1) % 32) errors.push("resolution must be a multiple of 32, plus 1");
  return errors;
}
export const load = (id) => JSON.parse(readFileSync(new URL(`./${id}.json`, import.meta.url), "utf8"));

export function build(config, overrides = {}) {
  const c = structuredClone(config);
  for (const [path, v] of Object.entries(overrides)) {
    const keys = path.split(".");
    keys.slice(0, -1).reduce((o, k) => (o[k] ??= {}), c)[keys.at(-1)] = v;
  }
  const errors = validate(c);
  if (errors.length) throw new RangeError(errors.join("; "));
  return { config: c, ...generate(c) };
}
export const digest = (array) => createHash("sha256").update(Buffer.from(array.buffer, array.byteOffset, array.byteLength)).digest("hex");
