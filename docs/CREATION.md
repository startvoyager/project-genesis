# The creation loop · method and limits

[Project Genesis](../README.md#how-a-universe-gets-made) · [Loop](../ada/create.mjs) · [Universe](../ada/universe.mjs) · [Life index](../ada/vitals.mjs) · [Model interface](../ada/model.mjs) · [Archive](../evidence/creation.json)

## Question

A creator may set 23 physical constants and nothing else. How alive can it make a universe, and can it say why before the run?

## What is fixed

The pool (1000 × 650), 320 initial food particles, 64 founders with five genes, the steering rules, the order in which cells act and the 240-cell cap. `Universe` extends the Project Genesis 03 world; with default laws the two produce identical states, checked in `test/creation.test.mjs`.

## One round

1. The creator receives `packet()`: the law table, the index definition and the 24 best universes so far with laws, hypotheses and vital signs.
2. It returns up to six `{ hypothesis, laws }` objects.
3. `validate()` rejects any set with a missing, unknown, non-numeric, non-integer (where required) or out-of-range law. Rejections are logged and never scored.
4. Each valid set runs 6,000 ticks on training seeds 11–14. `examine()` averages the vital signs.

Twenty rounds of six give 120 universes. The best by training index is then run once on held-out seeds 2000–2015 beside the hand-written laws.

## Creators

| Creator | What it is | Status |
|---|---|---|
| `reference-es` | Evolution strategy. Each proposal copies one of the four best law sets and perturbs each law with probability 0.35 by a normal step of 15% of its range. Seeded, deterministic. | Archived |
| `model` | A language model behind a Responses-compatible endpoint. Designed for GPT ADA. | Interface only; no run archived |

## Reference result

| | Hand-written | Found |
|---|---:|---:|
| Life index, training seeds | 54.8 | 93.6 |
| Life index, 16 held-out seeds | 54.7 | 92.1 |
| Extinct held-out universes | 1 | 0 |
| Food web | 0.49 | 1.00 |
| Lineages | 0.26 | 0.95 |
| Variety | 0.34 | 0.97 |
| Schooling | 0.56 | 0.57 |

## Limits

- **The index can be gamed.** Variety is the spread of gene values among the living. A high mutation rate raises it directly. The found laws doubled both mutation settings. A stricter index would measure heritable differences between lineages.
- **Plenty is easy.** Zero trait costs and more rain make survival trivial. The result says the hand-written laws were harsh, more than it says anything about design skill.
- **One run of one optimizer.** A different seed for the reference creator would find different laws. We have not measured that spread.
- **Short universes.** 6,000 ticks is a few generations. The eternal pool shows lineage counts keep collapsing long after that.
- **Model attribution.** A model run records the identifier and response IDs the endpoint returns. That is evidence of what the endpoint claimed, and should be checked against account records before a score is published under a model's name.
- **Selection.** The best of 120 is chosen on training seeds, so its training score is optimistic. The held-out figure is the one to quote.

## What a model has to show

Beating 92 on held-out seeds with the same budget is one bar. Two more matter: reaching a high index with non-zero trait costs and default mutation, and writing hypotheses that the runs confirm more often than chance. The archive stores each hypothesis beside its result so that can be scored.
