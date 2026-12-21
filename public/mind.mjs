// Project Genesis 05 / Minds.
// Cells no longer follow a steering rule. Each carries a small neural network
// whose 80 weights are its genome. The network sees the nearest food, the
// nearest leviathan and the nearest neighbour, and decides how to turn and how
// hard to swim. Nothing in this file tells a cell to approach food or to flee.
import { W, H } from "./world.mjs";

export const IN = 11, HID = 6, OUT = 2;
export const GENES = IN * HID + (HID + 1) * OUT; // 80
export const EYE = 120, LIMIT = 160;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// One forward pass. x: Float64Array(IN). Returns [turn in -1..1, thrust in 0..1].
export function think(w, x) {
  let o0 = w[IN * HID + HID * OUT], o1 = w[IN * HID + HID * OUT + 1];
  for (let h = 0; h < HID; h++) {
    let s = 0;
    for (let i = 0; i < IN; i++) s += w[h * IN + i] * x[i];
    const a = Math.tanh(s);
    o0 += w[IN * HID + h * OUT] * a;
    o1 += w[IN * HID + h * OUT + 1] * a;
  }
  return [Math.tanh(o0), 1 / (1 + Math.exp(-o1))];
}

export class MindWorld {
  constructor(seed, { leviathans = 4, rain = 70, mutation = 0.1, step = 0.3, arena = false } = {}) {
    this.arena = arena; // arena: no feeding, hunger, ageing or birth; only pursuit
    this.seed = this.state = seed >>> 0;
    Object.assign(this, { rain, mutation, sigma: step, tick: 0, serial: 0, deaths: 0, bites: 0, eaten: 0 });
    this.food = Array.from({ length: 320 }, () => this.point());
    this.cells = [];
    for (let i = 0; i < 64; i++) {
      const brain = new Float64Array(GENES);
      for (let k = 0; k < GENES; k++) brain[k] = (this.random() * 2 - 1) * 0.6;
      this.cells.push({ id: ++this.serial, family: this.serial, generation: 0, ...this.point(), angle: this.random() * 2 * Math.PI, age: 0, energy: 65, brain });
    }
    this.leviathans = Array.from({ length: leviathans }, () => ({ ...this.point(), angle: this.random() * 2 * Math.PI, rest: 0 }));
    this.x = new Float64Array(IN);
    this.genes = GENES;
  }
  random() {
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0;
    return this.state / 4294967296;
  }
  gauss() {
    return Math.sqrt(-2 * Math.log(this.random() + 1e-12)) * Math.cos(2 * Math.PI * this.random());
  }
  point() {
    return { x: this.random() * W, y: this.random() * H };
  }

  // What a cell perceives: bearing as sine and cosine, and closeness 0..1.
  sense(c) {
    const x = this.x;
    x.fill(0);
    x[0] = 1;
    let best = EYE * EYE, target = -1;
    for (let i = 0; i < this.food.length; i++) {
      const f = this.food[i], d = (f.x - c.x) ** 2 + (f.y - c.y) ** 2;
      if (d < best) { best = d; target = i; }
    }
    if (target >= 0) {
      const f = this.food[target], b = wrap(Math.atan2(f.y - c.y, f.x - c.x) - c.angle);
      x[1] = Math.sin(b); x[2] = Math.cos(b); x[3] = 1 - Math.sqrt(best) / EYE;
    }
    let lb = EYE * EYE, lev = null;
    for (const L of this.leviathans) {
      const d = (L.x - c.x) ** 2 + (L.y - c.y) ** 2;
      if (d < lb) { lb = d; lev = L; }
    }
    if (lev) {
      const b = wrap(Math.atan2(lev.y - c.y, lev.x - c.x) - c.angle);
      x[4] = Math.sin(b); x[5] = Math.cos(b); x[6] = 1 - Math.sqrt(lb) / EYE;
    }
    let nb = EYE * EYE, near = null;
    for (const o of this.cells) {
      if (o === c || o.energy <= 0) continue;
      const d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2;
      if (d < nb) { nb = d; near = o; }
    }
    if (near) {
      const b = wrap(Math.atan2(near.y - c.y, near.x - c.x) - c.angle);
      x[7] = Math.sin(b); x[8] = Math.cos(b); x[9] = 1 - Math.sqrt(nb) / EYE;
    }
    x[10] = Math.min(1, c.energy / 110);
    return { target, reach: best, near };
  }

