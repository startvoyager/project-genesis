// A universe whose physical constants are data.
// With LAWS at their defaults this class reproduces atlas/swarm.mjs draw for
// draw (see test/creation.test.mjs). A creator, human or model, changes the
// constants; the organisms and the update order stay the same.
import { SwarmWorld, START } from "../atlas/swarm.mjs";
import { W, H, LIMIT, traits } from "../public/world.mjs";

// name: [default, min, max, meaning]
export const LAWS = {
  rain: [55, 5, 100, "percent chance per tick that one food particle appears"],
  foodCap: [450, 100, 900, "food particles the pool can hold"],
  foodEnergy: [16, 4, 40, "energy a grazer gains from one particle"],
  hunterFoodEnergy: [6, 0, 40, "energy a hunter gains from one particle"],
  huntThreshold: [0.72, 0.3, 0.95, "diet above which a cell may hunt"],
  sizeAdvantage: [0.16, 0, 0.5, "size margin a hunter needs over its prey"],
  preyYield: [0.72, 0.1, 1, "share of the prey's energy the hunter keeps"],
  preyCap: [48, 10, 120, "most energy one kill can give"],
  costBase: [0.048, 0.01, 0.12, "energy every cell pays per tick"],
  costSpeed: [0.085, 0, 0.3, "extra cost per tick, times speed squared"],
  costSense: [0.042, 0, 0.15, "extra cost per tick, times sense"],
  costSize: [0.052, 0, 0.15, "extra cost per tick, times size"],
  costFlock: [0.01, 0, 0.08, "extra cost per tick, times flock"],
  divideAt: [110, 70, 200, "energy at which a cell divides"],
  lifespan: [1800, 400, 6000, "ticks before a cell dies of age"],
  mutationRate: [16, 0, 60, "percent chance that a gene changes at birth"],
  mutationStep: [0.36, 0.02, 0.8, "full width of one mutation"],
  flockStart: [0.3, 0, 1, "founders draw flock from zero to this"],
  leviathans: [5, 0, 8, "immortal predators in the pool"],
  leviathanStride: [2.6, 1, 3.2, "distance a leviathan covers per tick"],
  leviathanRest: [40, 0, 300, "ticks a leviathan drifts after a kill"],
  shelterRadius: [50, 10, 120, "distance within which neighbours confuse a predator"],
  crowd: [1, 0, 4, "how quickly extra neighbours add protection"],
};
export const INTEGER = new Set(["foodCap", "lifespan", "leviathans", "leviathanRest"]);
export const defaults = () => Object.fromEntries(Object.entries(LAWS).map(([k, v]) => [k, v[0]]));

// Reject anything that is not a complete, in-range set of numbers.
export function validate(laws) {
  const errors = [];
  if (!laws || typeof laws !== "object" || Array.isArray(laws)) return ["laws must be an object"];
  for (const key of Object.keys(laws)) if (!(key in LAWS)) errors.push(`unknown law ${key}`);
  for (const [key, [, min, max]] of Object.entries(LAWS)) {
    const v = laws[key];
    if (typeof v !== "number" || !Number.isFinite(v)) errors.push(`${key} must be a number`);
    else if (v < min || v > max) errors.push(`${key} must lie in [${min}, ${max}]`);
    else if (INTEGER.has(key) && !Number.isInteger(v)) errors.push(`${key} must be an integer`);
  }
  return errors;
}

