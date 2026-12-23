// Genome to geometry. A body is a list of primitives hung on a skeleton,
// blended into one signed-distance field and meshed. +X is forward, +Z is up.
import { counts, halfLength, radius } from "./genome.mjs";
import { Field, largest } from "./surface.mjs";
import { fbm } from "../worlds/random.mjs";

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len = (a) => Math.hypot(...a), unit = (a) => mul(a, 1 / (len(a) || 1));

// A tapered capsule, optionally flattened along `flat` (a unit vector) by `thin`.
function cone(a, b, ra, rb, flat, thin = 1) {
  const ab = sub(b, a), l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-9, r = Math.max(ra, rb);
  const f = (x, y, z) => {
    let p = x - a[0], q = y - a[1], s = z - a[2];
    const t = Math.min(1, Math.max(0, (p * ab[0] + q * ab[1] + s * ab[2]) / l2));
    p -= t * ab[0]; q -= t * ab[1]; s -= t * ab[2];
    if (flat) { const k = (p * flat[0] + q * flat[1] + s * flat[2]) * (1 / thin - 1); p += k * flat[0]; q += k * flat[1]; s += k * flat[2]; }
    return (Math.sqrt(p * p + q * q + s * s) - (ra + (rb - ra) * t)) * (flat ? Math.max(thin, 0.35) : 1);
  };
  return { f, lo: a.map((v, i) => Math.min(v, b[i]) - r), hi: a.map((v, i) => Math.max(v, b[i]) + r), a, b, r };
}