  // One cell's tick: perceive, think, move, eat, pay.
  act(c) {
    const { target, reach } = this.sense(c);
    const [turn, thrust] = think(c.brain, this.x);
    c.angle += 0.5 * turn + (this.random() - 0.5) * 0.1;
    const stride = 0.5 + 1.9 * thrust;
    c.x += Math.cos(c.angle) * stride; c.y += Math.sin(c.angle) * stride;
    if (c.x < 0 || c.x > W) c.angle = Math.PI - c.angle;
    if (c.y < 0 || c.y > H) c.angle = -c.angle;
    c.x = Math.min(W, Math.max(0, c.x)); c.y = Math.min(H, Math.max(0, c.y));
    if (this.arena) return;
    if (target >= 0 && reach < 64) { c.energy += 16; this.food.splice(target, 1); this.eaten++; }
    c.energy -= 0.04 + 0.09 * thrust * thrust;
    if (++c.age >= 2000) c.energy = 0;
  }

  settle() {}

  step() {
    this.tick++;
    for (const L of this.leviathans) {
      let best = 160 ** 2, prey = null;
      if (L.rest > 0) L.rest--;
      else for (const c of this.cells) {
        if (c.energy <= 0) continue;
        const d = (c.x - L.x) ** 2 + (c.y - L.y) ** 2;
        if (d < best) { best = d; prey = c; }
      }
      if (prey) {
        L.angle += 0.3 * wrap(Math.atan2(prey.y - L.y, prey.x - L.x) - L.angle);
        if (best < 100) { prey.energy = 0; this.bites++; L.rest = 40; }
      }
      L.angle += (this.random() - 0.5) * (prey ? 0.06 : 0.3);
      const stride = L.rest ? 0.8 : 2.1;
      L.x += Math.cos(L.angle) * stride; L.y += Math.sin(L.angle) * stride;
      if (L.x < 0 || L.x > W) L.angle = Math.PI - L.angle;
      if (L.y < 0 || L.y > H) L.angle = -L.angle;
      L.x = Math.min(W, Math.max(0, L.x)); L.y = Math.min(H, Math.max(0, L.y));
    }
    if (!this.arena && this.food.length < 450 && this.random() * 100 < this.rain) this.food.push(this.point());
    for (const c of this.cells) if (c.energy > 0) this.act(c);
    this.settle();
    const before = this.cells.length;
    this.cells = this.cells.filter((c) => c.energy > 0);
    this.deaths += before - this.cells.length;
    if (!this.arena) for (const p of this.cells.slice()) {
      if (p.energy < 110 || this.cells.length >= LIMIT) continue;
      const brain = Float64Array.from(p.brain);
      for (let k = 0; k < this.genes; k++) if (this.random() < this.mutation) brain[k] += this.gauss() * this.sigma;
      p.energy /= 2;
      this.cells.push({ id: ++this.serial, family: p.family, generation: p.generation + 1, x: p.x, y: p.y, angle: this.random() * 2 * Math.PI, age: 0, energy: p.energy, brain });
    }
  }
}

// Probing a brain in the dark: show it one thing at a time and read its turn.
// A positive score means it turns toward the thing, a negative one away.
// +1: always turns fully toward. -1: always turns fully away. 0: no preference.
export function probe(brain, channel, closeness = 0.7) {
  const x = new Float64Array(IN);
  let s = 0, n = 0;
  const curve = [];
  for (let k = 0; k < 36; k++) {
    const b = -Math.PI + ((k + 0.5) * 2 * Math.PI) / 36;
    x.fill(0); x[0] = 1; x[10] = 0.5;
    x[channel] = Math.sin(b); x[channel + 1] = Math.cos(b); x[channel + 2] = closeness;
    const [turn] = think(brain, x);
    curve.push(turn);
    s += turn * Math.sign(Math.sin(b)); n++;
  }
  return { score: s / n, curve };
}
export const FOOD = 1, LEVIATHAN = 4, NEIGHBOUR = 7;
