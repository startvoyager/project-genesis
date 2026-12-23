// Solid landmarks that a heightfield cannot hold: chimneys, arches, caverns.
import { Field, largest } from "../morphogenesis/surface.mjs";
import { mulberry, fbm } from "./random.mjs";

const seg = (ax, ay, az, bx, by, bz, ra, rb) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l = dx * dx + dy * dy + dz * dz || 1e-9;
  return (x, y, z) => { const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l)); return Math.hypot(x - ax - t * dx, y - ay - t * dy, z - az - t * dz) - (ra + (rb - ra) * t); };
};
const rough = (f, seed, amp, freq) => (x, y, z) => f(x, y, z) + amp * fbm(seed, x * freq, y * freq, z * freq * 0.7, 4);

// Coordinates are local: the landmark's foot is the origin.
export function rock(l, cells = 70) {
  const r = mulberry(l.seed);
  let F, R;
  if (l.type === "vent") {
    // A cluster of leaning chimneys, hollow at the top.
    R = l.radius * 3.4; F = new Field([-R, -R, -1.5], [R, R, l.height + 1], (l.height + 2.5) / cells);
    const stacks = Array.from({ length: 6 }, (_, k) => { const a = r() * 6.28, d = k ? l.radius * (0.6 + 1.3 * r()) : 0, h = l.height * (k ? 0.25 + 0.55 * r() : 1); return { x: Math.cos(a) * d, y: Math.sin(a) * d, tx: (r() - 0.5) * 0.9, ty: (r() - 0.5) * 0.9, h, w: l.radius * (k ? 0.4 + 0.25 * r() : 0.72) }; });
    for (const s of stacks) F.stamp([s.x - s.w * 2.2, s.y - s.w * 2.2, -1.5], [s.x + s.w * 2.2, s.y + s.w * 2.2, s.h + 0.4], rough(seg(s.x, s.y, -1.5, s.x + s.tx, s.y + s.ty, s.h, s.w * 1.35, s.w * 0.55), l.seed, 0.42, 1.5), 0.5);
    for (const s of stacks) F.stamp([s.x + s.tx - s.w, s.y + s.ty - s.w, s.h - 1.6], [s.x + s.tx + s.w, s.y + s.ty + s.w, s.h + 1], seg(s.x + s.tx, s.y + s.ty, s.h - 1.1, s.x + s.tx, s.y + s.ty, s.h + 1, s.w * 0.2, s.w * 0.34), 0.12, "cut");
    l.mouths = stacks.map((s) => [s.x + s.tx, s.y + s.ty, s.h, s.w]);
  } else if (l.type === "arch") {
    // Wind-cut hoops: a thick bent beam with strata.
    R = l.radius + 4; F = new Field([-R, -4, -2], [R, 4, l.height + 4], (2 * R) / cells);
    const P = (t) => [Math.cos(Math.PI * t) * l.radius, Math.sin(t * 9 + l.seed) * 0.9, Math.sin(Math.PI * t) * l.height - 1.5], w = 1 + 0.12 * l.radius;
    for (let i = 0; i < 14; i++) { const a = P(i / 14), b = P((i + 1) / 14), wa = w * (0.75 + 0.75 * Math.abs(2 * i / 14 - 1) ** 2), f = seg(...a, ...b, wa, w * (0.75 + 0.75 * Math.abs(2 * (i + 1) / 14 - 1) ** 2)); F.stamp(a.map((v, k) => Math.min(v, b[k]) - wa - 0.5), a.map((v, k) => Math.max(v, b[k]) + wa + 0.5), (x, y, z) => f(x, y, z) + 0.5 * fbm(l.seed, x * 0.5, y * 0.5, z * 0.5, 4) + 0.13 * Math.sin(z * 5 + 1.5 * fbm(l.seed + 1, x * 0.3, y * 0.3, z * 0.3, 2)), 0.8); }
  } else {
    // A cavern mouth: a rock shell with a warped tunnel through it.
    R = l.radius; F = new Field([-R * 1.2, -R, -2], [R * 1.2, R, l.height + 2], (2.4 * R) / cells);
    const n = (x, y, z) => fbm(l.seed, x * 0.17, y * 0.17, z * 0.17, 5);
    F.stamp([-R * 1.2, -R, -2], [R * 1.2, R, l.height + 2], (x, y, z) => { const shell = Math.max(Math.hypot(x / 1.15, z * (R / l.height) * 0.95) - R * 0.98, Math.abs(y) - R * 0.8) + 3.2 * n(x, y, z) - 1; const hole = Math.hypot(x / 1.1, (z + 0.5) * 1.05) - R * (0.64 + 0.07 * Math.sin(y * 0.4)) + 5 * (n(x + 30, y, z) - 0.5); const fang = z > l.height * 0.2 ? 9 * Math.max(0, fbm(l.seed + 5, x * 0.55, y * 0.55, 0, 3) - 0.56) : 0; return Math.max(shell, -(hole + fang)); }, 0.3);
  }
  return largest(F.mesh());
}
