// Model creator: asks a language model to write the laws of the next universes.
// Target: GPT ADA through a Responses-compatible HTTPS endpoint.
//
//   ADA_URL      full endpoint, https only
//   ADA_MODEL    model identifier assigned to your account
//   ADA_API_KEY  bearer token; never written to disk by this module
//
// The model sees the law table, the life index definition and the vital signs
// of every universe tried so far. It returns JSON only. Nothing it writes is
// executed: answers are parsed, validated against LAWS and simulated.
import { LAWS, INTEGER } from "./universe.mjs";
import { WEIGHTS, TICKS } from "./vitals.mjs";

export function packet({ history, batch, round, rounds }) {
  const table = Object.entries(LAWS).map(([k, [d, min, max, meaning]]) => ({ law: k, default: d, min, max, integer: INTEGER.has(k), meaning }));
  const tried = [...history]
    .sort((a, b) => b.score.index - a.score.index)
    .slice(0, 24)
    .map(({ id, round, laws, hypothesis, score }) => ({ id, round, laws, hypothesis, vitals: { ...score, perSeed: undefined } }));
  return {
    task:
      "You are given an empty universe: a 1000 by 650 pool, 320 food particles and 64 founder cells with five heritable genes " +
      "(speed, sense, size, diet, flock). You cannot touch a cell. You can only set the laws of physics below. " +
      `Each universe you write runs for ${TICKS} ticks on several random seeds. Write laws under which life persists, ` +
      "hunters and grazers coexist, several founder lineages survive, genes stay varied and grazers school.",
    index: { formula: "100 * survival * (base + web*w + lineages*l + variety*v + schooling*s)", weights: WEIGHTS },
    laws: table,
    progress: { round, rounds, universesTried: history.length },
    tried,
    answer: {
      format: "JSON only, no prose outside it",
      shape: { universes: [{ hypothesis: "one sentence: what you expect and why, stated so a run can refute it", laws: "object with every law above" }] },
      count: batch,
    },
  };
}

export function parse(text, batch) {
  const start = text.indexOf("{"),
    end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("no JSON object in the answer");
  const { universes } = JSON.parse(text.slice(start, end + 1));
  if (!Array.isArray(universes) || !universes.length) throw new Error("answer has no universes");
  return universes.slice(0, batch).map((u) => ({ laws: u.laws, hypothesis: typeof u.hypothesis === "string" ? u.hypothesis.slice(0, 400) : null }));
}

export function model(env = process.env) {
  const { ADA_URL, ADA_MODEL, ADA_API_KEY } = env;
  if (!ADA_URL || !ADA_MODEL || !ADA_API_KEY || new URL(ADA_URL).protocol !== "https:")
    throw new Error("Set ADA_URL (https), ADA_MODEL and ADA_API_KEY to run the model creator");
  const transcript = [];
  return {
    name: "model",
    model: ADA_MODEL,
    transcript,
    async propose(state) {
      const input = JSON.stringify(packet(state));
      const response = await fetch(ADA_URL, {
        method: "POST",
        redirect: "error",
        headers: { Authorization: "Bearer " + ADA_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ model: ADA_MODEL, input }),
        signal: AbortSignal.timeout(300000),
      });
      if (!response.ok) throw new Error("creator request returned HTTP " + response.status);
      const result = await response.json();
      const text = (result.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === "output_text").map((c) => c.text).join("\n");
      // The returned identifier is kept so a score can be attributed honestly.
      transcript.push({ round: state.round, time: new Date().toISOString(), responseId: result.id ?? null, returnedModel: result.model ?? null, input, text });
      return parse(text, state.batch);
    },
  };
}
