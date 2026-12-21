// Reference creator: an evolution strategy with no language model.
// It proposes laws by mutating the best universes found so far. This is the
// score a reasoning model has to beat with the same budget.
import { LAWS, INTEGER, defaults } from "./universe.mjs";

export function reference(seed = 4) {
  let s = seed >>> 0;
  const rand = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  return {
    name: "reference-es",
    model: null,
    async propose({ history, batch }) {
      const elite = [...history].sort((a, b) => b.score.index - a.score.index).slice(0, 4);
      return Array.from({ length: batch }, (_, i) => {
        const parent = elite.length ? elite[i % elite.length].laws : defaults();
        const laws = {};
        for (const [key, [, min, max]] of Object.entries(LAWS)) {
          let v = parent[key];
          if (rand() < 0.35) v += gauss() * 0.15 * (max - min);
          v = Math.min(max, Math.max(min, v));
          laws[key] = INTEGER.has(key) ? Math.round(v) : +v.toFixed(4);
        }
        return { laws, hypothesis: null };
      });
    },
  };
}
