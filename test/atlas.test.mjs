import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PairWorld, simulate, compare } from "../atlas/engine.mjs";
import { summarize } from "../atlas/statistics.mjs";
import { validate } from "../atlas/forecast.mjs";
import { fit } from "../atlas/learner.mjs";
const load = (name) =>
  JSON.parse(
    readFileSync(new URL("../evidence/" + name + ".json", import.meta.url)),
  );
const { rows } = load("pairs");

test("intervention removes exactly one food item before movement", () => {
  const a = new PairWorld(734),
    b = new PairWorld(734, 6);
  a.food.splice(6, 1);
  assert.deepEqual(a.food, b.food);
  assert.deepEqual(a.cells, b.cells);
  assert.throws(() => new PairWorld(734, 320));
});
test("paired noise survives unrelated draws and different birth serials", () => {
  const a = new PairWorld(731),
    b = new PairWorld(731);
  b.random();
  b.spawn(b.cells[2]);
  a.spawn(a.cells[1]);
  b.spawn(b.cells[1]);
  const x = a.cells.at(-1),
    y = b.cells.at(-1);
  assert.equal(x.key, y.key);
  assert.deepEqual(x.dna, y.dna);
  assert.equal(x.angle, y.angle);
});
test("the first position difference is cell 10 on tick 75", () => {
  const a = new PairWorld(734),
    b = new PairWorld(734, 6);
  for (let i = 1; i <= 75; i++) {
    a.step();
    b.step();
    const delta = a.cells
      .filter((c, j) => c.x !== b.cells[j]?.x || c.y !== b.cells[j]?.y)
      .map((c) => c.id);
    assert.deepEqual(delta, i === 75 ? [10] : []);
  }
});
test("replay both endpoints of the selected pair", () => {
  const row = rows.find((r) => r.seed === 734);
  assert.deepEqual(simulate(734), row.control);
  assert.deepEqual(simulate(734, 6), row.trials[6].counts);
  assert.equal(row.control[37], 38);
  assert.equal(row.trials[6].counts[45], 58);
});
test("shares, extinction and ties", () => {
  assert.deepEqual(compare([2, 0], [0, 2]), { flip: true, tv: 1 });
  assert.deepEqual(compare([2, 0], [1, 0]), { flip: false, tv: 0 });
  assert.deepEqual(compare([1, 1], [0, 1]), { flip: null, tv: 0.5 });
  assert.deepEqual(compare([0, 0], [0, 1]), { flip: null, tv: null });
});
test("recompute every archived comparison and the cluster interval", () => {
  assert.equal(rows.length, 32);
  for (const [i, row] of rows.entries()) {
    assert.equal(row.seed, 731 + i);
    assert.equal(row.trials.length, 32);
    for (const [j, t] of row.trials.entries()) {
      assert.equal(t.missing, j);
      assert.deepEqual(compare(row.control, t.counts), {
        tv: t.tv,
        flip: t.flip,
      });
    }
  }
  assert.deepEqual(summarize(rows), load("summary"));
});
test("strict forecasts reject duplicates, strings, omissions and out-of-range p", () => {
  const q = [
    { seed: 1, missing: 0 },
    { seed: 1, missing: 4 },
  ];
  const good = q.map((x) => ({ ...x, p: 0.5 }));
  assert.deepEqual(validate(good.slice().reverse(), q), [0.5, 0.5]);
  for (const bad of [
    [],
    [good[0], good[0]],
    ...["0.5", -1, 2, null].map((p) => [good[0], { ...good[1], p }]),
  ])
    assert.throws(() => validate(bad, q));
});
test("logistic calibration works with constant features", () => {
  const x = { first: null, peak: 0, deltaN: 0, earlyTV: 0 };
  const model = fit([true, false, true].map((flip) => ({ ...x, flip })));
  assert.ok(Math.abs(model(x) - 2 / 3) < 1e-4);
});
