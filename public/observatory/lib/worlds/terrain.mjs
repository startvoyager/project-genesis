// Procedural geography. No Node imports: the browser observatory runs this too.
import { mulberry, noise, fbm, ridged } from "./random.mjs";

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Droplet erosion: each droplet runs downhill, picks sediment up on steep
// ground and drops it where it slows.
export function erode(h, n, droplets, rand) {
  for (let i = 0; i < droplets; i++) {
    let x = 1 + rand() * (n - 3), y = 1 + rand() * (n - 3), dx = 0, dy = 0, v = 1, water = 1, load = 0;
    for (let life = 0; life < 42; life++) {
      const xi = x | 0, yi = y | 0, u = x - xi, w = y - yi, k = yi * n + xi;
      const a = h[k], b = h[k + 1], c = h[k + n], d = h[k + n + 1];
      const gx = (b - a) * (1 - w) + (d - c) * w, gy = (c - a) * (1 - u) + (d - b) * u;
      dx = dx * 0.08 - gx * 0.92;
      dy = dy * 0.08 - gy * 0.92;
      const l = Math.hypot(dx, dy);
      if (l < 1e-9) break;
      dx /= l; dy /= l;
      const old = a * (1 - u) * (1 - w) + b * u * (1 - w) + c * (1 - u) * w + d * u * w;
      const nx = x + dx, ny = y + dy;
      if (nx < 1 || ny < 1 || nx >= n - 2 || ny >= n - 2) break;
      const xj = nx | 0, yj = ny | 0, p = nx - xj, q = ny - yj, m = yj * n + xj;
      const now = h[m] * (1 - p) * (1 - q) + h[m + 1] * p * (1 - q) + h[m + n] * (1 - p) * q + h[m + n + 1] * p * q;
      const drop = now - old;
      const capacity = Math.max(-drop, 0.008) * v * water * 5;
      const amount = load > capacity || drop > 0 ? -(drop > 0 ? Math.min(drop, load) : (load - capacity) * 0.3) : Math.min((capacity - load) * 0.3, -drop);
      load += amount;
      h[k] -= amount * (1 - u) * (1 - w);
      h[k + 1] -= amount * u * (1 - w);
      h[k + n] -= amount * (1 - u) * w;
      h[k + n + 1] -= amount * u * w;
      v = Math.sqrt(Math.max(0, v * v - drop * 4));
      water *= 0.985;
      x = nx; y = ny;
    }
  }
}

// Fill every pit (priority flood), then send one unit of rain from each sample
// down the steepest path. Returns the accumulated flow.
export function drain(h, n) {
  const N = n * n, filled = Float64Array.from(h), seen = new Uint8Array(N), to = new Int32Array(N).fill(-1);
  const heap = [], order = [];
  const push = (k) => { let i = heap.push(k) - 1; while (i && filled[heap[(i - 1) >> 1]] > filled[heap[i]]) { const p = (i - 1) >> 1; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && filled[heap[c + 1]] < filled[heap[c]]) c++; if (filled[heap[c]] >= filled[heap[i]]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } }
    return top;
  };
  for (let i = 0; i < n; i++) for (const k of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (!seen[k]) { seen[k] = 1; push(k); }
  while (heap.length) {
    const k = pop(), x = k % n, y = (k / n) | 0;
    order.push(k);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const a = x + i, b = y + j, m = b * n + a;
      if (a < 0 || b < 0 || a >= n || b >= n || seen[m]) continue;
      seen[m] = 1; to[m] = k; filled[m] = Math.max(filled[m], filled[k] + 1e-6); push(m);
    }
  }
  const flow = new Float64Array(N).fill(1);
  for (let i = N - 1; i >= 0; i--) if (to[order[i]] >= 0) flow[to[order[i]]] += flow[order[i]];
  return { flow, to, order };
}

