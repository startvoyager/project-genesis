import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SignalWorld, speak, alarm, listen, SGENES, SIN, SOUT, HEAR } from "../public/signal.mjs";
import { HID } from "../public/mind.mjs";
import { measure } from "../minds/voices.mjs";

const archive = JSON.parse(readFileSync(new URL("../evidence/voices.json", import.meta.url)));

test("a signalling brain is 93 numbers; a blank one is silent at one half", () => {
  assert.equal(SGENES, 93);
  assert.deepEqual(speak(new Float64Array(SGENES), new Float64Array(SIN)), [0, 0.5, 0.5]);
});

test("the probes recognise a hand-wired alarm caller and a hand-wired listener", () => {
  const caller = new Float64Array(SGENES);
  caller[0 * SIN + 6] = 50; // hidden 0 fires when a leviathan is close
  caller[SIN * HID + 0 * SOUT + 2] = 50; // and drives the signal
  assert.ok(alarm(caller) > 0.49);
  const listener = new Float64Array(SGENES);
  listener[1 * SIN + HEAR] = 50;
  listener[SIN * HID + 1 * SOUT + 1] = 50; // hearing drives thrust
  assert.ok(listen(listener).thrust > 0.49);
  assert.equal(alarm(listener), 0);
});

test("deaf cells never receive a signal and deafness changes nothing for blank brains", () => {
  const run = (hearing) => {
    const w = new SignalWorld(9, { arena: true, hearing });
    for (const c of w.cells) c.brain = new Float64Array(SGENES);
    for (let i = 0; i < 300; i++) w.step();
    return JSON.stringify(w.cells.map((c) => [c.x, c.y]));
  };
  assert.equal(run("intact"), run("deaf"));
});

test("the archived world 100 replays exactly", () => {
  const w = new SignalWorld(100, { leviathans: 4 });
  while (w.tick < 30000) w.step();
  assert.deepEqual(measure(w), archive.runs.find((r) => r.seed === 100).leviathans);
});
