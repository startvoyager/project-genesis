// Seeded randomness for the World Engine. Every stochastic choice in terrain,
// bodies and ecology draws from one of these generators.
export function mulberry(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.gauss = () => Math.sqrt(-2 * Math.log(next() + 1e-12)) * Math.cos(2 * Math.PI * next());
  return next;
}

const hash = (seed, x, y, z) => {
  let h = seed ^ Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(z, 0x1b873593);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;

// Value noise in [-1, 1], in two or three dimensions.
export function noise(seed, x, y, z = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
  const plane = (k) =>
    mix(mix(hash(seed, xi, yi, k), hash(seed, xi + 1, yi, k), u), mix(hash(seed, xi, yi + 1, k), hash(seed, xi + 1, yi + 1, k), u), v);
  const a = plane(zi);
  return 2 * (w ? mix(a, plane(zi + 1), w) : a) - 1;
}
export function fbm(seed, x, y, z = 0, octaves = 5, gain = 0.5) {
  let s = 0, a = 1, n = 0;
  for (let o = 0; o < octaves; o++) {
    s += a * noise(seed + o * 101, x, y, z);
    n += a;
    a *= gain;
    // Rotate each octave so lattice directions do not line up.
    [x, y] = [2.02 * (0.8 * x - 0.6 * y), 2.02 * (0.6 * x + 0.8 * y)];
    z *= 2.02;
  }
  return s / n;
}
export function ridged(seed, x, y, octaves = 6) {
  let s = 0, a = 1, n = 0, prev = 1;
  for (let o = 0; o < octaves; o++) {
    const r = (1 - Math.abs(noise(seed + o * 131, x, y))) ** 2;
    s += a * r * prev;
    n += a;
    prev = r;
    a *= 0.5;
    [x, y] = [2.03 * (0.8 * x - 0.6 * y), 2.03 * (0.6 * x + 0.8 * y)];
  }
  return s / n;
}
