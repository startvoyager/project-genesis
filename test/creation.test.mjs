import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Universe, LAWS, defaults, validate } from "../ada/universe.mjs";
import { SwarmWorld } from "../atlas/swarm.mjs";
import { examine, vitals } from "../ada/vitals.mjs";
import { packet, parse } from "../ada/model.mjs";
import { reference } from "../ada/reference.mjs";
import { create, TRAIN } from "../ada/create.mjs";

const archive = JSON.parse(readFileSync(new URL("../evidence/creation.json", import.meta.url)));

test("default laws reproduce Project Genesis 03 draw for draw", () => {
  const a = new Universe(734),
    b = new SwarmWorld(734);
  for (let i = 0; i < 3000; i++) {
    a.step();
    b.step();
  }
  assert.equal(a.state, b.state);
  assert.deepEqual(JSON.parse(JSON.stringify(a.cells)), JSON.parse(JSON.stringify(b.cells)));
  assert.equal(a.bites, b.bites);
});

test("laws outside the table are rejected", () => {
  assert.deepEqual(validate(defaults()), []);
  assert.ok(validate({ ...defaults(), rain: 101 }).length);
  assert.ok(validate({ ...defaults(), leviathans: 2.5 }).length);
  assert.ok(validate({ ...defaults(), gravity: 9.8 }).length);
  const { rain, ...missing } = defaults();
  assert.ok(validate(missing).length);
  assert.ok(validate("process.exit()").length);
  assert.throws(() => new Universe(1, { ...defaults(), lifespan: 1 }), RangeError);
});

test("the archived best universe replays to its recorded score", () => {
  const best = archive.history[archive.best];
  assert.deepEqual(examine(best.laws, TRAIN), best.score);
});

test("a dead universe scores zero and the index stays in range", () => {
  const u = new Universe(3, { ...defaults(), rain: 5, foodCap: 100, costBase: 0.12 });
  while (u.tick < 6000) u.step();
  assert.equal(u.cells.length, 0);
  assert.ok(vitals(u.history).index < 30);
  for (const h of archive.history) assert.ok(h.score.index >= 0 && h.score.index <= 100);
});

test("the model packet lists every law and a model answer is only data", () => {
  const p = packet({ history: archive.history.slice(0, 5), batch: 2, round: 1, rounds: 3 });
  assert.equal(p.laws.length, Object.keys(LAWS).length);
  const answer = 'Here you go {"universes":[{"hypothesis":"More rain, more cells.","laws":' + JSON.stringify(defaults()) + "}]}";
  const [u] = parse(answer, 2);
  assert.deepEqual(validate(u.laws), []);
  assert.throws(() => parse("no json here", 2));
});

test("the loop drops invalid proposals and never scores them", async () => {
  const bad = { name: "bad", model: null, propose: async () => [{ laws: { rain: 1e9 } }, { laws: defaults(), hypothesis: "defaults" }] };
  const result = await create(bad, { rounds: 1, batch: 2 });
  assert.equal(result.rejected.length, 1);
  assert.equal(result.history.length, 2);
});

test("the reference creator is deterministic", async () => {
  const a = await reference(9).propose({ history: [], batch: 3 });
  const b = await reference(9).propose({ history: [], batch: 3 });
  assert.deepEqual(a, b);
});
