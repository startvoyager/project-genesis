// The Genesis genome: 19 body genes and 5 behaviour genes.
// Body genes lie in [0, 1]; behaviour genes are steering weights in [-1, 1].
export const BODY = {
  length: "spine length", girth: "body radius", taper: "where the mass sits: 0 rear, 1 front",
  segments: "depth of the body rings", symmetry: "above 0.6 limbs ring the axis; below, they come in left-right pairs",
  limbs: "number of limbs", limbLength: "reach of each limb", limbPlace: "limb position along the spine",
  stance: "0 flat fins, 1 standing legs", jaw: "mandibles and bite", fan: "filtering bristles around the mouth",
  eyes: "number of eyes", eyeSize: "eye radius and sensory range", armor: "overlapping dorsal plates",
  spines: "dorsal spikes", tail: "tail length and tail fin", hue: "pigment", pattern: "contrast of the bands", glow: "photophores",
};
export const BEHAVIOUR = {
  wFood: "toward (+) or away from (-) the nearest food or prey", wFlee: "away from (+) or toward (-) the nearest threat",
  wAlign: "match (+) or oppose (-) neighbours' heading", wCohere: "toward (+) or away from (-) neighbours' centre",
  wSpace: "keep (+) or give up (-) personal space",
};
export const GENES = [...Object.keys(BODY), ...Object.keys(BEHAVIOUR)];
const low = (g) => (g in BODY ? 0 : -1);
const clamp = (g, v) => Math.min(1, Math.max(low(g), v));

export const make = (genes = {}) => Object.fromEntries(GENES.map((g) => [g, clamp(g, genes[g] ?? (g in BODY ? 0.5 : 0))]));
export const random = (rand, range = {}) =>
  Object.fromEntries(GENES.map((g) => { const [a, b] = range[g] ?? (g in BODY ? [0, 1] : [-0.2, 0.2]); return [g, clamp(g, a + (b - a) * rand())]; }));
// Each gene changes independently with probability `rate` by a normal step.
export function mutate(genome, rand, rate = 0.12, step = 0.1) {
  const child = {};
  for (const g of GENES) child[g] = rand() < rate ? clamp(g, genome[g] + rand.gauss() * step * (g in BODY ? 1 : 1.6)) : genome[g];
  return child;
}
export function validate(genome) {
  const errors = [];
  for (const g of GENES) {
    const v = genome?.[g];
    if (typeof v !== "number" || !Number.isFinite(v)) errors.push(`${g} must be a number`);
    else if (v < low(g) || v > 1) errors.push(`${g} must lie in [${low(g)}, 1]`);
  }
  for (const g of Object.keys(genome ?? {})) if (!GENES.includes(g)) errors.push(`unknown gene ${g}`);
  return errors;
}

// Counts that a continuous gene switches on. Shared by the mesh and the physics.
export const counts = (g) => ({
  radial: g.symmetry > 0.6,
  limbs: g.symmetry > 0.6 ? 3 + Math.round(g.limbs * 6) : Math.round(g.limbs * 4),
  eyes: Math.round(g.eyes * 3),
  rings: 3 + Math.round(g.length * 6),
  spines: g.spines > 0.15 ? 3 + Math.round(g.spines * 7) : 0,
  bristles: g.fan > 0.25 ? 8 + Math.round(g.fan * 14) : 0,
});
// Half-length and radius profile of the trunk, t from 0 (tail end) to 1 (head).
export const halfLength = (g) => 0.75 + 1.25 * g.length;
export function radius(g, t) {
  const peak = 0.32 + 0.38 * g.taper;
  const u = t < peak ? t / peak : (1 - t) / (1 - peak);
  const hull = Math.pow(Math.max(0, u * (2 - u)), 0.62);
  const ring = 1 - 0.2 * g.segments * (0.5 + 0.5 * Math.cos(2 * Math.PI * counts(g).rings * t));
  return (0.2 + 0.62 * g.girth) * hull * ring + 0.03;
}
