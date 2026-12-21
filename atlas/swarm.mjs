// Project Genesis 03 / Strength in numbers.
// Adds one heritable gene, flock, to the ecology in public/world.mjs and asks
// whether schooling evolves under sustained predation. Five leviathans, which
// neither evolve nor reproduce, patrol the treatment pool. The control pool is
// identical except that it has no leviathans. Evolved hunters exist in both.
import { World, W, H, LIMIT } from "../public/world.mjs";

export const HUNT = 0.72;
export const START = 0.3; // founders draw flock uniformly from [0, START)
export const END = 10000;
// Frozen after tuning on development seeds 900-915. See docs/SWARM.md.
export const RULES = { cost: 0.01, radius: 50, crowd: 1, rest: 40, stride: 2.6 };
export const PACK = 5;
const clamp = (x) => Math.max(0, Math.min(1, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class SwarmWorld extends World {
  constructor(seed, { leviathans = PACK, mutation = 16, rules = RULES } = {}) {
    super(seed, 55, mutation);
    this.rules = rules;
    this.escapes = this.bites = 0;
    for (const c of this.cells) c.dna.flock = this.random() * START;
    this.leviathans = Array.from({ length: leviathans }, () => ({
      ...this.point(),
      angle: this.random() * Math.PI * 2,
      rest: 0,
    }));
    this.history = [];
    this.trace();
  }

  spawn(parent) {
    super.spawn(parent);
    if (!parent) return;
    const c = this.cells.at(-1);
    let value = parent.dna.flock;
    if (this.random() * 100 < this.mutation) {
      const next = clamp(value + (this.random() - 0.5) * 0.36);
      if (next !== value) this.mutations++;
      value = next;
    }
    c.dna.flock = value;
  }

  // Same targeting, feeding, movement and costs as World.move, plus a
  // schooling turn and a confusion check before a kill.
  move(c) {
    const { speed, sense, size, diet, flock } = c.dna;
    const hunter = diet > HUNT;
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
        if (p.energy <= 0 || p.dna.size + 0.16 >= size) continue;
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < best) {
          best = d;
          target = p;
          prey = true;
        }
      }
    }
    if (target) {
      const delta = Math.atan2(target.y - c.y, target.x - c.x) - c.angle;
      c.angle += 0.42 * wrap(delta);
      if (best < (6 + 6 * size) ** 2) {
        if (prey) {
          if (this.random() < this.shelter(target)) {
            this.escapes++;
            c.energy -= 2;
          } else {
            c.energy += Math.min(48, target.energy * 0.72);
            target.energy = 0;
            this.kills++;
          }
        } else {
          c.energy += hunter ? 6 : 16;
          this.food.splice(index, 1);
        }
      }
    }
    // Schooling: align with, approach and keep clear of neighbours of the
    // same feeding mode inside the sensory radius. Flock sets the turn rate.
    if (flock > 0) {
      let ax = 0,
        ay = 0,
        cx = 0,
        cy = 0,
        sx = 0,
        sy = 0,
        n = 0;
      for (const o of this.cells) {
        if (o === c || o.energy <= 0 || o.dna.diet > HUNT !== hunter) continue;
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
    c.energy -=
      0.048 + 0.085 * speed ** 2 + 0.042 * sense + 0.052 * size + this.rules.cost * flock;
    if (++c.age >= 1800) c.energy = 0;
  }

  // Confusion effect: a schooling target among grazers is harder to single
  // out. A lone cell, or one that does not school, has no protection. With
  // flock f and n grazers within RULES.radius, escape odds are f(1 - 1/(1+n)).
  shelter(target) {
    let n = 0;
    for (const o of this.cells) {
      if (o === target || o.energy <= 0 || o.dna.diet > HUNT) continue;
      if ((o.x - target.x) ** 2 + (o.y - target.y) ** 2 < this.rules.radius ** 2) n++;
    }
    return target.dna.flock * (1 - 1 / (1 + this.rules.crowd * n));
  }

  // A leviathan chases the nearest cell within 160 units. After each kill it
  // drifts slowly for RULES.rest ticks. Leviathans never die and never divide.
  patrol() {
    for (const L of this.leviathans) {
      let best = 160 ** 2,
        target;
      if (L.rest > 0) L.rest--;
      else
        for (const c of this.cells) {
          if (c.energy <= 0) continue;
          const d = (c.x - L.x) ** 2 + (c.y - L.y) ** 2;
          if (d < best) {
            best = d;
            target = c;
          }
        }
      if (target) {
        L.angle += 0.3 * wrap(Math.atan2(target.y - L.y, target.x - L.x) - L.angle);
        if (best < 100) {
          if (this.random() < this.shelter(target)) this.escapes++;
          else {
            target.energy = 0;
            this.bites++;
            L.rest = this.rules.rest;
          }
        }
      }
      L.angle += (this.random() - 0.5) * (target ? 0.06 : 0.3);
      const stride = L.rest ? 0.8 : this.rules.stride;
      L.x += Math.cos(L.angle) * stride;
      L.y += Math.sin(L.angle) * stride;
      if (L.x < 0 || L.x > W) L.angle = Math.PI - L.angle;
      if (L.y < 0 || L.y > H) L.angle = -L.angle;
      L.x = Math.min(W, Math.max(0, L.x));
      L.y = Math.min(H, Math.max(0, L.y));
    }
  }

  step() {
    this.patrol();
    super.step();
    if (this.tick % 100 === 0) this.trace();
  }

  sample() {} // World.sample keeps a rolling window; trace keeps everything.

  // Polarization: mean alignment of each grazer with grazers inside 40 units.
  trace() {
    const grazers = this.cells.filter((c) => c.dna.diet <= HUNT);
    const hunters = this.cells.length - grazers.length;
    let order = 0,
      scored = 0,
      gap = 0;
    for (const c of grazers) {
      let s = 0,
        n = 0,
        nearest = Infinity;
      for (const o of grazers) {
        if (o === c) continue;
        const d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2;
        nearest = Math.min(nearest, d);
        if (d < 1600) {
          s += Math.cos(o.angle - c.angle);
          n++;
        }
      }
      if (n) {
        order += s / n;
        scored++;
      }
      if (nearest < Infinity) gap += Math.sqrt(nearest);
    }
    const mean = (list) =>
      list.length ? list.reduce((s, c) => s + c.dna.flock, 0) / list.length : null;
    const round = (x) => (x === null ? null : +x.toFixed(4));
    this.history.push({
      tick: this.tick,
      alive: this.cells.length,
      grazers: grazers.length,
      hunters,
      flock: round(mean(grazers)),
      hunterFlock: round(mean(this.cells.filter((c) => c.dna.diet > HUNT))),
      order: round(scored ? order / scored : null),
      grouped: round(grazers.length ? scored / grazers.length : null),
      gap: round(grazers.length > 1 ? gap / grazers.length : null),
      kills: this.kills,
      bites: this.bites,
      escapes: this.escapes,
    });
  }

  report() {
    const last = this.history.at(-1);
    return {
      seed: this.seed,
      leviathans: this.leviathans.length,
      ...last,
      births: this.serial - 64,
      depth: Math.max(0, ...this.cells.map((c) => c.generation)),
    };
  }
}

export function run(seed, leviathans, observe, rules = RULES) {
  const w = new SwarmWorld(seed, { leviathans, rules });
  while (w.tick < END) {
    w.step();
    observe?.(w);
  }
  return w;
}

export { LIMIT };

// Panels: development seeds were used to choose RULES. The first held-out
// panel was run once with RULES frozen. The extended panel was added after the
// first panel came back inconclusive. All three are published.
export const PANELS = {
  development: [900, 916],
  first: [734, 750],
  extended: [1000, 1064],
};

// node atlas/swarm.mjs            -> evidence/swarm.json + evidence/swarm-course.json
// node atlas/swarm.mjs --live 734 -> endless treatment world, one line per second
if (import.meta.url === `file://${process.argv[1]}`) {
  const { writeFileSync } = await import("node:fs");
  if (process.argv[2] === "--live") {
    const w = new SwarmWorld(Number(process.argv[3] ?? 734));
    setInterval(() => {
      for (let i = 0; i < 100; i++) w.step();
      console.log(JSON.stringify(w.history.at(-1)));
    }, 1000);
  } else {
    const runs = [],
      course = {};
    for (const [panel, [a, b]] of Object.entries(PANELS))
      for (let seed = a; seed < b; seed++)
        for (const n of [PACK, 0]) {
          const w = run(seed, n);
          runs.push({ panel, ...w.report() });
          if (panel !== "development")
            course[seed + (n ? "/leviathans" : "/control")] = w.history
              .filter((h) => h.tick % 250 === 0)
              .map((h) => [h.tick, h.flock, h.order, h.grazers, h.hunters, h.bites]);
        }
    writeFileSync(
      "evidence/swarm.json",
      JSON.stringify({ rules: RULES, start: START, pack: PACK, panels: PANELS, runs }, null, 1) + "\n",
    );
    writeFileSync(
      "evidence/swarm-course.json",
      JSON.stringify({ columns: ["tick", "flock", "order", "grazers", "hunters", "bites"], course }) + "\n",
    );
  }
}
