// Naive surface nets: turns a signed-distance grid into a closed mesh with one
// vertex per crossed cell. Used for bodies, vents and arches.
export class Field {
  constructor(min, max, step) {
    this.min = min; this.step = step;
    this.dim = max.map((v, i) => Math.ceil((v - min[i]) / step) + 1);
    this.d = new Float32Array(this.dim[0] * this.dim[1] * this.dim[2]).fill(1e3);
  }
  // Blend f(x, y, z) into the box around a primitive. k is the smoothing width.
  // mode "add" joins, "cut" subtracts.
  stamp(lo, hi, f, k = 0.05, mode = "add") {
    const { min, step, dim, d } = this, pad = 3 * step + k * 1.5;
    const a = lo.map((v, i) => Math.max(0, Math.floor((v - pad - min[i]) / step))), b = hi.map((v, i) => Math.min(dim[i] - 1, Math.ceil((v + pad - min[i]) / step)));
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0]; x <= b[0]; x++) {
      const i = (z * dim[1] + y) * dim[0] + x;
      let v = f(min[0] + x * step, min[1] + y * step, min[2] + z * step), old = d[i];
      if (mode === "cut") { v = -v; const h = Math.max(k - Math.abs(old - v), 0) / k; d[i] = Math.max(old, v) + h * h * k * 0.25; }
      else { const h = Math.max(k - Math.abs(old - v), 0) / k; d[i] = Math.min(old, v) - h * h * k * 0.25; }
    }
  }
  mesh() {
    const { min, step, dim: [X, Y, Z], d } = this, id = new Int32Array(d.length).fill(-1), pos = [], tri = [];
    // The outermost layer is always outside, so every surface closes.
    for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) if (!x || !y || !z || x === X - 1 || y === Y - 1 || z === Z - 1) { const i = (z * Y + y) * X + x; if (d[i] < 0.001) d[i] = 0.001; }
    const corner = [0, 1, X, X + 1, X * Y, X * Y + 1, X * Y + X, X * Y + X + 1], v = new Float32Array(8);
    for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
      const i = (z * Y + y) * X + x;
      let mask = 0;
      for (let c = 0; c < 8; c++) { v[c] = d[i + corner[c]]; if (v[c] < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      let px = 0, py = 0, pz = 0, m = 0;
      for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
        if (a & bit) continue;
        const b = a | bit;
        if (v[a] < 0 === v[b] < 0) continue;
        const t = v[a] / (v[a] - v[b]);
        px += (a & 1) + (bit === 1 ? t : 0); py += ((a >> 1) & 1) + (bit === 2 ? t : 0); pz += ((a >> 2) & 1) + (bit === 4 ? t : 0); m++;
      }
      id[i] = pos.length / 3;
      pos.push(min[0] + (x + px / m) * step, min[1] + (y + py / m) * step, min[2] + (z + pz / m) * step);
    }
    const quad = (a, b, c, e, flip) => (flip ? tri.push(a, c, b, a, e, c) : tri.push(a, b, c, a, c, e));
    for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
      const i = (z * Y + y) * X + x, s = d[i] < 0;
      if (y && z && s !== d[i + 1] < 0) quad(id[i - X - X * Y], id[i - X * Y], id[i], id[i - X], !s);
      if (x && z && s !== d[i + X] < 0) quad(id[i - 1 - X * Y], id[i - 1], id[i], id[i - X * Y], !s);
      if (x && y && s !== d[i + X * Y] < 0) quad(id[i - 1 - X], id[i - X], id[i], id[i - 1], !s);
    }
    return { positions: Float32Array.from(pos), indices: Uint32Array.from(tri) };
  }
}

// Keep the largest connected shell; stray fragments are dropped.
export function largest({ positions, indices }) {
  const n = positions.length / 3, up = Int32Array.from({ length: n }, (_, i) => i);
  const find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < indices.length; i += 3) { up[find(indices[i])] = find(indices[i + 1]); up[find(indices[i + 1])] = find(indices[i + 2]); }
  const size = new Map();
  for (let i = 0; i < n; i++) { const r = find(i); size.set(r, (size.get(r) ?? 0) + 1); }
  const [root] = [...size].sort((a, b) => b[1] - a[1])[0] ?? [-1];
  const map = new Int32Array(n).fill(-1), pos = [], tri = [];
  for (let i = 0; i < n; i++) if (find(i) === root) { map[i] = pos.length / 3; pos.push(positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]); }
  for (let i = 0; i < indices.length; i += 3) if (map[indices[i]] >= 0) tri.push(map[indices[i]], map[indices[i + 1]], map[indices[i + 2]]);
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(tri), shells: size.size };
}

// Edge census, signed volume and extent. A closed, consistently wound surface
// uses every directed edge as often as its reverse.
export function inspect({ positions: p, indices: t }) {
  const edges = new Map(), n = p.length / 3;
  let volume = 0, degenerate = 0, bad = 0;
  for (const v of p) if (!Number.isFinite(v)) bad++;
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    if (a === b || b === c || a === c) degenerate++;
    for (const [u, v] of [[a, b], [b, c], [c, a]]) edges.set(u * n + v, (edges.get(u * n + v) ?? 0) + 1);
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [p[3 * a], p[3 * a + 1], p[3 * a + 2], p[3 * b], p[3 * b + 1], p[3 * b + 2], p[3 * c], p[3 * c + 1], p[3 * c + 2]];
    volume += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
  }
  let open = 0;
  for (const [e, k] of edges) if ((edges.get((e % n) * n + Math.floor(e / n)) ?? 0) !== k) open++;
  return { vertices: n, triangles: t.length / 3, open, degenerate, bad, volume };
}
