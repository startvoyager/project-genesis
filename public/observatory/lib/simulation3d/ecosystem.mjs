// A spatial ecosystem: bodies with genomes living inside a built world.
// Runs unchanged in Node and in the browser observatory.
//
// Programmed: perception, the form of five steering terms, physics, energy
// accounting, contact feeding, inheritance and mutation.
// Not programmed: the sign and size of any steering weight, which body wins,
// who hunts, how many survive.
import { mulberry } from "../worlds/random.mjs";
import { sample } from "../worlds/terrain.mjs";
import { mutate, random } from "../morphogenesis/genome.mjs";
import { phenotype } from "../morphogenesis/phenotype.mjs";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const DEFAULTS = { mutationRate: 0.12, mutationStep: 0.1, lifespan: 2600, handling: 60, steering: null, foundersRange: {}, chase: 1.08 };

export class Ecosystem {
  constructor(world, seed, options = {}) {
    this.world = world; this.c = world.config; this.o = { ...DEFAULTS, ...options };
    this.rand = mulberry(seed); this.seed = seed;
    this.half = world.size / 2; this.tick = 0; this.serial = 0;
    this.cells = []; this.food = []; this.births = []; this.wardens = [];
    this.ledger = { harvested: 0, transferred: 0, wasted: 0, metabolised: 0, buried: 0, kills: 0, births: 0, starved: 0, aged: 0, firstKill: null };
    for (let i = 0; i < this.c.resources.cap * 0.6; i++) this.sprout();
    const founders = this.o.founders ?? Array.from({ length: this.c.ecology.founders }, () => random(this.rand, this.o.foundersRange));
    for (const g of founders) this.birth(g, null);
    // Wardens: optional predators that do not eat, age or evolve.
    for (let i = 0; i < (this.o.wardens ?? 0); i++) this.wardens.push({ ...this.place(), vx: 0, vy: 0, vz: 0, rest: 0, caught: 0 });
  }
  ground(x, y) { return sample(this.world.height, this.world.n, this.world.size, x, y); }
  wet(x, y) { return sample(this.world.water, this.world.n, this.world.size, x, y) - this.ground(x, y); }
  place() {
    const r = this.rand, x = (r() * 2 - 1) * this.half * 0.92, y = (r() * 2 - 1) * this.half * 0.92, g = this.ground(x, y);
    return { x, y, z: this.c.habitat === "walk" ? g : g + 1 + r() * Math.max(1, this.c.ceiling - g - 2) };
  }
  // Where a food particle appears is the world's resource field.
  sprout() {
    const r = this.rand, R = this.c.resources, H = this.half * 0.96;
    let x = (r() * 2 - 1) * H, y = (r() * 2 - 1) * H, z;
    if (this.c.habitat === "swim") {
      const vents = this.world.landmarks;
      if (vents.length && r() < R.ventShare) { const v = vents[(r() * vents.length) | 0]; x = clamp(v.x + r.gauss() * R.ventSpread, -H, H); y = clamp(v.y + r.gauss() * R.ventSpread, -H, H); z = v.z + v.height + Math.abs(r.gauss()) * R.ventSpread; }
      else z = this.c.ceiling * (1 - r() ** 2 * 0.9); // marine snow, densest near the top
      z = clamp(z, this.ground(x, y) + 0.4, this.c.ceiling);
    } else if (this.c.habitat === "walk") {
      // Plants need moisture: rejection-sample the fertility map, avoid open water.
      for (let k = 0; k < 24; k++) { const f = sample(this.world.fertile, this.world.n, this.world.size, x, y); const slope = Math.abs(this.ground(x + 0.6, y) - this.ground(x - 0.6, y)) + Math.abs(this.ground(x, y + 0.6) - this.ground(x, y - 0.6)); if (this.wet(x, y) < 0.15 && slope < 1.3 && r() < 0.05 + R.fertility * f) break; x = (r() * 2 - 1) * H; y = (r() * 2 - 1) * H; }
      z = this.ground(x, y) + 0.2;
    } else z = Math.min(this.c.ceiling, this.ground(x, y) + Math.max(0.3, R.sporeHeight + r.gauss() * R.sporeSpread));
    this.food.push({ x, y, z });
  }
  birth(genome, parent) {
    const p = phenotype(genome, this.c.physics, this.c.habitat);
    const at = parent ? { x: parent.x, y: parent.y, z: parent.z } : this.place(), a = this.rand() * 2 * Math.PI;
    const cell = { id: ++this.serial, parent: parent?.id ?? 0, family: parent?.family ?? this.serial, generation: parent ? parent.generation + 1 : 0, born: this.tick,
      ...at, vx: Math.cos(a) * 0.2, vy: Math.sin(a) * 0.2, vz: 0, age: 0, rest: 0, energy: parent ? parent.energy : 60 + 20 * p.mass, genome, p };
    this.cells.push(cell);
    if (this.o.journal) this.births.push({ id: cell.id, parent: cell.parent, family: cell.family, generation: cell.generation, tick: this.tick, genome });
    return cell;
  }
  edible(a, b) { return a.p.hunter && a !== b && b.energy > 0 && a.p.bite * Math.sqrt(a.p.mass) > (0.24 + b.p.guard) * Math.sqrt(b.p.mass) * 0.62 && b.p.mass < a.p.mass * 1.6; }