export function plan(g) {
  const c = counts(g), L = halfLength(g), prims = [], bones = [], eyes = [];
  const X = (t) => -L + 2 * L * t, arch = (t) => 0.1 * L * Math.sin(Math.PI * t) * (1 - g.stance * 0.3);
  const put = (part, bone, prim, k = 0.09) => prims.push({ part, bone, k, ...prim });
  const bone = (name, head, tail, parent, role) => bones.push({ name, head, tail, parent, role }) - 1;
  // Spine: five bones, tail end to head.
  const B = 5, spine = [];
  // Bones run from the middle outward so either end can swing.
  const S = (i) => [X(i / B), 0, arch(i / B)];
  spine[2] = bone("spine2", S(2), S(3), -1, "spine");
  spine[3] = bone("spine3", S(3), S(4), spine[2], "spine"); spine[4] = bone("head", S(4), S(5), spine[3], "spine");
  spine[1] = bone("spine1", S(2), S(1), spine[2], "spine"); spine[0] = bone("spine0", S(1), S(0), spine[1], "spine");
  const boneAt = (t) => spine[Math.min(B - 1, Math.max(0, Math.floor(t * B)))];
  const N = 16 + 4 * c.rings;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, r0 = radius(g, t0), r1 = radius(g, t1);
    put("trunk", boneAt((t0 + t1) / 2), cone([X(t0) + r0 * 0.4 * (1 - t0), 0, arch(t0)], [X(t1) - r1 * 0.4 * t1, 0, arch(t1)], r0, r1), 0.06);
  }
  // Limbs. Paired limbs leave the flank; radial limbs ring the axis and trail.
  const reach = 0.35 + 1.25 * g.limbLength, legDrop = g.stance;
  const limb = (t, dir, side, k) => {
    const r = radius(g, t), root = [X(t), dir[0] * r * 0.72, arch(t) + dir[1] * r * 0.72];
    const out = [0, dir[0], dir[1]], thick = (0.055 + 0.11 * g.girth) * (0.75 + 0.5 * legDrop);
    let knee, foot, flat = null, thin = 1;
    if (c.radial) { knee = add(root, [-0.42 * reach, 0.5 * reach * out[1], 0.5 * reach * out[2]]); foot = add(knee, [-0.85 * reach, 0.12 * reach * out[1], 0.12 * reach * out[2] - 0.1 * legDrop]); }
    else {
      const sweep = -0.45 * (1 - legDrop) + 0.12 * Math.sin(2.1 * k);
      knee = add(root, [(sweep * 0.5 + 0.2 * legDrop) * reach, side * reach * (0.55 - 0.32 * legDrop), reach * (0.02 - 0.4 * legDrop)]);
      foot = add(knee, [(sweep * 0.7 - 0.12 * legDrop) * reach, side * reach * (0.55 - 0.5 * legDrop), -reach * 0.72 * legDrop - 0.04]);
      if (legDrop < 0.55) { flat = [0, 0, 1]; thin = 0.3 + 0.9 * legDrop; }
    }
    const wide = flat ? 1 + 1.8 * (1 - legDrop) : 1;
    const up = bone(`limb${k}a`, root, knee, boneAt(t), "limb"), low = bone(`limb${k}b`, knee, foot, up, "limb");
    Object.assign(bones[up], { side, order: k, radial: c.radial }); Object.assign(bones[low], { side, order: k, radial: c.radial });
    if (c.radial) {
      // A curling arm: six tapering segments along a bent curve.
      const curve = (u) => { const e = 1 - (1 - u) ** 2; return add(root, [-reach * (0.25 * u + 1.05 * u * u), out[1] * reach * (0.75 * e - 0.25 * u * u * Math.cos(k * 1.7)), out[2] * reach * (0.75 * e - 0.25 * u * u * Math.sin(k * 1.7))]); };
      for (let i = 0; i < 7; i++) { const u0 = i / 7, u1 = (i + 1) / 7; put("limb", u1 <= 0.5 ? up : low, cone(curve(u0), curve(u1), thick * 1.25 * (1 - u0) + 0.018, thick * 1.25 * (1 - u1) + 0.018), i ? 0.03 : 0.16); }
    } else if (flat) {
      // A fin: a stout leading edge and four flattened rays that fan backwards.
      const span = sub(foot, root);
      put("limb", up, cone(root, add(root, mul(span, 0.45)), thick * 1.3, thick * 0.8), 0.14);
      for (let i = 0; i < 5; i++) { const q = i / 4, tip = add(root, [span[0] * (1 + 0.1 * q) - q * reach * 0.36, span[1] * (1 - 0.34 * q * q), span[2] - 0.03 * q]); put("fin", low, cone(add(root, mul(span, 0.12 + 0.05 * q)), tip, thick * 1.05, thick * 0.42, flat, 0.34), 0.05); }
    } else {
      // A leg: heavy thigh, thin shank, raised ankle and a splayed foot.
      const hock = add(mul(add(mul(knee, 0.34), mul(foot, 0.66)), 1), [-0.13 * reach, 0, 0.02]);
      put("limb", up, cone(add(root, [0.04, -side * 0.06, 0.04]), knee, thick * 2.1, thick * 0.95), 0.2);
      put("limb", low, cone(knee, hock, thick * 0.98, thick * 0.55), 0.05); put("limb", low, cone(hock, foot, thick * 0.55, thick * 0.5), 0.05);
      for (const q of [-0.75, 0, 0.75]) { const toe = add(foot, [0.13 * (0.7 + g.girth), 0.1 * q, -0.02]); put("limb", low, cone(foot, toe, thick * 0.5, thick * 0.34), 0.05); put("claw", low, cone(toe, add(toe, [0.09, 0.035 * q, -0.03]), thick * 0.3, 0.008), 0.015); }
    }
  };
  if (c.radial) for (let k = 0; k < c.limbs; k++) { const a = (k / c.limbs) * 2 * Math.PI + 0.3; limb(0.16 + 0.3 * g.limbPlace, [Math.cos(a), Math.sin(a)], Math.sign(Math.cos(a)) || 1, k); }
  else for (let k = 0; k < c.limbs; k++) { const t = 0.5 + 0.34 * (g.limbPlace - 0.5) + (c.limbs > 1 ? 0.52 * (k / (c.limbs - 1) - 0.5) : 0); for (const s of [-1, 1]) limb(t, [s, -0.25 - 0.45 * legDrop], s, 2 * k + (s > 0)); }
  // Tail and tail fin.
  if (g.tail > 0.08) {
    const T = 0.35 + 1.35 * g.tail, r = radius(g, 0.06) * 0.8, p0 = [X(0.04), 0, arch(0)], p1 = add(p0, [-T * 0.5, 0, 0.05]), p2 = add(p1, [-T * 0.5, 0, 0.08]);
    const a = bone("tail0", p0, p1, spine[0], "tail"), b = bone("tail1", p1, p2, a, "tail");
    put("tail", a, cone(p0, p1, r, r * 0.55), 0.12); put("tail", b, cone(p1, p2, r * 0.55, 0.035), 0.05);
    const fin = (0.18 + 0.5 * g.tail) * (1 - 0.75 * g.stance);
    if (fin > 0.1) for (const s of [-1, 1]) put("fin", b, cone(add(p2, [0.12, 0, 0]), add(p2, [-0.75 * fin, 0, s * fin]), 0.13 * fin + 0.03, 0.02, [0, 1, 0], 0.4), 0.03);
  }
  const headX = X(0.93), headR = radius(g, 0.86), headZ = arch(0.95);
  if (g.jaw > 0.12) {
    const J = 0.18 + 0.62 * g.jaw, hinge = bone("jaw", [headX - 0.1, 0, headZ - headR * 0.3], [headX + J, 0, headZ - headR * 0.4], spine[4], "jaw");
    for (const s of [-1, 1]) {
      const a = [headX - 0.12, s * headR * 0.55, headZ - headR * 0.25], b = [headX + J * 0.62, s * (headR * 0.5 + 0.16 * J), headZ - headR * 0.3], e = [headX + J, s * 0.045, headZ - headR * 0.38];
      put("jaw", hinge, cone(a, b, 0.06 + 0.07 * g.jaw, 0.05 + 0.05 * g.jaw), 0.07); put("jaw", hinge, cone(b, e, 0.05 + 0.05 * g.jaw, 0.014), 0.03);
      for (let i = 1; i <= 3; i++) { const q = add(b, mul(sub(e, b), i / 4)); put("claw", hinge, cone(q, add(q, [0.02, -s * 0.1 * g.jaw, 0]), 0.026, 0.008), 0.015); }
    }
  }
  for (let i = 0; i < c.bristles; i++) {
    const a = (i / c.bristles) * 2 * Math.PI, F = 0.35 + 0.75 * g.fan, r = headR * 0.75, d = [Math.cos(a), Math.sin(a)];
    const curve = (u) => [headX - 0.06 + F * (0.95 * u - 0.12 * u * u), d[0] * (r + F * (0.55 * u - 0.42 * u ** 3)), headZ + d[1] * (r + F * (0.55 * u - 0.42 * u ** 3))];
    for (let j = 0; j < 5; j++) put("bristle", spine[4], cone(curve(j / 5), curve((j + 1) / 5), 0.03 - 0.004 * j, 0.026 - 0.004 * j), j ? 0.015 : 0.06);
  }
  // Overlapping plates on the back.
  if (g.armor > 0.15) for (let i = 0; i < c.rings + 2; i++) {
    const t = 0.1 + (0.8 * i) / (c.rings + 1), r = radius(g, t), w = (1.7 * L) / (c.rings + 2);
    for (const y of [-0.62, 0, 0.62]) { const n = [0, Math.sin(y), Math.cos(y)], p = add([X(t), 0, arch(t)], mul(n, r * 0.86)); put("plate", boneAt(t), cone(add(p, [w * 0.42, 0, 0]), add(add(p, [-w * 0.5, 0, 0]), mul(n, 0.1 * g.armor)), r * 0.42, r * 0.5, n, 0.32), 0.02); }
  }
  for (let i = 0; i < c.spines; i++) {
    const t = 0.14 + (0.7 * i) / Math.max(1, c.spines - 1), r = radius(g, t), h = (0.2 + 0.75 * g.spines) * Math.sin(Math.PI * (0.18 + 0.64 * i / Math.max(1, c.spines - 1)));
    for (const y of c.radial ? [0, 2.1, 4.2] : g.spines > 0.6 ? [-0.42, 0.42] : [0]) { const n = [0, Math.sin(y), Math.cos(y)], p = add([X(t), 0, arch(t)], mul(n, r * 0.85)); put("spine", boneAt(t), cone(p, add(p, add(mul(n, h), [-0.45 * h, 0, 0])), 0.045 + 0.05 * g.spines, 0.01), 0.07); }
  }
  for (let i = 0; i < c.eyes; i++) {
    const t = 0.88 - 0.1 * i, r = radius(g, t), size = (0.035 + 0.1 * g.eyeSize) * (1 - 0.22 * i) * (0.75 + 0.5 * g.girth), up = 0.75 - 0.22 * i;
    for (const s of [-1, 1]) { const n = unit([0.25, s * Math.cos(up), Math.sin(up)]); const p = add([X(t), 0, arch(t)], mul(n, r * 0.92)); eyes.push({ p, r: size, n, bone: spine[4] }); put("socket", spine[4], { f: (x, y, z) => Math.hypot(x - p[0], y - p[1], z - p[2]) - size * 0.98, lo: p.map((v) => v - size), hi: p.map((v) => v + size), a: p, b: p, r: size }, 0.09); }
  }
  return { prims, bones, eyes, counts: c, halfLength: L };
}

