// Project Genesis 06 / Voices.
// The mind of public/mind.mjs with one new sense and one new act. Each cell
// emits a signal between 0 and 1 every tick, and hears the signal of its
// nearest neighbour. The signal has no built-in meaning and a small cost.
// Whatever it comes to mean, if anything, evolution has to put there.
import { MindWorld, HID } from "./mind.mjs";
import { W, H } from "./world.mjs";

export const SIN = 12, SOUT = 3;
export const SGENES = SIN * HID + (HID + 1) * SOUT; // 93
export const HEAR = 11;

// Returns [turn -1..1, thrust 0..1, signal 0..1].
export function speak(w, x) {
  const o = [w[SIN * HID + HID * SOUT], w[SIN * HID + HID * SOUT + 1], w[SIN * HID + HID * SOUT + 2]];
  for (let h = 0; h < HID; h++) {
    let s = 0;
    for (let i = 0; i < SIN; i++) s += w[h * SIN + i] * x[i];
    const a = Math.tanh(s);
    for (let k = 0; k < SOUT; k++) o[k] += w[SIN * HID + h * SOUT + k] * a;
  }
  return [Math.tanh(o[0]), 1 / (1 + Math.exp(-o[1])), 1 / (1 + Math.exp(-o[2]))];
}

export class SignalWorld extends MindWorld {
  // hearing: "intact" | "deaf" (everyone hears silence) | "noise" (everyone hears a coin flip)
  constructor(seed, options = {}) {
    super(seed, options);
    this.hearing = options.hearing ?? "intact";
    this.genes = SGENES;
    this.x = new Float64Array(SIN);
    for (const c of this.cells) {
      c.brain = new Float64Array(SGENES);
      for (let k = 0; k < SGENES; k++) c.brain[k] = (this.random() * 2 - 1) * 0.6;
      c.signal = 0;
    }
  }

  act(c) {
    const { target, reach, near } = this.sense(c);
    this.x[HEAR] = this.hearing === "deaf" ? 0 : this.hearing === "noise" ? (this.random() < 0.5 ? 1 : 0) : near ? near.signal ?? 0 : 0;
    const [turn, thrust, signal] = speak(c.brain, this.x);
    c.next = signal;
    c.angle += 0.5 * turn + (this.random() - 0.5) * 0.1;
    const stride = 0.5 + 1.9 * thrust;
    c.x += Math.cos(c.angle) * stride; c.y += Math.sin(c.angle) * stride;
    if (c.x < 0 || c.x > W) c.angle = Math.PI - c.angle;
    if (c.y < 0 || c.y > H) c.angle = -c.angle;
    c.x = Math.min(W, Math.max(0, c.x)); c.y = Math.min(H, Math.max(0, c.y));
    if (this.arena) return;
    if (target >= 0 && reach < 64) { c.energy += 16; this.food.splice(target, 1); this.eaten++; }
    c.energy -= 0.04 + 0.09 * thrust * thrust + 0.01 * signal;
    if (++c.age >= 2000) c.energy = 0;
  }

  // Everyone speaks at once: this tick's signals are heard next tick.
  settle() {
    for (const c of this.cells) c.signal = c.next ?? 0;
  }
}

// Probes. Each shows a brain a staged scene and reads one output.
const scene = (set) => {
  const x = new Float64Array(SIN);
  x[0] = 1; x[10] = 0.5;
  set(x);
  return x;
};
const sweep = (fn) => {
  let s = 0;
  for (let k = 0; k < 36; k++) s += fn(-Math.PI + ((k + 0.5) * 2 * Math.PI) / 36);
  return s / 36;
};
// How much louder a cell is with a leviathan close by than with nothing around.
export const alarm = (brain) =>
  sweep((b) => speak(brain, scene((x) => { x[4] = Math.sin(b); x[5] = Math.cos(b); x[6] = 0.8; }))[2]) - speak(brain, scene(() => {}))[2];
// How much louder with food close by than with nothing around.
export const foodCall = (brain) =>
  sweep((b) => speak(brain, scene((x) => { x[1] = Math.sin(b); x[2] = Math.cos(b); x[3] = 0.8; }))[2]) - speak(brain, scene(() => {}))[2];
// What hearing a loud neighbour changes, with no leviathan in sight:
// thrust (swim harder?) and turn toward (+) or away from (-) the caller.
export function listen(brain) {
  const at = (b, loud) => speak(brain, scene((x) => { x[7] = Math.sin(b); x[8] = Math.cos(b); x[9] = 0.7; x[HEAR] = loud; }));
  return {
    thrust: sweep((b) => at(b, 1)[1] - at(b, 0)[1]),
    toward: sweep((b) => (at(b, 1)[0] - at(b, 0)[0]) * Math.sign(Math.sin(b))),
  };
}