  step() {
    const { c, o, rand, half, cells, food } = this, swim = c.habitat === "swim", walk = c.habitat === "walk", glide = c.habitat === "glide";
    this.tick++;
    for (let q = c.resources.rate; q > 0; q--) if (food.length < c.resources.cap && rand() < q) this.sprout();
    for (const w of this.wardens) this.patrol(w);
    for (const a of cells) {
      if (a.energy <= 0) continue;
      const g = a.genome, p = a.p, depth = swim ? clamp((a.z) / c.ceiling, 0, 1) : 1;
      // Dark water shortens sight unless the animal carries its own light.
      const sight = p.sense * (1 - c.physics.darkness * (1 - depth) * (1 - 0.7 * g.glow)), s2 = sight * sight;
      let bf = s2, meal = -1, prey = null, bt = s2, threat = null;
      for (let i = 0; i < food.length; i++) { const f = food[i], d = (f.x - a.x) ** 2 + (f.y - a.y) ** 2 + (f.z - a.z) ** 2; if (d < bf) { bf = d; meal = i; } }
      bf *= p.hunter ? 0.35 : 1;   // a hunter prefers prey unless plants are much closer
      let n = 0, ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, sx = 0, sy = 0, sz = 0, bp = s2;
      for (const b of cells) {
        if (b === a || b.energy <= 0) continue;
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = dx * dx + dy * dy + dz * dz;
        if (d > s2) continue;
        if (d < bp && a.rest <= 0 && this.edible(a, b)) { bp = d; prey = b; }
        if (d < bt && this.edible(b, a)) { bt = d; threat = b; }
        if (b.p.hunter !== p.hunter) continue;
        const l = Math.hypot(b.vx, b.vy, b.vz) || 1;
        n++; ax += b.vx / l; ay += b.vy / l; az += b.vz / l; cx += dx; cy += dy; cz += dz;
        if (d < 5) { sx -= dx / (d + 0.1); sy -= dy / (d + 0.1); sz -= dz / (d + 0.1); }
      }
      for (const w of this.wardens) { const d = (w.x - a.x) ** 2 + (w.y - a.y) ** 2 + (w.z - a.z) ** 2; if (d < bt) { bt = d; threat = w; } }
      const w = o.steering ?? g;
      let ux = 0, uy = 0, uz = 0;
      const pull = (x, y, z, k) => { const l = Math.hypot(x, y, z); if (l > 1e-6) { ux += (k * x) / l; uy += (k * y) / l; uz += (k * z) / l; } };
      const goal = prey && bp < bf / (p.hunter ? 0.35 : 1) * 3 ? prey : meal >= 0 ? food[meal] : null;
      if (goal) pull(goal.x - a.x, goal.y - a.y, goal.z - a.z, w.wFood);
      if (threat) pull(a.x - threat.x, a.y - threat.y, a.z - threat.z, 1.6 * w.wFlee * (1.2 - Math.sqrt(bt) / sight));
      if (n) { pull(ax, ay, az, 0.7 * w.wAlign); pull(cx, cy, cz, 0.6 * w.wCohere); pull(sx, sy, sz, 0.8 * w.wSpace); }
      ux += rand.gauss() * 0.22; uy += rand.gauss() * 0.22; uz += rand.gauss() * 0.14;
      // Turn toward the intention, keep some of the old heading.
      const drive = Math.min(1, Math.hypot(ux, uy, uz)), l = Math.hypot(ux, uy, uz) || 1, turn = 0.22, slow = a.rest > 0 ? 0.5 : 1;
      const speed = p.speed * 0.42 * (0.45 + 0.55 * drive) * slow;
      a.vx += turn * ((ux / l) * speed - a.vx); a.vy += turn * ((uy / l) * speed - a.vy); a.vz += turn * ((uz / l) * speed - a.vz);
      let work = Math.hypot(a.vx, a.vy, a.vz) ** 2 * 0.55 * (0.4 + p.mass), move = 1;
      const x0 = a.x, y0 = a.y, z0 = a.z;
      if (walk) { if (this.wet(a.x, a.y) > 0.3) move = 0.45; }
      a.x += a.vx * move; a.y += a.vy * move;
      if (a.x < -half || a.x > half) { a.vx = -a.vx; a.x = clamp(a.x, -half, half); }
      if (a.y < -half || a.y > half) { a.vy = -a.vy; a.y = clamp(a.y, -half, half); }
      let floor = this.ground(a.x, a.y);
      if (walk) {
        // A face too steep to climb: slide along it, or turn back.
        const steep = () => floor - z0 > 1.8 * (Math.hypot(a.x - x0, a.y - y0) + 1e-6);
        const [x1, y1] = [a.x, a.y];
        for (const [x, y] of [[x1, y0], [x0, y1], [x0, y0]]) { if (!steep()) break; a.x = x; a.y = y; floor = this.ground(x, y); if (x === x0 && y === y0) { a.vx = -a.vx; a.vy = -a.vy; } }
        const climb = floor - z0;
        { a.z = floor; work += Math.max(0, climb) * p.mass * c.physics.gravity * 0.16; }
      } else {
        a.z += a.vz;
        if (glide) {
          // Whatever the sails do not carry must be paid for, or the body sinks.
          const height = a.z - floor, load = p.mass * c.physics.gravity * (1 - p.lift);
          if (height > 0.4) { work += 0.055 * load; a.z -= 0.09 * load; }
        }
        if (a.z < floor + 0.35) { a.z = floor + 0.35; a.vz = Math.abs(a.vz) * 0.5; }
        if (a.z > c.ceiling) { a.z = c.ceiling; a.vz = -Math.abs(a.vz) * 0.5; }
      }
      const cost = p.upkeep * (swim ? 1 - c.physics.cooling * (1 - depth) : 1) + work;
      a.energy -= cost; this.ledger.metabolised += cost;
      if (a.rest > 0) a.rest--;
      const reach = 0.7 + 0.35 * Math.cbrt(p.mass);
      if (prey && prey.energy > 0 && (prey.x - a.x) ** 2 + (prey.y - a.y) ** 2 + (prey.z - a.z) ** 2 < reach * reach) {
        const gain = 0.6 * prey.energy;
        this.ledger.transferred += gain; this.ledger.wasted += prey.energy - gain; this.ledger.kills++; this.ledger.firstKill ??= { tick: this.tick, hunter: a.id, prey: prey.id };
        a.energy += gain; prey.energy = 0; prey.eaten = true; a.rest = o.handling;
      } else if (meal >= 0 && food[meal] && (food[meal].x - a.x) ** 2 + (food[meal].y - a.y) ** 2 + (food[meal].z - a.z) ** 2 < reach * reach) {
        const gain = c.resources.energy * p.graze;
        a.energy += gain; this.ledger.harvested += gain; food[meal] = food.at(-1); food.pop();
      }
      if (++a.age > o.lifespan && a.energy > 0) { this.ledger.buried += a.energy; a.energy = 0; a.old = true; }
    }
    const L = this.ledger, living = [];
    for (const a of cells) if (a.energy > 0) living.push(a); else if (a.old) L.aged++; else if (!a.eaten) { L.starved++; L.metabolised += a.energy; }
    this.cells = living;
    for (const a of living.slice()) {
      if (a.energy < 46 + 26 * a.p.mass || this.cells.length >= c.ecology.limit) continue;
      a.energy /= 2; L.births++;
      this.birth(mutate(a.genome, rand, o.mutationRate, o.mutationStep), a);
    }
  }
  patrol(w) {
    let best = 22 ** 2, prey = null;
    if (w.rest > 0) w.rest--;
    else for (const b of this.cells) { if (b.energy <= 0) continue; const d = (b.x - w.x) ** 2 + (b.y - w.y) ** 2 + (b.z - w.z) ** 2; if (d < best) { best = d; prey = b; } }
    const r = this.rand, s = w.rest ? 0.12 : 0.3 * this.o.chase;
    let ux = prey ? prey.x - w.x : w.vx + r.gauss() * 0.1, uy = prey ? prey.y - w.y : w.vy + r.gauss() * 0.1, uz = prey ? prey.z - w.z : w.vz + r.gauss() * 0.04;
    const l = Math.hypot(ux, uy, uz) || 1;
    w.vx += 0.16 * ((ux / l) * s - w.vx); w.vy += 0.16 * ((uy / l) * s - w.vy); w.vz += 0.16 * ((uz / l) * s - w.vz);
    w.x = clamp(w.x + w.vx, -this.half, this.half); w.y = clamp(w.y + w.vy, -this.half, this.half);
    const floor = this.ground(w.x, w.y);
    w.z = this.c.habitat === "walk" ? floor : clamp(w.z + w.vz, floor + 0.6, this.c.ceiling);
    if (prey && best < 1.6) { this.ledger.buried += prey.energy; prey.energy = 0; prey.eaten = true; w.rest = this.o.handling; w.caught++; }
  }
  run(ticks, every = 0, observe) { for (let i = 0; i < ticks; i++) { this.step(); if (every && this.tick % every === 0) observe(this); } return this; }
  // Energy on hand plus every flow since the start. Conserved up to rounding.
  balance() { return this.cells.reduce((s, a) => s + a.energy, 0) + this.ledger.metabolised + this.ledger.buried + this.ledger.wasted - this.ledger.harvested; }
}

// Spatial order among cells of one feeding mode within 9 units.
export function order(cells, radius = 9) {
  const list = cells.filter((c) => !c.p.hunter);
  let align = 0, scored = 0, near = 0, m = 0;
  for (const a of list) {
    let s = 0, n = 0, best = Infinity;
    const l = Math.hypot(a.vx, a.vy, a.vz) || 1;
    for (const b of list) {
      if (a === b) continue;
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
      best = Math.min(best, d);
      if (d < radius * radius) { s += (a.vx * b.vx + a.vy * b.vy + a.vz * b.vz) / (l * (Math.hypot(b.vx, b.vy, b.vz) || 1)); n++; }
    }
    if (n) { align += s / n; scored++; }
    if (best < Infinity) { near += Math.sqrt(best); m++; }
  }
  return { alignment: scored ? align / scored : null, nearest: m ? near / m : null };
}
export const means = (cells, genes) => Object.fromEntries(genes.map((g) => [g, cells.length ? cells.reduce((s, c) => s + c.genome[g], 0) / cells.length : null]));