// detail: grid cells along the longest side.
export function grow(g, detail = 96) {
  const P = plan(g), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of P.prims) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.lo[i] - 0.12); hi[i] = Math.max(hi[i], p.hi[i] + 0.12); }
  const step = Math.max(...hi.map((v, i) => v - lo[i])) / detail, field = new Field(lo, hi, step);
  // Thin parts keep a minimum thickness so that every part survives meshing.
  for (const p of P.prims) field.stamp(p.lo, p.hi, (x, y, z) => p.f(x, y, z) - Math.max(0, step * 0.55 - 0.012), p.k);
  const raw = field.mesh(), { positions, indices, shells } = largest(raw);
  // Paint each vertex and tie it to the two nearest bones.
  const n = positions.length / 3, part = new Uint8Array(n), joint = new Uint16Array(4 * n), weight = new Float32Array(4 * n);
  const names = ["trunk", "limb", "claw", "tail", "fin", "jaw", "bristle", "plate", "spine", "socket"];
  for (let v = 0; v < n; v++) {
    const x = positions[3 * v], y = positions[3 * v + 1], z = positions[3 * v + 2];
    let best = 1e9, who = 0;
    const near = new Map();
    for (const p of P.prims) {
      if (x < p.lo[0] - 0.4 || x > p.hi[0] + 0.4 || y < p.lo[1] - 0.4 || y > p.hi[1] + 0.4 || z < p.lo[2] - 0.4 || z > p.hi[2] + 0.4) continue;
      const d = p.f(x, y, z);
      if (d < best) { best = d; who = names.indexOf(p.part); }
      if (d < (near.get(p.bone) ?? 1e9)) near.set(p.bone, d);
    }
    part[v] = who;
    const top = [...near].sort((a, b) => a[1] - b[1]).slice(0, 4), base = top[0]?.[1] ?? 0;
    let s = 0;
    const w = top.map(([, d]) => Math.exp(-(d - base) / 0.07));
    for (const q of w) s += q;
    top.forEach(([b], i) => { joint[4 * v + i] = b; weight[4 * v + i] = w[i] / s; });
  }
  // Seat every eye in its lid: the blended socket has grown over the ball, so
  // move it outward until just under half of its radius shows.
  const seated = P.eyes.map((e) => {
    let d = Infinity; for (let i = 0; i < positions.length; i += 3) d = Math.min(d, Math.hypot(positions[i] - e.p[0], positions[i + 1] - e.p[1], positions[i + 2] - e.p[2]));
    return { ...e, p: add(e.p, mul(e.n, d - e.r * 0.62)) };
  });
  return { positions, indices, part, parts: names, joint, weight, bones: P.bones, eyes: seated, shells, step, color: paint(g, positions, part, names, P.halfLength) };
}

