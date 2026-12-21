function ratio(rows) {
  const trials = rows.flatMap((r) => r.trials);
  const eligible = trials.filter((t) => t.flip !== null);
  return eligible.length
    ? eligible.filter((t) => t.flip).length / eligible.length
    : null;
}

// One control is shared by all interventions in a seed. Keep them together.
export function summarize(rows) {
  let state = 431;
  const draw = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dist = [];
  for (let i = 0; i < 2000; i++) {
    const r = ratio(rows.map(() => rows[Math.floor(draw() * rows.length)]));
    if (r !== null) dist.push(r);
  }
  dist.sort((a, b) => a - b);
  const trials = rows.flatMap((r) => r.trials);
  const sample = rows
    .flatMap((r) => r.trials.map((t) => ({ ...t, seed: r.seed })))
    .filter((t) => t.flip && t.tv === 1)
    .at(0);
  return {
    seeds: rows.length,
    pairs: trials.length,
    eligible: trials.filter((t) => t.flip !== null).length,
    flips: trials.filter((t) => t.flip).length,
    rate: ratio(rows),
    clusterInterval: dist.length
      ? [0.025, 0.975].map((p) => dist[Math.floor(p * dist.length)])
      : null,
    disjoint: trials.filter((t) => t.tv === 1).length,
    unchangedCounts: rows.reduce(
      (n, r) =>
        n +
        r.trials.filter((t) => t.counts.every((v, i) => v === r.control[i]))
          .length,
      0,
    ),
    firstDisjointFlip: sample ? [sample.seed, sample.missing] : null,
  };
}
