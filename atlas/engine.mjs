import { World, W, H } from "../public/world.mjs";

// A non-cryptographic integer mixer for reproducible simulation draws.
function mix(n) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}
const unit = (n) => mix(n) / 4294967296;
export const END = 5000;

export class PairWorld extends World {
  constructor(seed, missing = -1) {
    super(seed);
    if (
      !Number.isInteger(missing) ||
      missing < -1 ||
      missing >= this.food.length
    )
      throw new RangeError("Particle must be -1 or 0..319");
    this.missing = missing;
    if (missing !== -1) this.food.splice(missing, 1);
    // The base constructor generates identical founders before any intervention.
    for (const c of this.cells) {
      c.key = mix(c.id ^ this.seed);
      c.children = 0;
    }
  }

  // Reset the noise source for each local action. Array positions and global
  // birth serials may differ across branches and must never address noise.
  move(cell) {
    this.state = mix(cell.key ^ Math.imul(this.tick, 0x9e3779b1));
    super.move(cell);
  }

  spawn(parent) {
    if (!parent) return super.spawn();
    const key = mix(parent.key + Math.imul(++parent.children, 0x85ebca6b));
    this.state = mix(key ^ 0x192f857a);
    super.spawn(parent);
    Object.assign(this.cells.at(-1), { key, children: 0 });
  }

  // World.step draws the admission variate before any cell moves.
  step() {
    this.state = mix(
      this.seed ^ Math.imul(this.tick + 1, 0x27d4eb2d) ^ 0x3c6ef372,
    );
    super.step();
  }

  point() {
    if (!this.tick) return super.point();
    const k = mix(this.seed + Math.imul(this.tick, 0x165667b1));
    return { x: W * unit(k ^ 0x5ab1), y: H * unit(k ^ 0xbe21) };
  }

  counts() {
    const bins = Array(64).fill(0);
    for (const cell of this.cells) bins[cell.family - 1]++;
    return bins;
  }
}

export function endpoint(counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  const top = Math.max(...counts);
  const leaders = counts.flatMap((v, i) => (v === top && v ? [i + 1] : []));
  return { n, leaders, families: counts.filter(Boolean).length };
}

export function compare(a, b) {
  const left = endpoint(a),
    right = endpoint(b);
  const decisive = left.leaders.length === 1 && right.leaders.length === 1;
  let tv = null;
  if (left.n && right.n) {
    tv =
      a.reduce((s, v, i) => s + Math.abs(v / left.n - b[i] / right.n), 0) / 2;
  }
  return {
    flip: decisive ? left.leaders[0] !== right.leaders[0] : null,
    tv: tv === null ? null : +tv.toFixed(8),
  };
}

export function simulate(seed, missing = -1, observe) {
  const w = new PairWorld(seed, missing);
  observe?.(w);
  while (w.tick < END) {
    w.step();
    observe?.(w);
  }
  return w.counts();
}
