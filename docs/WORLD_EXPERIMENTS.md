# Five experiments in three dimensions

[Project](../README.md) · [World engine](WORLD_ENGINE.md) · [Morphogenesis](MORPHOGENESIS.md)

Rules and constants were settled on development seeds 1 to 6. The runs below use seeds from 100 up and were each done once.

| Programmed | Left to evolution |
|---|---|
| Physics, energy accounting, perception, the form of five steering terms, contact feeding, inheritance, mutation | The size and sign of every steering weight, every body gene, who hunts, who survives |

P values are two-sided exact sign tests on paired seeds, without correction for the number of comparisons. Read a single value near 0.05 as a hint.

## A. Does hunting appear?

Sixteen Abyss populations start with jaws too small to take prey. **With mutation, hunters appeared in 3 of 16 worlds and killed in 2. Without mutation, in none.** Kills supplied about 0.1% of the energy that entered the food web, so hunting here is a rare event, not a stable trade.

![Hunters over time](../plates/w3-hunting.png)

## B. Do animals learn to move together?

Each seed evolves twice, with and without five permanent predators. The survivors then face the same trial.

**Fear evolved; flocking did not.** The weight for moving away from danger was above zero in 12 of 15 hunted populations (p = 0.035). Hunted populations lost fewer animals in the trial in 11 of 13 decisive pairs (p = 0.022). The weight for matching neighbours stayed at zero (9 of 15, p = 0.61). Steering weights written by hand still did best, with 16 of 100 caught against 35.

![Steering weights and catches](../plates/w3-together.png)

## C. One line of descent

Twelve populations ran for 16,000 ticks with every birth recorded. The longest line reached 38 generations, in Exogenesis, seed 100. The picture shows seven ancestors from that line, each grown from its archived genome.

![Seven ancestors](../media/renders/lineage-strip.jpg)
![Distance from the founder](../plates/w3-lineage.png)

A single lineage shows change, not adaptation. Drift alone would also move it.

## D. Do worlds shape bodies?

The same founders evolve in all three worlds, over twelve seeds. **Exogenesis made thinner bodies than Abyss in 11 of 12 seeds** (p = 0.006) and than Eden in 10 of 12 (p = 0.039). Symmetry, fan and armor each separated at least one pair at p = 0.039. Fifty-seven comparisons were made, so about three would fall below 0.05 by chance.

**Local adaptation was not found.** Populations moved to another world did not breed worse there than the locals (p between 0.15 and 0.77).

![Mean genes in three worlds](../plates/w3-worlds.png)

## E. One changed law

Each Eden has two twins. One has gravity raised to 1.6. The other is missing a single plant.

**The missing plant moved history further than the heavier world did.** Final distance from the original was 0.80 for the plant and 0.52 for gravity, and gravity led in only 3 of 15 seeds (p = 0.035). Heavier gravity did leave a trace of its own: bodies ended lighter in 12 of 15 seeds (p = 0.035). One heavy world died out.

![Two kinds of twin](../plates/w3-twins.png)

## Reproduce

~~~bash
node simulation3d/experiments.mjs        # all five, about half an hour
node simulation3d/experiments.mjs A      # one
python3 atlas/worlds-plate.py            # figures
node --test test/worlds.test.mjs         # replays archived runs
~~~

Raw runs: [A](../evidence/simulation3d/A.json) · [B](../evidence/simulation3d/B.json) · [C](../evidence/simulation3d/C.json) · [D](../evidence/simulation3d/D.json) · [E](../evidence/simulation3d/E.json)

## Limits

Runs are short, at most a few dozen generations. Most populations reach the cap of 220 and stay there, which weakens selection. The three worlds differ in several ways at once, so D cannot say which difference mattered.
