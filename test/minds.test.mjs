import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MindWorld, think, probe, GENES, IN, HID, OUT, LEVIATHAN, FOOD } from "../public/mind.mjs";
import { census, arena } from "../minds/study.mjs";

const archive = JSON.parse(readFileSync(new URL("../evidence/minds.json", import.meta.url)));

test("a brain is 80 numbers and a blank brain does nothing", () => {
  assert.equal(GENES, 80);
  const [turn, thrust] = think(new Float64Array(GENES), new Float64Array(IN));
  assert.equal(turn, 0);
  assert.equal(thrust, 0.5);
});

test("the probe reads a hand-wired coward as -1 and a hand-wired hunter of food as +1", () => {
  const wire = (channel, sign) => {
    const w = new Float64Array(GENES);
    w[0 * IN + channel] = 50; // hidden unit 0 listens to the side signal
    w[IN * HID + 0 * OUT] = 50 * sign; // and drives the turn
    return w;
  };
  assert.ok(probe(wire(LEVIATHAN, -1), LEVIATHAN).score < -0.99);
  assert.ok(probe(wire(FOOD, 1), FOOD).score > 0.99);
  assert.equal(probe(wire(FOOD, 1), LEVIATHAN).score, 0);
});

test("founders start with no preference", () => {
  const w = new MindWorld(100);
  const c = census(w);
  assert.ok(Math.abs(c.leviathan) < 0.1 && Math.abs(c.food) < 0.1);
});

test("the archived world 100 replays exactly, both arms", () => {
  const row = archive.runs.find((r) => r.seed === 100);
  for (const [arm, n] of [["leviathans", 4], ["control", 0]]) {
    const w = new MindWorld(100, { leviathans: n });
    while (w.tick < 30000) w.step();
    assert.deepEqual(census(w), row[arm].course.at(-1));
    assert.equal(w.bites, row[arm].bites);
    assert.equal(arena(w.cells.map((c) => c.brain), 5100), row[arm].caught);
  }
});

test("the arena has no feeding, hunger or birth", () => {
  const w = new MindWorld(7, { arena: true });
  const energy = w.cells.map((c) => c.energy);
  for (let i = 0; i < 400; i++) w.step();
  assert.equal(w.serial, 64);
  assert.equal(w.eaten, 0);
  assert.equal(w.cells.length + w.bites, 64);
  for (const c of w.cells) assert.equal(c.energy, energy[c.id - 1]);
});

test("without leviathans nothing is ever caught", () => {
  const w = new MindWorld(3, { leviathans: 0 });
  for (let i = 0; i < 3000; i++) w.step();
  assert.equal(w.bites, 0);
});
