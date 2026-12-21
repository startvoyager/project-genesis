# Strength in numbers · method and limits

[Project Genesis](../README.md#strength-in-numbers) · [Model](../atlas/swarm.mjs) · [Statistics](../atlas/swarm-stats.mjs) · [Runs](../evidence/swarm.json) · [Summary](../evidence/swarm-summary.json) · [Tests](../test/swarm.test.mjs)

## Question

Does a heritable tendency to school persist longer when schooling protects against predators? The study changes one thing between twin pools: the presence of five leviathans.

## Model

`SwarmWorld` extends the [base ecology](../public/world.mjs). Food, movement, feeding, division, the 1,800-tick lifespan and the 240-cell cap are unchanged. Hunters still evolve from diet, as in the base world.

| Addition | Rule |
|---|---|
| Gene `flock` | Founders draw it uniformly from [0, 0.3). It is inherited and mutated like the other four genes: a 16% chance per birth of an additive change in [−0.18, 0.18], clipped to [0, 1]. |
| Schooling turn | After turning toward food or prey, a cell computes a goal from neighbours of its own feeding mode inside its sensory radius: mean heading, plus 0.6 × the direction to their centre scaled by the radius, plus separation from anyone within 10 units. It turns 0.5·*f* of the way toward that goal. |
| Cost | 0.01·*f* energy per tick, on top of the base cost. |
| Leviathans | 5 per treatment pool. Stride 2.6 units per tick; the fastest possible cell moves 2.32. Each chases the nearest cell within 160 units and kills on contact (10 units). After a kill it drifts at 0.8 for 40 ticks. Leviathans do not eat, reproduce, evolve or die. |
| Confusion effect | A target with flock *f* and *n* grazers within 50 units escapes with probability *f*(1 − 1/(1+*n*)). Evolved hunters face the same check. |

The control pool runs every rule above with zero leviathans. Both pools in a pair start from the same founders and food.

Schooling is a programmed behaviour. What evolves is how strongly a lineage expresses it. The study asks about the strength of a hard-coded behaviour, not its origin.

## Panels

The rule constants (`RULES` in [swarm.mjs](../atlas/swarm.mjs)) were chosen by comparing a handful of settings on **development seeds 900–915**. They were then frozen.

| Panel | Seeds | Purpose | More flock with leviathans | Sign test (one-sided) |
|---|---|---|---:|---:|
| Development | 900–915 | Tuning | 14 / 16 | 0.002 |
| First held-out | 734–749 | Run once after freezing | 8 / 15 | 0.500 |
| Extended held-out | 1000–1063 | Added after the first panel was inconclusive | 40 / 56 | 0.001 |
| Both held-out panels | 80 seeds | Headline | 48 / 71 | 0.002 |

The extended panel was added *after* seeing the first held-out result. Nothing else changed. We publish all three panels so readers can weigh that decision themselves.

## Outcome measures

Measured at tick 10,000, averaged over living grazers:

- **flock**: the mean gene value.
- **order**: for each grazer with neighbours inside 40 units, the mean cosine of the heading difference, averaged over those grazers. 1 means moving in step. Grazers converging on the same food also align, so this is high in both pools.

The bootstrap resamples the 71 paired differences 20,000 times with a fixed generator.

## Limits

- **Survivorship.** 9 of 80 leviathan pools went extinct and are excluded from paired comparisons. If predation removed low-flock worlds preferentially, the effect is overstated.
- **Decline, not rise.** The mean gene falls in both pools. Under these rules, predation slows the loss of schooling. It does not drive schooling up from low values on average.
- **One ecology.** All numbers depend on the constants above. Different costs or radii can remove the effect. The development scan included settings where it was absent.
- **Related work.** Evolving swarming under predator confusion is an established line of research in artificial life (for example Olson et al., *J. R. Soc. Interface*, 2013). Project Genesis 03 is a small, reproducible instance of that idea, not a new finding about it.

## Reproduce

~~~bash
node atlas/swarm.mjs        # 192 runs → evidence/swarm.json, evidence/swarm-course.json
node atlas/swarm-stats.mjs  # → evidence/swarm-summary.json
node --test                 # includes an exact replay of seed 734, both arms
~~~
