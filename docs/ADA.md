# GPT-Ada / the 120-tick challenge

[Atlas](../README.md) · [Forecast protocol](../atlas/forecast.mjs) · [Fitted comparator](../atlas/learner.mjs) · [Recorded scores](../evidence/baselines.json)

> This page covers the forecaster's seat. The creator's seat, where a model writes the laws of a universe, is described in [CREATION.md](CREATION.md).

**Can an early disturbance reveal which ecological histories will diverge?** The forecaster sees 2.4% of the timeline. It assigns a probability to a change in the leading founder family at the end.

The task is designed for GPT-Ada through an authorized [Voyager](https://openai.com/index/voyager/) integration. The adapter can also evaluate an independently submitted forecast. This edition contains the prompt generator, measured comparators and scoring code. A GPT-Ada result requires a connected run and a retained response.

## The contract

~~~mermaid
flowchart TD
  A[Paired engine] --> B[Observe ticks 1 to 120]
  B --> C[256 calibration cases]
  B --> D[128 unseen queries]
  C --> E[Evidence packet]
  D --> E
  E --> F[GPT-Ada forecast]
  E --> G[Logistic comparator]
  F --> H[Validate probabilities]
  H --> I[Score against tick 5000]
  G --> I
  A --> J[Independent full replay]
  J --> I
~~~

Seeds 731–762 supply eight calibration interventions each. Seeds 9001–9016 supply eight queries each. Both sets use particle indices 0, 4, 8, 12, 16, 20, 24 and 28. Each query is keyed by seed and missing index. The evaluator computes final outcomes locally. The model receives no query labels. The code and seeds are public, so this is an inspectable challenge with an honor system, not a secret test set.

| Input | Meaning |
|---|---|
| first | First tick with a change in position, energy or cell membership. Null if undetected. |
| peak | Maximum number of affected cells at a single early tick, matching by lineage key |
| deltaN | Edited population minus control population at tick 120 |
| earlyTV | Total variation in family shares at tick 120 |
| flip | Available on calibration rows only. Null denotes an unresolved endpoint. |

The prompt asks for a short falsifiable hypothesis and one probability per query. The validator rejects missing, duplicated, foreign or nonnumeric entries and probabilities outside [0,1]. The report is data. The runner never evaluates model-generated source code.

## Run with your access

~~~bash
# Local, no network. Inspect the complete model input.
node atlas/forecast.mjs brief > packet.local.json

# A separate local experiment computes the three comparators.
node atlas/forecast.mjs baseline

# This command sends the packet to your configured provider.
node atlas/forecast.mjs request forecast.local.json
node atlas/forecast.mjs score forecast.local.json
~~~

Set ADA_URL to the full HTTPS endpoint, ADA_MODEL to the identifier assigned to your account, and ADA_API_KEY in your shell or secret store. The client expects a Responses-compatible request with model and input fields, and response output items containing output_text. Use your provider's actual interface. If it differs, submit the packet manually and use the offline importer below.

An online request writes a new record containing the returned model identifier, response ID, local capture time and parsed answer. Check the identifier against your access records before attributing a score. A manually authored file alone cannot prove model provenance.

### Offline interface

Save the returned object locally. The shape below illustrates one row. A valid submission contains all 128 distinct rows.

~~~json
{
  "rationale": "State a testable relationship between an early feature and the final outcome.",
  "predictions": [
    { "seed": 9001, "missing": 0, "p": 0.5 }
  ]
}
~~~

~~~bash
node atlas/forecast.mjs score answer.local.json
~~~

For a publication, retain the exact input packet, the response metadata, the repository commit and the score. Record any retries and changes to the prompt. Never commit a key or a private provider URL.

## What counts as a win?

The Brier score averages squared probability errors over resolved pairs. Lower is better. A constant forecast of 0.5 scores exactly 0.25. On 125 resolved queries, our fitted logistic model scored 0.25662 and calibration prevalence scored 0.25679. Three queries lacked unique leaders.

The [local learner](../atlas/learner.mjs) encodes observed divergence, time of onset, log-transformed peak affected population, absolute population gap and early TV. It standardizes from resolved calibration cases, applies L2 weight decay of 0.03 and takes 400 full-batch gradient steps at learning rate 0.15. The intercept is unpenalized.

A submitted score below 0.25 beats all three point estimates on this split. That result alone would be insufficient to establish generalization. Freeze the prompt, choose a fresh seed range and evaluate paired loss differences by seed before making a broader claim.
