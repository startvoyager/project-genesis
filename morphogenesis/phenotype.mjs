// What a body can do. The ecology never reads a body gene directly: it reads
// these quantities, so a gene matters only through the shape it builds.
import { counts, halfLength, radius } from "./genome.mjs";

export function phenotype(g, physics = { gravity: 1, drag: 1 }, habitat = "swim") {
  const c = counts(g), L = halfLength(g), N = 24;
  let volume = 0, frontal = 0;
  for (let i = 0; i < N; i++) { const r = radius(g, (i + 0.5) / N); volume += Math.PI * r * r * ((2 * L) / N); frontal = Math.max(frontal, Math.PI * r * r); }
  const limbCount = c.radial ? c.limbs : 2 * c.limbs, limbLength = 0.35 + 1.25 * g.limbLength;
  const limbMass = limbCount * limbLength * 0.045, fin = 1 - g.stance;
  const mass = volume + limbMass + 0.35 * g.armor * volume + 0.12 * g.tail + 0.1 * g.jaw;
  // Fins and tail push on a fluid; legs push on the ground.
  const paddle = limbCount * limbLength * 0.1 * (0.25 + 0.75 * fin) + 0.9 * g.tail * (0.4 + 0.6 * L / 2);
  const legs = Math.min(limbCount, 6) * 0.16 * (0.4 + 0.6 * g.limbLength) * g.stance;
  const sail = limbCount * limbLength * 0.22 * fin + 0.25 * g.tail;
  const slender = frontal * (1 + 0.5 * g.spines + 0.4 * g.fan) / Math.sqrt(L);
  const thrust = habitat === "swim" ? 0.08 + paddle : habitat === "walk" ? 0.05 + legs : 0.06 + 0.6 * paddle + 0.4 * legs;
  const speed = Math.min(1.6, 0.95 * Math.sqrt(thrust / (0.12 + 0.55 * physics.drag * slender + 0.22 * mass * (habitat === "walk" ? physics.gravity : 1))));
  const lift = Math.min(1, sail / (0.25 + 1.6 * mass * physics.gravity));
  return {
    mass, speed, lift,
    sense: 5 + 20 * Math.min(1, (0.35 + 0.22 * c.eyes) * g.eyeSize * (c.eyes ? 1 : 0.35) + 0.12),
    bite: g.jaw * (0.45 + 0.55 * g.girth) * (0.7 + 0.3 * g.taper),
    guard: 0.6 * g.armor + 0.35 * (c.spines ? g.spines : 0),
    graze: (1 - 0.85 * g.jaw) * (habitat === "walk" ? 1 - 0.35 * g.fan : 0.75 + 0.45 * g.fan),
    hunter: g.jaw > 0.5,
    upkeep: 0.012 + 0.03 * Math.pow(mass, 0.75) + 0.012 * c.eyes * g.eyeSize + 0.01 * g.armor + 0.006 * g.spines + 0.004 * limbCount * limbLength + 0.006 * g.fan + 0.004 * g.glow + 0.008 * g.jaw,
  };
}
