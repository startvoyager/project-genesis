// Paired summary of evidence/swarm.json. Each seed contributes one pair.
// Prints JSON and writes evidence/swarm-summary.json.
import { readFileSync, writeFileSync } from "node:fs";

const { runs, panels } = JSON.parse(readFileSync("evidence/swarm.json"));

// Exact one-sided sign test: P(X >= k) for X ~ Binomial(n, 1/2).
function sign(k, n) {
  let p = 0,
    c = 1;
  for (let i = 0; i <= n; i++) {
    if (i >= k) p += c;
    c = (c * (n - i)) / (i + 1);
  }
  return p / 2 ** n;
}

// Percentile bootstrap of the mean paired difference, fixed generator.
function bootstrap(diffs, draws = 20000) {
  let s = 20261221 >>> 0;
  const rand = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const means = [];
  for (let b = 0; b < draws; b++) {
    let t = 0;
    for (let i = 0; i < diffs.length; i++) t += diffs[Math.floor(rand() * diffs.length)];
    means.push(t / diffs.length);
  }
  means.sort((a, b) => a - b);
  return [means[Math.floor(draws * 0.025)], means[Math.floor(draws * 0.975)]];
}

const r4 = (x) => +x.toFixed(4);
const summary = {};
for (const panel of [...Object.keys(panels), "held-out"]) {
  const pick = runs.filter((r) =>
    panel === "held-out" ? r.panel !== "development" : r.panel === panel,
  );
  const pairs = [];
  let extinct = { leviathans: 0, control: 0 };
  for (const t of pick.filter((r) => r.leviathans)) {
    const c = pick.find((r) => r.seed === t.seed && !r.leviathans);
    if (t.flock === null) extinct.leviathans++;
    if (c.flock === null) extinct.control++;
    if (t.flock === null || c.flock === null) continue;
    pairs.push({ seed: t.seed, flock: t.flock - c.flock, order: t.order - c.order, t, c });
  }
  const mean = (k, side) => r4(pairs.reduce((s, p) => s + p[side][k], 0) / pairs.length);
  const diffs = pairs.map((p) => p.flock);
  const higher = diffs.filter((d) => d > 0).length;
  const aligned = pairs.filter((p) => p.order > 0).length;
  summary[panel] = {
    seeds: pick.length / 2,
    resolved: pairs.length,
    extinct,
    flock: { leviathans: mean("flock", "t"), control: mean("flock", "c") },
    order: { leviathans: mean("order", "t"), control: mean("order", "c") },
    higherFlock: higher,
    signTest: r4(sign(higher, pairs.length)),
    meanDifference: r4(diffs.reduce((a, b) => a + b, 0) / diffs.length),
    bootstrap95: bootstrap(diffs).map(r4),
    higherOrder: aligned,
  };
}
writeFileSync("evidence/swarm-summary.json", JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
