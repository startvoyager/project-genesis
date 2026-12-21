import test from "node:test";
import assert from "node:assert/strict";
import { World, W, H, LIMIT } from "../public/world.mjs";
import { readFileSync } from "node:fs";

for (const name of ["baseline", "scarcity", "control"]) {
  test("replay " + name, () => {
    const { seed, rain, mutation, samples } = JSON.parse(
      readFileSync(new URL("../lab/" + name + ".json", import.meta.url)),
    );
    const w = new World(seed, rain, mutation);
    for (const sample of samples) {
      while (w.tick < sample.tick) w.step();
      assert.deepEqual(w.stats(), sample);
    }
  });
}
test("snapshot preserves generator state", () => {
  const a = new World(0);
  for (let i = 0; i < 80; i++) a.step();
  const b = Object.assign(new World(), JSON.parse(JSON.stringify(a)));
  for (let i = 0; i < 500; i++) {
    a.step();
    b.step();
  }
  assert.deepEqual(a, b);
});
test("division splits energy and preserves family", () => {
  const w = new World(55, 0, 0),
    p = w.cells[0];
  w.spawn(p);
  const child = w.cells.at(-1);
  assert.equal(child.energy + p.energy, 65);
  assert.equal(child.family, p.family);
  assert.deepEqual(child.dna, p.dna);
  assert.notEqual(child.dna, p.dna);
});
test("extinction is absorbing", () => {
  const w = new World(1, 0, 0);
  w.food = [];
  for (let i = 0; i < 4000; i++) w.step();
  assert.equal(w.cells.length, 0);
  assert.equal(w.serial, w.deaths);
});
test("population and trait bounds under maximum supply and mutation", () => {
  const w = new World(917, 100, 100);
  for (let i = 0; i < 3000; i++) {
    w.step();
    assert.ok(w.cells.length <= LIMIT);
    assert.equal(w.serial - w.deaths, w.cells.length);
    for (const c of w.cells) {
      assert.ok(c.x >= 0 && c.x <= W && c.y >= 0 && c.y <= H && c.energy > 0);
      assert.ok(Object.values(c.dna).every((v) => v >= 0 && v <= 1));
    }
  }
});