const clamp = (x) => Math.max(0, Math.min(1, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Universe extends SwarmWorld {
  constructor(seed, laws = defaults()) {
    const errors = validate(laws);
    if (errors.length) throw new RangeError(errors.join("; "));
    super(seed, {
      leviathans: laws.leviathans,
      mutation: laws.mutationRate,
      rules: { cost: laws.costFlock, radius: laws.shelterRadius, crowd: laws.crowd, rest: laws.leviathanRest, stride: laws.leviathanStride },
    });
    this.laws = { ...laws };
    this.rain = laws.rain;
    for (const c of this.cells) c.dna.flock = (c.dna.flock / START) * laws.flockStart;
    this.history = [];
    this.trace();
  }

  hunts(c) {
    return c.dna.diet > (this.laws?.huntThreshold ?? 0.72);
  }

  spawn(parent) {
    if (!parent) return super.spawn();
    const L = this.laws;
    const id = ++this.serial;
    const cell = {
      id,
      parent: parent.id,
      family: parent.family,
      generation: parent.generation + 1,
      x: parent.x,
      y: parent.y,
      angle: this.random() * Math.PI * 2,
      age: 0,
      energy: parent.energy / 2,
      dna: {},
    };
    for (const key of [...traits, "flock"]) {
      if (key === "flock") {
        parent.energy /= 2;
        this.cells.push(cell);
      }
      let value = parent.dna[key];
      if (this.random() * 100 < L.mutationRate) {
        const next = clamp(value + (this.random() - 0.5) * L.mutationStep);
        if (next !== value) this.mutations++;
        value = next;
      }
      cell.dna[key] = value;
    }
  }

  move(c) {
    const L = this.laws;
    const { speed, sense, size, diet, flock } = c.dna;
    const hunter = diet > L.huntThreshold;
    const reach = (28 + 80 * sense) ** 2;
    let best = reach,
      target,
      prey = false,
      index;
    for (let i = 0; i < this.food.length; i++) {
      const f = this.food[i];
      const d = (f.x - c.x) ** 2 + (f.y - c.y) ** 2;
      if (d < best) {
        best = d;
        target = f;
        index = i;
      }
    }
    if (hunter) {
      for (const p of this.cells) {
        if (p.energy <= 0 || p.dna.size + L.sizeAdvantage >= size) continue;
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < best) {
          best = d;
          target = p;
          prey = true;
        }
      }
    }
    if (target) {
      c.angle += 0.42 * wrap(Math.atan2(target.y - c.y, target.x - c.x) - c.angle);
      if (best < (6 + 6 * size) ** 2) {
        if (prey) {
          if (this.random() < this.shelter(target)) {
            this.escapes++;
            c.energy -= 2;
          } else {
            c.energy += Math.min(L.preyCap, target.energy * L.preyYield);
            target.energy = 0;
            this.kills++;
          }
        } else {
          c.energy += hunter ? L.hunterFoodEnergy : L.foodEnergy;
          this.food.splice(index, 1);
        }
      }
    }
    if (flock > 0) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
      for (const o of this.cells) {
        if (o === c || o.energy <= 0 || o.dna.diet > L.huntThreshold !== hunter) continue;
        const dx = o.x - c.x,
          dy = o.y - c.y,
          d = dx * dx + dy * dy;
        if (d > reach) continue;
        ax += Math.cos(o.angle);
        ay += Math.sin(o.angle);
        cx += dx;
        cy += dy;
        if (d < 100) {
          sx -= dx;
          sy -= dy;
        }
        n++;
      }
      if (n) {
        const span = Math.sqrt(reach);
        const gx = ax / n + (0.6 * cx) / n / span + (0.8 * sx) / 10;
        const gy = ay / n + (0.6 * cy) / n / span + (0.8 * sy) / 10;
        if (gx || gy) c.angle += 0.5 * flock * wrap(Math.atan2(gy, gx) - c.angle);
      }
    }
    c.angle += (this.random() - 0.5) * (target ? 0.08 : 0.46);
    const stride = 0.67 + 1.65 * speed;
    c.x += Math.cos(c.angle) * stride;
    c.y += Math.sin(c.angle) * stride;
    if (c.x < 0 || c.x > W) c.angle = Math.PI - c.angle;
    if (c.y < 0 || c.y > H) c.angle = -c.angle;
    c.x = Math.min(W, Math.max(0, c.x));
    c.y = Math.min(H, Math.max(0, c.y));
    c.energy -= L.costBase + L.costSpeed * speed ** 2 + L.costSense * sense + L.costSize * size + L.costFlock * flock;
    if (++c.age >= L.lifespan) c.energy = 0;
  }

  shelter(target) {
    const L = this.laws;
    let n = 0;
    for (const o of this.cells) {
      if (o === target || o.energy <= 0 || o.dna.diet > L.huntThreshold) continue;
      if ((o.x - target.x) ** 2 + (o.y - target.y) ** 2 < L.shelterRadius ** 2) n++;
    }
    return target.dna.flock * (1 - 1 / (1 + L.crowd * n));
  }

  step() {
    const L = this.laws;
    this.patrol();
    this.tick++;
    if (this.food.length < L.foodCap && this.random() * 100 < L.rain) this.food.push(this.point());
    for (const c of this.cells) if (c.energy > 0) this.move(c);
    const before = this.cells.length;
    this.cells = this.cells.filter((c) => c.energy > 0);
    this.deaths += before - this.cells.length;
    this.cells.slice().forEach((c) => {
      if (c.energy >= L.divideAt && this.cells.length < LIMIT) this.spawn(c);
    });
    if (this.tick % 100 === 0) this.trace();
  }

  // Vital signs, sampled every 100 ticks.
  trace() {
    const grazers = this.cells.filter((c) => !this.hunts(c));
    let order = 0,
      scored = 0;
    for (const c of grazers) {
      let s = 0,
        n = 0;
      for (const o of grazers) {
        if (o === c || (o.x - c.x) ** 2 + (o.y - c.y) ** 2 >= 1600) continue;
        s += Math.cos(o.angle - c.angle);
        n++;
      }
      if (n) {
        order += s / n;
        scored++;
      }
    }
    const fam = new Map();
    for (const c of this.cells) fam.set(c.family, (fam.get(c.family) ?? 0) + 1);
    const n = this.cells.length;
    let simpson = 0;
    for (const v of fam.values()) simpson += (v / n) ** 2;
    let spread = 0;
    for (const g of [...traits, "flock"]) {
      const m = this.cells.reduce((s, c) => s + c.dna[g], 0) / (n || 1);
      spread += Math.sqrt(this.cells.reduce((s, c) => s + (c.dna[g] - m) ** 2, 0) / (n || 1));
    }
    this.history.push({
      tick: this.tick,
      alive: n,
      hunters: n - grazers.length,
      families: n ? 1 / simpson : 0,
      spread: n ? spread / 5 : 0,
      school: grazers.length ? (Math.max(0, scored ? order / scored : 0) * scored) / grazers.length : 0,
      depth: Math.max(0, ...this.cells.map((c) => c.generation)),
    });
  }
}
