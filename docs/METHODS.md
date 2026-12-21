# Methods · the one-particle intervention

[Atlas](../README.md) · [Engine](../atlas/engine.mjs) · [Counts](../evidence/pairs.json) · [Test suite](../test/atlas.test.mjs)

## 01 / Experimental unit

A seed selects 320 food coordinates and 64 founders. Each founder has an ID, a position, a heading, 65 energy units and four real-valued traits in [0,1]. For each integer seed from 731 through 762 we run one intact pool and 32 variants. Variant *j* deletes initial food array element *j*, using zero-based indices 0 through 31. No founder, parameter or boundary is edited.

That makes **1,056 distinct runs** and **1,024 paired comparisons**. The baseline for a given seed is reused. Each run lasts exactly 5,000 ticks, including any time after extinction. The sweep executes 5,280,000 world steps. The first 32 indices form a fixed panel, which covers 10% of initial positions in each pool.

![Exploded projection of the paired initial state](../plates/anatomy.svg)

The projection uses the actual coordinates of seed 734. The plates separate the shared founders, intact supply and edited supply for legibility. They occupy the same plane during simulation.

## 02 / Dynamics

| Inherited quantity | Operational effect | Cost or constraint |
|---|---|---|
| Speed *v* | Stride = 0.67 + 1.65v | Quadratic energy charge |
| Sense *s* | Search radius = 28 + 80s | Linear energy charge |
| Size *b* | Contact distance = 6 + 6b | Linear energy charge |
| Diet *d* | Hunting enabled above 0.72 | Hunters gain 6 from a particle, grazers gain 16 |

Every tick has a 55% chance of adding a particle while fewer than 450 are present. A living cell turns toward its nearest eligible target, can consume it inside the contact radius, moves, reflects at the rectangular boundary and pays

$$
E_{cost} = 0.048 + 0.085v^2 + 0.042s + 0.052b.
$$

Predation requires a size advantage above 0.16 and yields the smaller of 48 or 72% of prey energy. Cells move sequentially in array order. An earlier cell may eat a target before a later cell moves. This ordering is part of the model.

Age 1,800 and depleted energy are terminal. After removal, each survivor with at least 110 energy can divide once if the population is below 240. Parent and child split the available energy equally. Each trait independently has a 16% chance of an additive perturbation in [−0.18, 0.18], clipped to [0, 1]. Founder identity never changes. A family counts all living descendants of a founder, including that founder when alive.

## 03 / Why the noise source matters

Imagine two cells taking turns drawing numbers from a single list. Remove the first cell and the second inherits its random numbers. A tiny intervention can now move every agent, even without contact.

[PairWorld](../atlas/engine.mjs) keeps the original ecological rules in [World](../public/world.mjs) and changes how random draws are addressed. Founders use the base initializer. After initialization each action resets a local generator using stable integer keys.

| Event | Address | What stays paired |
|---|---|---|
| Food arrival | Seed and tick | Admission draw and proposed coordinates |
| Steering jitter | Lineage key and tick | Angular noise for a matched cell |
| Child traits | Parent key and local birth ordinal | Initial heading and mutation variates of corresponding children |

The global birth counter is for display. It never selects a child's random stream. The food cap can still block admission in just one branch. Two cells with the same genealogical key can experience different environments. The 32-bit mixer can collide, and these draws have no guarantee of statistical independence. Identical seeds across the original and paired engines need not produce identical outcomes.

## 04 / Endpoints

Let A and B be the two 64-element vectors of living descendant counts. A winner is the sole family with the largest count. A comparison is eligible for the leadership metric only if both vectors have exactly one winner. Neither branch went extinct in the archived panel. Ties account for all 20 exclusions.

For nonempty pools we also compute total variation between normalized family shares.

$$
D(A,B) = \frac{1}{2}\sum_{i=1}^{64}\left|\frac{A_i}{\sum_j A_j} - \frac{B_i}{\sum_j B_j}\right|.
$$

A distance of zero means identical shares, which can occur with different population sizes. A distance of one means disjoint surviving families. We round to eight decimals. With the population capped at 240, a shared family contributes at least 1/240 overlap. Rounding cannot turn a nonzero overlap into a disjoint result. The archive also counts exactly equal endpoint vectors separately.

## 05 / Uncertainty and selection

[The bootstrap](../atlas/statistics.mjs) draws 32 whole seed rows with replacement, recomputes the ratio of flips to eligible pairs, and repeats 2,000 times with generator seed 431. Sorted indices 50 and 1,950 give the reported percentile bounds. The interval describes variation across this specific seed panel. It cannot establish sensitivity in natural populations.

The illustrated pair is the first in ascending seed and deletion order with both a unique winner change and disjoint survivors. This selects for visual contrast. The full matrix shows how often less dramatic outcomes occur.

## 06 / Reproduction

Run from the root with Node.js 24.24.0, the version used for the archive. Native trigonometry and floating-point differences may propagate over long trajectories. A byte comparison is strongest on a matching platform.

~~~bash
node atlas/sweep.mjs 32 /tmp/genesis-check
diff evidence/pairs.json /tmp/genesis-check/pairs.json
diff evidence/summary.json /tmp/genesis-check/summary.json
node --test
~~~

Each row of [pairs.json](../evidence/pairs.json) stores a seed, its control vector and 32 trials. Each trial has a missing index, count vector, nullable flip and nullable total variation. Vector index zero maps to family 1. The tests recompute every comparison, check paired randomness, replay both sides of the feature case and verify the first positional divergence.

### Rebuild the plates

~~~bash
npm ci --prefix atlas
node atlas/architecture.mjs
node atlas/mesh.mjs
bash atlas/film.sh
~~~

The film script needs FFmpeg with libx264 and the GIF palette filters. Inter and DejaVu Sans Mono provide the intended typography. Font fallback can change spacing. The cover is generated concept art. All other atlas figures use simulation data.

The renderer samples every tenth tick. Shorter lives can fall between samples. Time is the long axis in the motion projection. The two remaining axes are pool coordinates. The STL uses only endpoint survivors with at least two recorded positions. Its hexagonal tubes connect every third sample and the final point. The two pools have distinct vertical offsets and tube radius is a display choice. Intersecting paths make this a viewing model, unsuitable for fabrication without further processing.