export function generate(c) {
  const n = c.resolution, size = c.size, t = c.terrain, rand = mulberry(c.seed);
  const h = new Float32Array(n * n), water = new Float32Array(n * n).fill(-1e3), fertile = new Float32Array(n * n);
  const landmarks = [];
  const S = c.seed;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * t.scale, v = (j / (n - 1)) * t.scale, X = i / (n - 1) - 0.5, Y = j / (n - 1) - 0.5;
    const wx = u + 0.45 * fbm(S + 1, u * 1.3, v * 1.3, 0, 4), wy = v + 0.45 * fbm(S + 2, u * 1.3, v * 1.3, 0, 4);
    let z;
    if (t.kind === "rift") {
      // A sinuous trench between broken basalt walls.
      const axis = 0.1 * Math.sin(5.2 * Y + 0.6) + 0.07 * fbm(S + 3, 2 * Y + 5, 0.5, 0, 3);
      const off = Math.abs(X - axis);
      const wall = smooth(t.riftWidth * 0.55, t.riftWidth * 1.9, off + 0.03 * fbm(S + 8, wx * 4, wy * 4, 0, 4));
      z = t.relief * (0.8 * wall * (0.55 + 0.75 * ridged(S + 4, wx * 1.6, wy * 1.6)) + 0.05 * fbm(S + 5, wx * 5, wy * 5, 0, 6));
    } else if (t.kind === "valley") {
      // Ranges on both sides of a meandering valley that opens toward Y = -0.5.
      const axis = 0.09 * Math.sin(6 * Y + 1.1) + 0.03 * Math.sin(13 * Y);
      const range = smooth(0.05, 0.46, Math.abs(X - axis) + 0.3 * Math.max(0, Y) ** 1.3 + 0.035 * fbm(S + 9, wx * 3, wy * 3, 0, 4));
      z = t.relief * range ** 1.35 * (0.18 + 0.95 * ridged(S + 4, wx * 1.25, wy * 1.25, 7)) + 5 * (Y + 0.5) + 0.7 * fbm(S + 5, wx * 5, wy * 5, 0, 5);
    } else {
      // Stepped mesas: a warped field cut into flat shelves.
      const f = 0.5 + 0.62 * fbm(S + 4, wx * 1.4, wy * 1.4, 0, 5);
      const s = f * t.steps, shelf = Math.floor(s) + smooth(0.62, 0.98, s - Math.floor(s));
      z = t.relief * (shelf / t.steps) * smooth(0.02, 0.3, Math.hypot(X, Y * 0.8) + 0.12 * f) + 0.5 * fbm(S + 5, wx * 7, wy * 7, 0, 4);
    }
    h[j * n + i] = z;
  }
  if (t.kind === "mesa") for (let k = 0; k < t.craters; k++) {
    const cx = rand() * n, cy = rand() * n, r = (0.03 + 0.06 * rand()) * n;
    for (let j = Math.max(0, (cy - 2 * r) | 0); j < Math.min(n, cy + 2 * r); j++) for (let i = Math.max(0, (cx - 2 * r) | 0); i < Math.min(n, cx + 2 * r); i++) {
      const d = Math.hypot(i - cx, j - cy) / r;
      h[j * n + i] += r * 0.05 * (d < 1 ? 1.6 * d * d - 1.2 : 0.4 * Math.exp(-6 * (d - 1)));
    }
  }
  if (t.erosion) erode(h, n, t.erosion, rand);
  let flow = null;
  if (t.kind === "valley") {
    // The river is wherever the rain goes. Carve its bed, then lay water along it.
    ({ flow } = drain(h, n));
    const threshold = t.river * n * n, bed = new Float32Array(n * n), wet = new Float32Array(n * n);
    for (let k = 0; k < n * n; k++) if (flow[k] > threshold) {
      const x = k % n, y = (k / n) | 0, w = Math.min(4.2, 1.1 + 0.8 * Math.log2(flow[k] / threshold + 1)), R = Math.ceil(w * 2.4);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= n || b >= n) continue;
        const g = Math.exp(-(i * i + j * j) / (w * w)), m = b * n + a;
        bed[m] = Math.max(bed[m], g * (0.35 + 0.2 * w)); wet[m] = Math.max(wet[m], g);
      }
    }
    for (let k = 0; k < n * n; k++) {
      const bank = h[k];
      h[k] -= bed[k];
      if (wet[k] > 0.2) water[k] = bank - bed[k] * 0.42;
      if (h[k] < t.waterLevel) water[k] = Math.max(water[k], t.waterLevel);
      fertile[k] = wet[k];
    }
    // Moisture spreads from the banks: two box blurs of the wet mask.
    for (let pass = 0; pass < 2; pass++) blur(fertile, n, 14);
  }
  const at = (x, y) => sample(h, n, size, x, y);
  if (t.kind === "rift") for (let k = 0, tries = 0; k < t.vents && tries < 4000; tries++) {
    const x = (rand() - 0.5) * size * 0.8, y = (rand() - 0.5) * size * 0.85;
    if (at(x, y) > t.relief * 0.14 || landmarks.some((l) => Math.hypot(l.x - x, l.y - y) < 7)) continue;
    landmarks.push({ type: "vent", x, y, z: at(x, y), height: 3 + 5 * rand(), radius: 0.7 + 0.8 * rand(), seed: (rand() * 1e6) | 0 });
    k++;
  }
  if (t.kind === "mesa") for (let k = 0, tries = 0; k < t.arches && tries < 4000; tries++) {
    const x = (rand() - 0.5) * size * 0.8, y = (rand() - 0.5) * size * 0.8;
    if (at(x, y) > t.relief * 0.45 || landmarks.some((l) => Math.hypot(l.x - x, l.y - y) < 14)) continue;
    landmarks.push({ type: "arch", x, y, z: at(x, y), height: 9 + 9 * rand(), radius: 5 + 5 * rand(), turn: rand() * Math.PI, seed: (rand() * 1e6) | 0 });
    k++;
  }
  return { n, size, height: h, water, fertile, landmarks };
}

function blur(a, n, r) {
  const b = new Float32Array(a.length);
  for (const [stride, step] of [[1, n], [n, 1]]) {
    for (let line = 0; line < n; line++) {
      let s = 0;
      const o = line * step, v = (i) => a[o + Math.min(n - 1, Math.max(0, i)) * stride];
      for (let i = -r; i <= r; i++) s += v(i);
      for (let i = 0; i < n; i++) { b[o + i * stride] = s / (2 * r + 1); s += v(i + r + 1) - v(i - r); }
    }
    a.set(b);
  }
}

// Bilinear lookup at world coordinates; the world is centred on the origin.
export function sample(a, n, size, x, y) {
  const u = Math.min(n - 1.001, Math.max(0, (x / size + 0.5) * (n - 1))), v = Math.min(n - 1.001, Math.max(0, (y / size + 0.5) * (n - 1)));
  const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * n + i;
  return a[k] * (1 - p) * (1 - q) + a[k + 1] * p * (1 - q) + a[k + n] * (1 - p) * q + a[k + n + 1] * p * q;
}
export { noise };
