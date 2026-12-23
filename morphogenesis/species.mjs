// Ten reference organisms. Their genomes are written by hand to span the
// morphospace; evolved lineages are recorded separately in evidence/simulation3d.
import { make } from "./genome.mjs";
const b = (o) => make({ wFood: 0.8, wFlee: 0.6, wSpace: 0.3, ...o });
export const SPECIES = [
  { id: "protos", name: "Protos", world: "abyss", role: "Primitive single cell", note: "No limbs, no jaw and no eyes. A soft hull with a ring of bristles that wafts particles inward.",
    genome: b({ length: 0.02, girth: 0.62, taper: 0.55, segments: 0.04, symmetry: 0.4, limbs: 0, jaw: 0, fan: 0.42, eyes: 0, eyeSize: 0.1, armor: 0, spines: 0, tail: 0.05, hue: 0.46, pattern: 0.25, glow: 0.55 }) },
  { id: "catena", name: "Catena", world: "abyss", role: "Multicellular chain", note: "Deep rings divide the trunk into repeated chambers, the simplest route from one cell to many.",
    genome: b({ length: 0.95, girth: 0.2, taper: 0.5, segments: 1, symmetry: 0.3, limbs: 0, jaw: 0, fan: 0.3, eyes: 0, eyeSize: 0.2, armor: 0, spines: 0, tail: 0.3, hue: 0.12, pattern: 0.3, glow: 0.35 }) },
  { id: "velella", name: "Velella", world: "abyss", role: "Aquatic grazer", note: "Three pairs of broad fins and a heavy tail fin. Built to cruise between nutrient plumes.",
    genome: b({ length: 0.5, girth: 0.38, taper: 0.62, segments: 0.25, symmetry: 0.2, limbs: 0.72, limbLength: 0.55, limbPlace: 0.5, stance: 0.02, jaw: 0.05, fan: 0, eyes: 0.34, eyeSize: 0.55, armor: 0, spines: 0, tail: 0.8, hue: 0.52, pattern: 0.6, glow: 0.7, wAlign: 0.7, wCohere: 0.6 }) },
  { id: "corona", name: "Corona", world: "abyss", role: "Filter feeder", note: "Radial symmetry. Nine trailing arms hold station while a full crown of bristles sieves the water.",
    genome: b({ length: 0.22, girth: 0.6, taper: 0.7, segments: 0.3, symmetry: 0.95, limbs: 1, limbLength: 0.85, limbPlace: 0.35, stance: 0.1, jaw: 0, fan: 1, eyes: 0, eyeSize: 0.2, armor: 0, spines: 0, tail: 0, hue: 0.93, pattern: 0.35, glow: 0.85 }) },
  { id: "charon", name: "Charon", world: "abyss", role: "Aquatic predator", note: "Long mandibles, forward mass and two pairs of large eyes. The rift's ambush hunter.",
    genome: b({ length: 0.82, girth: 0.46, taper: 0.88, segments: 0.35, symmetry: 0.2, limbs: 0.5, limbLength: 0.5, limbPlace: 0.6, stance: 0.05, jaw: 0.95, fan: 0, eyes: 0.67, eyeSize: 0.75, armor: 0.1, spines: 0.45, tail: 0.95, hue: 0.03, pattern: 0.8, glow: 0.45 }) },
  { id: "bovid", name: "Tessera", world: "eden", role: "Terrestrial herbivore", note: "Three pairs of standing legs carry a deep gut. Jaws stay small; the bite is for leaves.",
    genome: b({ length: 0.48, girth: 0.56, taper: 0.45, segments: 0.18, symmetry: 0.1, limbs: 0.75, limbLength: 0.62, limbPlace: 0.5, stance: 1, jaw: 0.18, fan: 0, eyes: 0.34, eyeSize: 0.5, armor: 0.12, spines: 0, tail: 0.4, hue: 0.1, pattern: 0.55, glow: 0, wAlign: 0.4, wCohere: 0.5 }) },
  { id: "ferox", name: "Ferox", world: "eden", role: "Terrestrial predator", note: "Two pairs of long legs under a narrow trunk, with the mass thrown forward behind the jaws.",
    genome: b({ length: 0.62, girth: 0.32, taper: 0.8, segments: 0.2, symmetry: 0.1, limbs: 0.5, limbLength: 0.92, limbPlace: 0.52, stance: 1, jaw: 0.9, fan: 0, eyes: 0.67, eyeSize: 0.62, armor: 0.05, spines: 0.3, tail: 0.85, hue: 0.05, pattern: 0.85, glow: 0 }) },
  { id: "testudo", name: "Castellan", world: "eden", role: "Armored grazer", note: "Overlapping dorsal plates and paired spikes. Slow, heavy and hard to open.",
    genome: b({ length: 0.42, girth: 0.72, taper: 0.5, segments: 0.4, symmetry: 0.1, limbs: 1, limbLength: 0.3, limbPlace: 0.5, stance: 0.95, jaw: 0.14, fan: 0, eyes: 0.34, eyeSize: 0.3, armor: 1, spines: 0.72, tail: 0.5, hue: 0.22, pattern: 0.35, glow: 0 }) },
  { id: "aeolid", name: "Aeolid", world: "exogenesis", role: "Alien glider", note: "Four pairs of long flat limbs act as sails. In weak gravity they hold the body at spore height.",
    genome: b({ length: 0.7, girth: 0.16, taper: 0.55, segments: 0.5, symmetry: 0.2, limbs: 1, limbLength: 1, limbPlace: 0.5, stance: 0, jaw: 0.05, fan: 0.4, eyes: 1, eyeSize: 0.35, armor: 0, spines: 0, tail: 0.7, hue: 0.78, pattern: 0.7, glow: 0.6 }) },
  { id: "oculus", name: "Oculus", world: "exogenesis", role: "Alien sentinel", note: "Radial arms around a tall axis, six eyes at the crown and spines on every meridian.",
    genome: b({ length: 0.4, girth: 0.42, taper: 0.8, segments: 0.7, symmetry: 0.9, limbs: 0.5, limbLength: 1, limbPlace: 0.1, stance: 0.4, jaw: 0.3, fan: 0, eyes: 1, eyeSize: 0.9, armor: 0, spines: 0.65, tail: 0, hue: 0.6, pattern: 0.6, glow: 0.8 }) },
];