// Pigment: hue and pattern set two colours; bands, belly and parts mix them.
// The alpha channel carries photophore strength.
function hsl(h, s, l) { const f = (n) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
function paint(g, pos, part, names, L) {
  const n = pos.length / 3, out = new Float32Array(4 * n);
  const base = hsl(g.hue, 0.3, 0.27), dark = hsl((g.hue + 0.05) % 1, 0.34, 0.075), pale = hsl((g.hue + 0.95) % 1, 0.2, 0.6), bone = [0.72, 0.64, 0.5], light = hsl((g.hue + 0.5) % 1, 0.7, 0.6);
  const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
  for (let v = 0; v < n; v++) {
    const [x, y, z] = [pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]], name = names[part[v]];
    const grain = fbm(7, x * 3, y * 3, z * 3, 4), band = Math.sin((x / L) * (9 + 6 * g.segments) + 2.2 * grain);
    let c = m(base, dark, g.pattern * (0.5 + 0.5 * Math.tanh(3 * band)) + 0.25 * grain);
    if (name === "trunk") c = m(c, pale, 0.75 * Math.min(1, Math.max(0, -z * 2.2 + 0.1)));
    if (name === "plate") c = m(m(base, dark, 0.55 + 0.4 * grain), bone, 0.18);
    if (["claw", "jaw", "spine"].includes(name)) c = m(bone, dark, 0.35 + 0.4 * grain);
    if (name === "fin") c = m(m(base, dark, 0.35), pale, 0.18 + 0.2 * grain);
    if (name === "bristle") c = m(pale, base, 0.45);
    // Photophores: a row of spots along each flank, and the limb tips.
    const spot = Math.max(0, Math.cos((x / L) * 16)) ** 8 * Math.exp(-(((z - 0.02) / 0.09) ** 2)) * (name === "trunk" ? 1 : 0);
    const glow = g.glow > 0.12 ? g.glow * Math.min(1, spot + (name === "bristle" ? 0.12 : name === "fin" ? 0.035 : 0)) : 0;
    c = m(c, light, glow);
    out.set([c[0], c[1], c[2], glow], 4 * v);
  }
  return out;
}
