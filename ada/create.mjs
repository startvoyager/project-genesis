// The creation loop.
//
//   node ada/create.mjs                 reference creator -> evidence/creation.json
//   node ada/create.mjs --model         model creator (GPT ADA) -> evidence/creation-model.json
//   node ada/create.mjs --packet        print the exact first packet a model would receive
//
// Each round the creator writes `batch` sets of laws. Every valid set is run
// on the training seeds and scored. The creator then sees all vital signs and
// writes again. After the last round the best universe is run once on
// held-out seeds next to the hand-written Project Genesis 03 laws.
import { writeFileSync } from "node:fs";
import { validate, defaults } from "./universe.mjs";
import { examine } from "./vitals.mjs";
import { reference } from "./reference.mjs";
import { model, packet } from "./model.mjs";

export const TRAIN = [11, 12, 13, 14];
export const HELD_OUT = Array.from({ length: 16 }, (_, i) => 2000 + i);

export async function create(creator, { rounds = 20, batch = 6, log = () => {} } = {}) {
  const history = [];
  const rejected = [];
  const hand = { id: 0, round: 0, laws: defaults(), hypothesis: "Project Genesis 03 laws, written by hand", score: examine(defaults(), TRAIN) };
  history.push(hand);
  for (let round = 1; round <= rounds; round++) {
    const proposals = await creator.propose({ history, batch, round, rounds });
    for (const p of proposals) {
      const errors = validate(p.laws);
      if (errors.length) {
        rejected.push({ round, errors });
        continue;
      }
      history.push({ id: history.length, round, laws: p.laws, hypothesis: p.hypothesis, score: examine(p.laws, TRAIN) });
    }
    const best = history.reduce((a, b) => (b.score.index > a.score.index ? b : a));
    log({ round, tried: history.length - 1, best: best.score.index, bestId: best.id });
  }
  const best = history.reduce((a, b) => (b.score.index > a.score.index ? b : a));
  return {
    creator: creator.name,
    model: creator.model,
    rounds,
    batch,
    train: TRAIN,
    heldOutSeeds: HELD_OUT,
    best: best.id,
    heldOut: { hand: examine(defaults(), HELD_OUT), created: examine(best.laws, HELD_OUT) },
    rejected,
    history,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes("--packet")) {
    console.log(JSON.stringify(packet({ history: [], batch: 6, round: 1, rounds: 20 }), null, 2));
  } else {
    const useModel = process.argv.includes("--model");
    const creator = useModel ? model() : reference();
    const result = await create(creator, { log: (r) => console.error(JSON.stringify(r)) });
    const out = useModel ? "evidence/creation-model.json" : "evidence/creation.json";
    writeFileSync(out, JSON.stringify(result, null, 1) + "\n");
    if (useModel) writeFileSync("evidence/creation-model.transcript.local.json", JSON.stringify(creator.transcript, null, 1) + "\n");
    console.log(JSON.stringify({ out, best: result.history[result.best].score, heldOut: result.heldOut }, null, 1));
  }
}
