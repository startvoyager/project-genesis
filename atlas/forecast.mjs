import { fit } from "./learner.mjs";
import { PairWorld, simulate, compare } from "./engine.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const seeds = Array.from({ length: 16 }, (_, i) => 9001 + i);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const fixed = (n) => +n.toFixed(5);

// The observer sees 120 ticks. Cell positions and abundance are compared
// before the forecast horizon. A missing founder contributes a full unit.
export function features(seed, missing) {
  const a = new PairWorld(seed),
    b = new PairWorld(seed, missing);
  let first = null,
    peak = 0;
  for (let tick = 1; tick <= 120; tick++) {
    a.step();
    b.step();
    const peers = new Map(b.cells.map((c) => [c.key, c]));
    let changed = 0;
    for (const c of a.cells) {
      const other = peers.get(c.key);
      if (
        !other ||
        c.energy !== other.energy ||
        c.x !== other.x ||
        c.y !== other.y
      )
        changed++;
      peers.delete(c.key);
    }
    changed += peers.size;
    if (changed && !first) first = tick;
    peak = Math.max(peak, changed);
  }
  return {
    seed,
    missing,
    first,
    peak,
    deltaN: b.cells.length - a.cells.length,
    earlyTV: compare(a.counts(), b.counts()).tv,
  };
}

function batch(ids) {
  return ids.flatMap((seed) =>
    Array.from({ length: 8 }, (_, j) => features(seed, 4 * j)),
  );
}

function prompt() {
  const { rows } = JSON.parse(readFileSync("evidence/pairs.json"));
  const calibration = batch(rows.map((r) => r.seed)).map((x) => ({
    ...x,
    flip: rows.find((r) => r.seed === x.seed).trials[x.missing].flip,
  }));
  return {
    task: "Estimate the probability that a single missing initial food particle changes the uniquely largest founder family at tick 5000. Forecast each query using only the supplied data. Use no tools.",
    definitions:
      "Features cover ticks 1-120. first = first observed difference in position, energy or cell membership (null if none), peak = largest affected cell count, deltaN = final early population difference, earlyTV = total variation in family shares at tick 120. Null flip means unresolved and excluded. Group by seed when interpreting examples.",
    output:
      "Return JSON only with keys rationale (a short testable hypothesis) and predictions (array of {seed,missing,p}, one per query, p in [0,1]).",
    calibration,
    queries: batch(seeds),
  };
}

export function validate(predictions, queries) {
  if (!Array.isArray(predictions) || predictions.length !== queries.length)
    throw Error("Wrong prediction count");
  const byKey = new Map(predictions.map((r) => [r.seed + "/" + r.missing, r]));
  return queries.map((q) => {
    const row = byKey.get(q.seed + "/" + q.missing);
    if (
      row?.seed !== q.seed ||
      row?.missing !== q.missing ||
      !Number.isFinite(row.p) ||
      row.p < 0 ||
      row.p > 1
    )
      throw Error("Missing, duplicate or invalid forecast");
    return row.p;
  });
}

function score(input, forecasts) {
  const controls = new Map(seeds.map((seed) => [seed, simulate(seed)]));
  const outcomes = input.queries.map(
    (q) => compare(controls.get(q.seed), simulate(q.seed, q.missing)).flip,
  );
  const scores = {};
  for (const [name, probs] of Object.entries(forecasts)) {
    const errors = probs.flatMap((p, i) =>
      outcomes[i] === null ? [] : [(p - Number(outcomes[i])) ** 2],
    );
    scores[name] = errors.length ? fixed(mean(errors)) : null;
  }
  return {
    queries: outcomes.length,
    eligible: outcomes.filter((x) => x !== null).length,
    brier: scores,
  };
}

async function main() {
  const input = prompt();
  const [mode, path] = process.argv.slice(2);
  if (mode === "brief") return console.log(JSON.stringify(input));
  if (mode === "request") {
    const { ADA_URL, ADA_MODEL, ADA_API_KEY } = process.env;
    if (
      !ADA_URL ||
      !ADA_MODEL ||
      !ADA_API_KEY ||
      new URL(ADA_URL).protocol !== "https:"
    )
      throw Error("Set ADA_URL, ADA_MODEL and ADA_API_KEY");
    const response = await fetch(ADA_URL, {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + ADA_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: ADA_MODEL, input: JSON.stringify(input) }),
      signal: AbortSignal.timeout(600000),
    });
    if (!response.ok) throw Error("Endpoint HTTP " + response.status);
    const result = await response.json();
    const answer = JSON.parse(
      result.output
        .flatMap((x) => x.content ?? [])
        .filter((x) => x.type === "output_text")
        .map((x) => x.text)
        .join(""),
    );
    validate(answer.predictions, input.queries);
    writeFileSync(
      path ?? "forecast.local.json",
      JSON.stringify(
        {
          answer,
          model: result.model,
          id: result.id,
          createdAt: new Date().toISOString(),
        },
        null,
        2,
      ),
      { flag: "wx" },
    );
    return;
  }
  if (!["score", "baseline"].includes(mode))
    throw Error("Use brief, request, baseline or score FILE");
  const freq = mean(
    input.calibration.filter((x) => x.flip !== null).map((x) => Number(x.flip)),
  );
  const forecasts = {
    logistic: input.queries.map(fit(input.calibration)),
    coin: input.queries.map(() => 0.5),
    trainingRate: input.queries.map(() => freq),
  };
  if (mode === "score") {
    const record = JSON.parse(readFileSync(path));
    forecasts.submission = validate(
      (record.answer ?? record).predictions,
      input.queries,
    );
  }
  console.log(JSON.stringify(score(input, forecasts), null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();
