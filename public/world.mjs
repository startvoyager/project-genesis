// Fixed-step ecology. Coordinates are simulation units, time is in ticks.
export const W = 1000,
  H = 650,
  LIMIT = 240;
export const traits = ["speed", "sense", "size", "diet"];
const clamp = (x) => Math.max(0, Math.min(1, x));

export class World {
  constructor(seed = 731, rain = 55, mutation = 16) {
    this.seed = this.state = seed >>> 0;
    this.rain = rain;
    this.mutation = mutation;
    this.tick = this.deaths = this.kills = this.serial = this.mutations = 0;
    this.cells = [];
    this.history = [];
    this.food = Array.from({ length: 320 }, () => this.point());
    for (let i = 0; i < 64; i++) this.spawn();
    this.sample();
  }

  random() {
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0;
    return this.state / 4294967296;
  }

  point() {
    return { x: this.random() * W, y: this.random() * H };
  }

  spawn(parent) {
    const id = ++this.serial;
    const cell = {
      id,
      parent: parent?.id ?? null,
      family: parent?.family ?? id,
      generation: parent ? parent.generation + 1 : 0,
      ...(parent ? { x: parent.x, y: parent.y } : this.point()),
      angle: this.random() * Math.PI * 2,
      age: 0,
      energy: parent ? parent.energy / 2 : 65,
      dna: {},
    };
    for (const key of traits) {
      let value = parent ? parent.dna[key] : this.random();
      if (parent && this.random() * 100 < this.mutation) {
        const next = clamp(value + (this.random() - 0.5) * 0.36);
        if (next !== value) this.mutations++;
        value = next;
      }
      cell.dna[key] = value;
    }
    if (parent) parent.energy /= 2;
    this.cells.push(cell);
  }

  // Nearby food competes with prey for the same steering decision.
  move(c) {
    const { speed, sense, size, diet } = c.dna;
    const hunter = diet > 0.72;
    let best = (28 + 80 * sense) ** 2,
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
      c.angle += 0.42 * Math.atan2(Math.sin(delta), Math.cos(delta));
      if (best < (6 + 6 * size) ** 2) {
        if (prey) {
          c.energy += Math.min(48, target.energy * 0.72);
          target.energy = 0;
          this.kills++;
        } else {
          c.energy += hunter ? 6 : 16;
          this.food.splice(index, 1);
        }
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
    c.energy -= 0.048 + 0.085 * speed ** 2 + 0.042 * sense + 0.052 * size;
    if (++c.age >= 1800) c.energy = 0;
  }

  step() {
    this.tick++;
    if (this.food.length < 450 && this.random() * 100 < this.rain)
      this.food.push(this.point());
    for (const c of this.cells) if (c.energy > 0) this.move(c);
    const before = this.cells.length;
    this.cells = this.cells.filter((c) => c.energy > 0);
    this.deaths += before - this.cells.length;
    // A newborn cannot move or divide during its birth tick.
    this.cells.slice().forEach((c) => {
      if (c.energy >= 110 && this.cells.length < LIMIT) this.spawn(c);
    });
    if (this.tick % 40 === 0) this.sample();
  }

  stats() {
    return {
      tick: this.tick,
      living: this.cells.length,
      births: this.serial - 64,
      deaths: this.deaths,
      kills: this.kills,
      mutations: this.mutations,
      families: new Set(this.cells.map((c) => c.family)).size,
      generation: Math.max(0, ...this.cells.map((c) => c.generation)),
    };
  }

  sample() {
    this.history.push(this.stats());
    if (this.history.length > 120) this.history.shift();
  }
}
