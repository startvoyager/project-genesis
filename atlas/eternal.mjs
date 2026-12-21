// The eternal pool. One Project Genesis world that never restarts while life lasts.
// The clock runs at 15 ticks per second of wall time, the speed of the live
// web pool, counted from the epoch below. Each invocation restores the saved
// world, advances it to the present and records one line in the chronicle.
// A scheduled GitHub Action runs this every six hours.
//
//   node atlas/eternal.mjs            advance to now
//   node atlas/eternal.mjs --until T  advance to tick T of the current age
import { SwarmWorld, HUNT } from "./swarm.mjs";
import { traits, W, H } from "../public/world.mjs";
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";

export const EPOCH = Date.UTC(2026, 11, 21); // 21 December 2026, 00:00 UTC
export const RATE = 15; // ticks per second
const DIR = "eternal";

export function restore(snapshot) {
  return Object.assign(Object.create(SwarmWorld.prototype), structuredClone(snapshot));
}

export function census(w) {
  const genes = [...traits, "flock"];
  const mean = Object.fromEntries(
    genes.map((g) => [g, w.cells.length ? +(w.cells.reduce((s, c) => s + c.dna[g], 0) / w.cells.length).toFixed(4) : null]),
  );
  const fam = new Map();
  for (const c of w.cells) fam.set(c.family, (fam.get(c.family) ?? 0) + 1);
  const [leader, size] = [...fam].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  return {
    tick: w.tick,
    alive: w.cells.length,
    hunters: w.cells.filter((c) => c.dna.diet > HUNT).length,
    families: fam.size,
    leader,
    leaderSize: size,
    generation: Math.max(0, ...w.cells.map((c) => c.generation)),
    births: w.serial - 64,
    kills: w.kills,
    bites: w.bites,
    escapes: w.escapes,
    mean,
  };
}

// A small SVG portrait of the pool for the README.
function portrait(w, age, row) {
  const s = 0.8,
    pw = W * s,
    ph = H * s;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${ph + 150}" viewBox="0 0 1200 ${ph + 150}" font-family="Inter, -apple-system, Segoe UI, Helvetica, Arial, sans-serif"><rect width="100%" height="100%" fill="#0b0d0c"/>`;
  svg += `<text x="40" y="44" fill="#efe6d8" font-size="16">The eternal pool</text><text x="1160" y="44" fill="#efe6d8" font-size="16" text-anchor="end">Age ${age.age} · tick ${w.tick.toLocaleString("en")}</text>`;
  svg += `<rect x="40" y="70" width="${pw}" height="${ph}" fill="#0f1a19" stroke="#2a2a27"/>`;
  for (const f of w.food) svg += `<rect x="${(40 + f.x * s - 1).toFixed(1)}" y="${(70 + f.y * s - 1).toFixed(1)}" width="2" height="2" fill="#efe6d8" opacity=".25"/>`;
  for (const c of w.cells) {
    const hunter = c.dna.diet > HUNT;
    const x = 40 + c.x * s,
      y = 70 + c.y * s,
      r = 2.5 + 3 * c.dna.size;
    svg += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 1.7).toFixed(1)}" ry="${r.toFixed(1)}" transform="rotate(${((c.angle * 180) / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${hunter ? "#ff5827" : "#9beedd"}" opacity="${(0.5 + 0.5 * c.dna.flock).toFixed(2)}"/>`;
  }
  for (const L of w.leviathans)
    svg += `<circle cx="${(40 + L.x * s).toFixed(1)}" cy="${(70 + L.y * s).toFixed(1)}" r="10" fill="none" stroke="#ff5827" stroke-width="2" stroke-dasharray="3 2"/>`;
  const lines = [
    ["Alive", row.alive],
    ["Families", row.families],
    ["Hunters", row.hunters],
    ["Deepest generation", row.generation],
    ["Births this age", row.births.toLocaleString("en")],
    ["Eaten by hunters", row.kills.toLocaleString("en")],
    ["Taken by leviathans", row.bites.toLocaleString("en")],
    ["Escapes in a school", row.escapes.toLocaleString("en")],
  ];
  lines.forEach(([k, v], i) => {
    const y = 96 + i * 38;
    svg += `<text x="${pw + 80}" y="${y}" fill="#8a877f" font-size="14">${k}</text><text x="1160" y="${y}" fill="${i ? "#efe6d8" : "#9beedd"}" font-size="16" text-anchor="end">${v}</text>`;
  });
  const genes = Object.entries(row.mean);
  genes.forEach(([k, v], i) => {
    const y = 420 + i * 22;
    svg += `<text x="${pw + 80}" y="${y}" fill="#8a877f" font-size="12">${k[0].toUpperCase() + k.slice(1)}</text><rect x="${pw + 170}" y="${y - 9}" width="${(1160 - pw - 170) * (v ?? 0)}" height="8" fill="${k === "diet" ? "#ff5827" : "#9beedd"}"/>`;
  });
  svg += `<text x="40" y="${ph + 120}" fill="#8a877f" font-size="13">Updated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC by a scheduled run. Clock: ${RATE} ticks per second since ${new Date(age.start).toISOString().slice(0, 10)}.</text>`;
  return svg + "</svg>\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(DIR, { recursive: true });
  let age, w;
  if (existsSync(`${DIR}/state.json`)) {
    const saved = JSON.parse(readFileSync(`${DIR}/state.json`, "utf8"));
    age = saved.age;
    w = restore(saved.world);
  } else {
    age = { age: 1, seed: 1, start: EPOCH };
    w = new SwarmWorld(age.seed);
  }
  const flag = process.argv.indexOf("--until");
  const target = flag > 0 ? Number(process.argv[flag + 1]) : Math.floor(((Date.now() - age.start) / 1000) * RATE);
  const started = Date.now();
  while (w.tick < target) {
    w.step();
    if (w.history.length > 4) w.history.splice(0, w.history.length - 1);
    if (!w.cells.length) {
      // Extinction ends an age. The next age begins now with a new seed.
      appendFileSync(`${DIR}/chronicle.ndjson`, JSON.stringify({ time: new Date().toISOString(), age: age.age, extinct: true, ...census(w) }) + "\n");
      age = { age: age.age + 1, seed: age.seed + 1, start: Date.now() };
      w = new SwarmWorld(age.seed);
      break;
    }
  }
  const row = { time: new Date().toISOString(), age: age.age, ...census(w), seconds: (Date.now() - started) / 1000 };
  appendFileSync(`${DIR}/chronicle.ndjson`, JSON.stringify(row) + "\n");
  writeFileSync(`${DIR}/state.json`, JSON.stringify({ age, world: w }) + "\n");
  writeFileSync(`${DIR}/today.svg`, portrait(w, age, row));
  console.log(JSON.stringify(row));
}
