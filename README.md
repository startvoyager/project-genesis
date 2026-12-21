![Attractor AI · GENESIS · The counterfactual atlas](plates/genesis.png)

<p align="center">
  <a href="plates/atlas.mp4"><b>Watch the 18-second film</b></a> &nbsp; / &nbsp;
  <a href="plates/survivors.stl"><b>Rotate the 3D model</b></a> &nbsp; / &nbsp;
  <a href="docs/ADA.md"><b>GPT ADA protocol</b></a> &nbsp; / &nbsp;
  <a href="docs/METHODS.md">Methods</a> &nbsp; / &nbsp;
  <a href="docs/THESIS.md">Research thesis</a>
</p>

# GENESIS × GPT ADA

> What would happen if we gave GPT ADA an empty universe and asked it to create life?

GENESIS starts with a smaller question we can measure. Give 64 digital organisms food, movement and heritable DNA. Start every one of them as a grazer. **How many generations until one eats another?**

[![Parent 153 and offspring 176, rendered from their recorded genomes](plates/inheritance.png)](plates/cell-176.stl)

[Rotate the parent](plates/cell-153.stl) &nbsp; / &nbsp; [Rotate the offspring](plates/cell-176.stl) &nbsp; / &nbsp; [Trace every birth](evidence/births.ndjson)

## Field study &nbsp; / &nbsp; The first hunter

In world **735**, founder 56 grazed. So did its child 106 and grandchild 153. At tick 2,379, cell 153 divided. Its offspring inherited the same speed and size, a slightly shorter sensory range and a change in diet that put living cells on the menu.

**102 ticks later, cell 176 made the first kill in its world.**

| Cell | Generation | Birth tick | Speed | Sense | Size | Diet |
|---:|---:|---:|---:|---:|---:|---:|
| 56 | 0 | 0 | .8744 | .5929 | .1986 | .7065 |
| 106 | 1 | 117 | .8744 | .5929 | .1986 | .7065 |
| 153 | 2 | 1,838 | .7182 | .5929 | .1986 | .6397 |
| **176** | **3** | **2,379** | **.7182** | **.5488** | **.1986** | **.7958** |

The [3D portraits](atlas/specimen.py) encode speed as length, size as radius, sense as rib twist and diet as curvature. Color identifies feeding mode. The simulation computes movement in two dimensions.

### Does hunting last?

We ran seeds 734–749 twice each for 10,000 ticks. Both runs begin with the same founders and food. Multiplying each founder’s diet by 0.72 puts every cell at or below the hunting threshold. One run copies DNA exactly. The other gives each trait a 16% chance of mutation at birth.

![Successful hunts in 16 mutation-enabled worlds, ranging from zero to 139](plates/hunts.png)

| Across 16 worlds | Exact inheritance | Mutation enabled |
|---|---:|---:|
| Grazer parents producing hunter offspring, counted by birth | 0 | 61 |
| Worlds with a successful hunt | 0 | 11 |
| Total successful hunts | 0 | 751 |
| Worlds with hunters alive at tick 10,000 | 0 | 4 |

World 743 recorded **139 kills** and ended with **zero hunters**. A high kill count alone tells us little about persistence. These runs measure the appearance and survival of a programmed feeding strategy. The rules already define how to hunt. Whether groups coordinate or evolve greater complexity remains open.

[Inspect all 32 runs](evidence/origin.json) · [Study code](atlas/origin.mjs) · [Physics and inheritance](public/world.mjs)

### Life inside the engine

- **Movement.** A cell turns toward the nearest eligible target within sensory range. Speed increases travel distance and raises energy cost quadratically. Walls reflect its heading.
- **Feeding.** Above 0.72 diet, a cell can pursue prey more than 0.16 smaller than itself. Food still competes for its attention and yields only 6 energy instead of 16.
- **Selection.** Cells that reach 110 energy split it equally with a child if space remains. Each mutation adds up to ±0.18, bounded to the interval [0, 1]. Starvation and the 1,800-tick lifespan remove cells. Family success is measured by living descendants.
- **Ancestry.** The world 735 journal records all 64 founders and 421 births. Follow each parent ID back to its founder. The journal includes extinct branches.

~~~bash
# From the repository root, reproduce the paired study and both meshes.
node atlas/origin.mjs
python3 atlas/specimen.py  # NumPy and Matplotlib

# Continuous world 735 with a fresh journal and one report per second.
node atlas/origin.mjs --live world735.ndjson
~~~

