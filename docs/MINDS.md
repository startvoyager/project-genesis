# Minds · method and limits

[Project Genesis](../README.md#minds) · [Engine](../public/mind.mjs) · [Study](../minds/study.mjs) · [Runs](../evidence/minds.json) · [Tests](../test/minds.test.mjs)

## Question

If cells steer with an evolvable neural network instead of a written rule, does avoidance of predators appear, and does it appear only when predators are present?

## Model

| Part | Definition |
|---|---|
| Brain | 11 inputs → 6 tanh units → 2 outputs. 80 weights, all heritable. |
| Inputs | Bias; for the nearest food, leviathan and neighbour within 120 units: sine of bearing, cosine of bearing, closeness (1 at contact, 0 at the edge of sight); own energy. Absent things read as zero. |
| Outputs | Turn: tanh, scaled to ±0.5 radians per tick. Swim: logistic, stride 0.5 to 2.4 units. |
| Energy | 16 per food particle within 8 units. Cost per tick 0.04 + 0.09 × swim². Division at 110, death at age 2,000. Population cap 160. |
| Inheritance | Each weight changes with probability 0.1 by a normal step of 0.3. Founders draw weights uniformly from ±0.6. |
| Leviathans | Four. Chase the nearest cell within 160 units at 2.1 per tick, kill within 10, then drift for 40 ticks. They do not evolve. |

There is no steering rule, no reward signal and no fitness function. Cells that eat divide; cells that are caught do not.

## Design

Seeds 100–131. Each seed runs twice from identical founders: four leviathans, or none. 30,000 ticks. Settings were chosen once, checked on seeds 1–3 only to confirm populations survive, and not changed afterwards.

**Probe.** Each living brain is shown a single stimulus at 36 bearings, closeness 0.7, with all other inputs empty and energy 0.5. The score is the mean of turn × sign(side). +1 always turns fully toward, −1 fully away.

**Arena.** 64 brains (the population, cycled if fewer) are placed in a fresh world, seed + 5000, with four leviathans. No food, hunger, ageing or birth. The count is cells caught in 1,500 ticks.

## Result

| | Founders | Control | Leviathans |
|---|---:|---:|---:|
| Leviathan probe | 0.000 | −0.011 | −0.386 |
| Food probe | 0.000 | 0.637 | 0.607 |
| Neighbour probe | — | −0.210 | −0.225 |
| Caught in arena, of 64 | 56.4 | 58.7 | 48.0 |

More avoidant with leviathans: 29 of 32 worlds (one-sided sign test p ≈ 1 × 10⁻⁶). Caught less in the arena: 26 of 32 (p ≈ 3 × 10⁻⁴). No world went extinct in either arm.

## Limits

- **The inputs point at the answer.** The network is handed the leviathan's bearing. Evolution had to discover the sign and strength of a response, which is a small search. This is evidence that selection alone can write a behaviour here. It says little about harder behaviours.
- **Modest protection.** Evolved cells are still caught 48 times in 64. The arena is closed, leviathans are nearly as fast as a cell at full effort, and four of them hunt at once.
- **Probe is artificial.** Brains never meet a leviathan with nothing else in view during evolution. The arena test exists to check that the probe score corresponds to behaviour.
- **One architecture, one set of constants.** Nothing was swept.
- **Showcase selection.** The film and brain diagram use world 130, picked for the largest arena gap (63 founders caught, 27 evolved).
- **Related work.** Evolving neural controllers for predator avoidance is a long-standing topic in artificial life and evolutionary robotics. This is a small, fully reproducible instance.

## Voices: a signalling channel

[Engine](../public/signal.mjs) · [Study](../minds/voices.mjs) · [Runs](../evidence/voices.json) · [Tests](../test/voices.test.mjs)

The brain gains a twelfth input (the nearest neighbour's signal from the previous tick) and a third output (its own signal, logistic, 0 to 1). 93 weights. Emitting costs 0.01 × signal per tick. Everything else is unchanged, including seeds 100–131, two arms and 30,000 ticks. Settings were checked on seeds 1–4 for survival only.

| Measure | Among leviathans | Without | Worlds above zero (of 32) | Two-sided sign test |
|---|---:|---:|---:|---:|
| Louder near a leviathan | 0.001 | 0.017 | 17 | 0.86 |
| Louder near food | 0.013 | 0.029 | 20 | 0.22 |
| Thrust change on hearing a call | 0.025 | −0.004 | 19 | 0.38 |
| Turn toward the caller | 0.014 | 0.030 | 16 | 1.00 |

Arena, cells caught of 64, populations evolved among leviathans: hearing intact 48.3, everyone deaf 49.2, everyone hearing coin-flip noise 47.4. Deafness was worse in 17 worlds and better in 13 (p = 0.59).

**Reading.** No evidence that the signal acquired a meaning or a use. The probes can detect one: a hand-wired alarm caller and a hand-wired listener each score 0.5 in the tests. The study has 32 worlds per arm, so a small effect could be missed. Individual-level selection gives no return on warning a neighbour; kin structure exists (one family usually takes over) but was not enough here.