Continuous mode runs while the process is active and the population survives. Each invocation starts from the founders. Use a new journal path for each run. The published results cover the fixed 10,000-tick window.

## Counterfactual atlas &nbsp; / &nbsp; The GPT ADA experiment

The study above uses the local evolution engine. The [GPT ADA protocol](docs/ADA.md) asks the model to forecast outcomes in a separate experiment with the original, unrestricted founder diets.

**Can GPT ADA predict who inherits a world after a single speck of food disappears?**

GENESIS gives the new GPT ADA model 120 ticks to study two nearly identical ecosystems. Its task is to predict whether a different family will lead at tick 5,000. The remaining 4,880 ticks stay hidden until the forecast is in.

[How GPT ADA makes a forecast](docs/ADA.md) · [Explore the paired worlds](evidence/pairs.json)

### The first turn

Two pools begin with the same 64 founders. One holds 320 food particles. In the other, we remove a single particle before the first cell moves.

For 74 ticks, every cell follows the same path. On tick 75, cell 10 turns differently.

**At tick 5,000, the two pools have no surviving family in common.**

[![Two projections of the same starting population. Each thread traces a cell through space and time.](plates/orbit.gif)](plates/atlas.mp4)

*Seed 734, particle 06. Time runs left to right. Each thread traces a sampled cell. The camera rotates around the time axis.* &nbsp; [Full film ↗](https://raw.githubusercontent.com/startvoyager/Project-Genesis/main/plates/atlas.mp4)

## 01 &nbsp; / &nbsp; How often does the winner change?

GENESIS is a computational experiment in artificial life. It runs a world, changes one starting condition, and measures the difference between the two histories. Anyone with Node.js can reproduce the archive.

We repeated the deletion across **32 starting worlds** and **32 particle positions per world**. A family wins when it has more living descendants than any other family at tick 5,000.

[![Every row represents one seed and every column one deletion. Orange marks a change of leader.](plates/matrix.png)](evidence/pairs.json)

| Observation | Result | Interpretation |
|:---|---:|:---|
| Different leading family | **553 / 1,004** | 55.1% of comparisons with a unique winner in both pools |
| Same leading family | 451 / 1,004 | The winner can survive large changes elsewhere in the pool. |
| Tied endpoint | 20 / 1,024 | Excluded from the leadership calculation |
| No shared surviving family | **12 / 1,024** | The opening sequence shows an unusually strong effect. |
| Identical final family counts | 11 / 1,024 | The endpoint can agree even if the paths differ. |

Each row shares one control. Resampling whole rows gives a **44.0%–66.5%** bootstrap interval for the leadership change rate. This measures a particular simulator under one set of rules. The interval spans 50%.

[Read the summary](evidence/summary.json) &nbsp; · &nbsp; [Inspect all 64-family count vectors](evidence/pairs.json) &nbsp; · &nbsp; [Check the bootstrap](atlas/statistics.mjs)

## 02 &nbsp; / &nbsp; Inside the fork

![Exploded view of founder positions, intact particle layer and edited particle layer](plates/anatomy.svg)

A careless simulation can manufacture a butterfly effect. If every cell draws from one random stream, the disappearance of a cell can change the next random number for every other cell.

GENESIS ties steering noise to the **cell's lineage and the current tick**. A separate address determines new food. A child inherits a key derived from its parent's identity and its birth order within that family. Unrelated births leave those addresses intact.

The cells still compete. They spend energy on movement and sensing, eat food or smaller prey, divide, mutate and die. The engine defines these rules. Which family ultimately occupies the pool depends on the run.

[Inspect the paired engine](atlas/engine.mjs) &nbsp; · &nbsp; [Read the ecological rules](public/world.mjs) &nbsp; · &nbsp; [Trace the first difference](test/atlas.test.mjs)

## 03 &nbsp; / &nbsp; Specimen 734–06

[![A paired replay at tick 5,000 showing 38 cells in the control and 58 in the edited pool](plates/terminal.png)](plates/atlas.mp4)

| Tick | Control | Particle 06 removed |
|---:|:---|:---|
| 0 | 64 founders | Same 64 founders |
| 75 | Cell 10 follows its original path | First observed position difference |
| 1,000 | 45 cells · 10 families · F62 leads | 40 cells · 6 families · F59 leads |
| 3,000 | 55 cells · 3 families · F38 leads | 80 cells · 1 family · F46 leads |
| 5,000 | **38 cells · all F38** | **58 cells · all F46** |

The film follows the first pair in seed and particle order with disjoint survivors and a unique winner change. The image above shows the final 330 ticks of movement. The [3D object](plates/survivors.stl) preserves the sampled paths of all 96 endpoint survivors. Drag to rotate it in GitHub's STL viewer.

### Replay it in your terminal

~~~bash
git clone https://github.com/startvoyager/project-genesis.git
cd Project-Genesis
node atlas/inspect.mjs 734 6
~~~

Use **← →** for ten ticks, **↑ ↓** for 500, **Home / End** for the endpoints and **Q** to leave. The inspector ranks the ten largest families across both pools. Redirecting output prints the final state.

## 04 &nbsp; / &nbsp; How GPT ADA runs the forecasting experiment

At tick 120, cell 10 has already taken a different path. How much should that turn change the odds?

Under the [experiment protocol](docs/ADA.md), GPT ADA studies 256 labeled examples, then examines early measurements from 128 new pairs. For each pair, GPT ADA assigns a probability that the leading family will change. It also proposes a testable explanation for the pattern it sees.

GENESIS replays each pair to tick 5,000 and scores the forecasts against the actual outcomes.

| Stage | What the program does | Source |
|---|---|---|
| Observe | Match cells by ancestry and measure early divergence | [Feature extractor](atlas/forecast.mjs) |
| Predict | GPT ADA returns 128 probabilities and a testable explanation | [Model protocol](docs/ADA.md) |
| Compare | Fit a five-feature logistic model using only calibration cases | [Learner](atlas/learner.mjs) |
| Audit | Validate every prediction and score it against the replayed endpoint | [Scoring code](atlas/forecast.mjs) |

The simplest forecast was the hardest to beat. On 125 resolved cases, always assigning 50% scored **0.25000**. Logistic regression scored **0.25662**. Predicting the calibration frequency scored **0.25679**. Lower Brier scores are better.

The [published scores](evidence/baselines.json) cover the three local baselines. The archive contains no GPT ADA forecast or score yet.

~~~bash
# Generate the full input packet without sending data anywhere.
node atlas/forecast.mjs brief > packet.local.json

# Run the three local comparators.
node atlas/forecast.mjs baseline
~~~

[Run GPT ADA with your access](docs/ADA.md) &nbsp; · &nbsp; [Submit a forecast offline](docs/ADA.md#offline-interface)

## 05 &nbsp; / &nbsp; Rebuild the atlas

The simulation, terminal inspector, tests and forecast scorer use Node.js built-ins. The rendering tools have their own dependencies. The reference environment uses Node.js 24.24.0.

~~~bash
node --test
node atlas/sweep.mjs 32 /tmp/genesis-check
diff evidence/pairs.json /tmp/genesis-check/pairs.json
~~~

<details>
<summary><b>Use the engine from JavaScript</b></summary>

~~~js
import { simulate, compare, endpoint } from './atlas/engine.mjs'

const intact = simulate(734)
const edited = simulate(734, 6)

console.log(endpoint(intact))         // { n: 38, leaders: [38], families: 1 }
console.log(endpoint(edited))         // { n: 58, leaders: [46], families: 1 }
console.log(compare(intact, edited))   // { flip: true, tv: 1 }
~~~

</details>

<details>
<summary><b>Explore the geometry and rebuild the film</b></summary>

![Full-resolution projection of cell positions over time](plates/space-time.png)

Every recorded point carries three coordinates — time, horizontal position and vertical position. The [recorder](atlas/record.mjs) samples both runs every ten ticks. The [renderer](atlas/studio.mjs) projects the resulting paths onto a moving camera. The [mesh exporter](atlas/mesh.mjs) builds 27,720 triangles from the surviving tracks.

~~~bash
npm ci --prefix atlas
node atlas/architecture.mjs
node atlas/mesh.mjs
bash atlas/film.sh
~~~

See [rendering requirements](docs/METHODS.md#rebuild-the-plates) for fonts, sampling details and FFmpeg options.

</details>

---

**Attractor AI** &nbsp; / &nbsp; [Research direction](docs/THESIS.md) &nbsp; · &nbsp; [Technical notes](docs/METHODS.md)

<sub>Cover artwork is a generated interpretation of divergence. The matrix, replay, trajectories and model derive from the archived experiment.</sub>
