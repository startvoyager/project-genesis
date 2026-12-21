<p align="center"><img src="plates/hero.webp" alt="Project Genesis. An empty universe. GPT-Ada. Life." width="100%"></p>

<h1 align="center">Project Genesis × GPT-Ada</h1>

<p align="center"><b>One creator. Entire universes. Life evolves.</b></p>

<p align="center"><a href="plates/trailer.mp4"><b>▶ Watch the 35-second trailer</b></a></p>

<p align="center">
  <a href="https://github.com/startvoyager/project-genesis/actions/workflows/test.yml"><img src="https://github.com/startvoyager/project-genesis/actions/workflows/test.yml/badge.svg" alt="Engine verification"></a>
  <a href="https://github.com/startvoyager/project-genesis/actions/workflows/eternal.yml"><img src="https://github.com/startvoyager/project-genesis/actions/workflows/eternal.yml/badge.svg" alt="Eternal pool"></a>
  <a href="https://startvoyager.github.io/project-genesis/minds.html"><img src="https://img.shields.io/badge/live-watch%20minds%20evolve-ff5827" alt="Live evolution viewer"></a>
</p>

<p align="center">
  <a href="#minds">Minds</a> &nbsp;·&nbsp;
  <a href="#voices">Voices</a> &nbsp;·&nbsp;
  <a href="#how-a-universe-gets-made">How it works</a> &nbsp;·&nbsp;
  <a href="#first-light">First light</a> &nbsp;·&nbsp;
  <a href="#bodies-from-dna">Bodies</a> &nbsp;·&nbsp;
  <a href="#the-tree-of-life">Tree of life</a> &nbsp;·&nbsp;
  <a href="#strength-in-numbers">Schools</a> &nbsp;·&nbsp;
  <a href="#the-eternal-pool">Eternal pool</a> &nbsp;·&nbsp;
  <a href="#what-is-measured-and-what-is-open">Ledger</a>
</p>

<br>

**Project Genesis is an artificial-life research system built around GPT-Ada as the architect of digital universes.** Its organisms carry DNA, consume energy, hunt, form schools, reproduce, mutate and die. Their evolutionary trajectories emerge from the environment rather than a predetermined script.

> Give GPT-Ada an empty universe and the ability to define its laws. Let evolution write the rest.

GPT-Ada occupies the creator layer: the creation protocol asks it to define the **laws of physics**, formulate falsifiable hypotheses and refine the conditions for life in response to measured outcomes. The Project Genesis engine executes those laws, records every generation and measures the resulting ecosystems. The architecture separates intelligent world design from deterministic simulation.

The repository includes executable evolution engines, a GPT-Ada creation and forecasting interface, archived simulation studies, 3D genome-derived organisms, interactive visualizations and a persistent universe.

<p align="center"><img src="plates/stats.svg" alt="29 of 32 worlds evolved fear. Life index 92, from 55. 1,463 generations. 38 engine checks." width="100%"></p>

<table>
<tr>
<td width="33%"><a href="#the-first-hunter"><img src="plates/lineage.webp" alt="A grazer lineage turning into the first hunter"></a></td>
<td width="33%"><a href="#minds"><img src="plates/arena.gif" alt="Random brains and evolved brains in the same arena"></a></td>
<td width="33%"><a href="#the-tree-of-life"><img src="plates/tree.gif" alt="The tree of life turning"></a></td>
</tr>
<tr>
<td align="center"><b>A body rewritten by one mutation</b></td>
<td align="center"><b>Brains that learned to flee</b></td>
<td align="center"><b>485 lives as one sculpture</b></td>
</tr>
</table>

<br>

<a name="minds"></a>
<p align="center"><img src="plates/ch-minds.jpg" alt="Minds" width="100%"></p>

<p align="center"><a href="plates/arena.mp4"><img src="plates/arena.gif" alt="The same arena twice: random brains are caught 63 times, evolved brains 27 times" width="100%"></a></p>

Project Genesis studies how survival pressure shapes inheritable neural controllers. Unlike the rule-based ecological engine, this universe evolves its own steering responses. Each cell carries a **neural network of 80 weights**, and those weights are its genome. The network sees the nearest food, the nearest leviathan and the nearest neighbour. It decides how to turn and how hard to swim. Children inherit the weights with small random changes.

The code has no line that says *go to food*. It has no line that says *flee*.

**[Watch it happen live in your browser ↗](https://startvoyager.github.io/project-genesis/minds.html)** &nbsp; The fear meter starts at zero.

<p align="center"><img src="plates/minds.png" alt="Turning response to a leviathan over 30,000 ticks: flat without leviathans, falling to -0.39 with them" width="100%"></p>

We ran 32 worlds twice from the same founders: once with four leviathans, once with none. Then we opened every surviving brain and asked it one question at a time. A leviathan appears here. Which way do you turn?

| 32 worlds, 30,000 ticks | Random founders | Evolved without leviathans | Evolved among leviathans |
|---|---:|---:|---:|
| Turn toward a leviathan (+) or away (−) | 0.00 | −0.01 | **−0.39** |
| Turn toward food | 0.00 | +0.64 | +0.61 |
| Caught in the arena, of 64 | 56 | 59 | **48** |

Both groups learned to find food. Only the hunted learned to turn away, in **29 of 32** worlds. Dropped into a fresh arena with four leviathans and nothing else, the hunted were caught less often than their unhunted twins in **26 of 32**.

Three things keep this honest. Leviathans are in the network's inputs, so the cells could always *see* them; what evolved is what to do about it. Most cells are still caught, 48 of 64, because a leviathan nearly matches their top speed and the arena has walls. And the film shows world 130, the best escape artists of the 32, where the gap is 63 against 27.

<p align="center"><img src="plates/brain.svg" alt="One evolved brain: eleven inputs, six hidden units, two outputs, with signals travelling along its strongest connections" width="100%"></p>

This is one of those brains. Follow the thick mint line from *leviathan · side* into the second hidden unit, then the orange line from that unit to *turn*. That path says: a leviathan on one side, turn to the other. Mutation and survival wrote it.

Both populations also drifted apart from their neighbours (about −0.2 in each group). Nothing rewards that directly. Crowded cells share the same food.

[Study](minds/study.mjs) · [Brain and world](public/mind.mjs) · [All 64 runs](evidence/minds.json) · [Film ↗](plates/arena.mp4) · [The response as a 3D surface ↗](plates/fear.stl)

<br>

<a name="voices"></a>
<p align="center"><img src="plates/ch-voices.jpg" alt="Voices" width="100%"></p>

Fear was a short step: the brain could already see the leviathan. Speech is a long one. The signalling experiment gives every cell a new output, a **signal** it can raise or lower each tick, and a new input, the signal of its nearest neighbour. The signal means nothing. It costs a little energy. If it ever came to mean *danger*, or *food here*, evolution would have had to invent that.

<p align="center"><img src="plates/voices.png" alt="Four measures of signalling across 32 worlds, all centred on zero; arena catches 48, 49 and 47 with hearing intact, deaf and noisy" width="100%"></p>

It didn't. Across the same 32 worlds, cells were no louder near a leviathan than alone. Neighbours did not react to a call. And when we deafened whole populations in the arena, or fed them noise, they were caught just as often: 48, 49 and 47 of 64.

**What the universe reveals.** An alarm call costs the caller and helps the neighbour. Selection here acts on each cell alone, so there is nothing to pay for honesty. This is the result the theory predicts, and the instrument was able to see the opposite: hand-wired callers and listeners score 0.5 on the same probes. Group-level selection and shared resources define further experimental questions for the creator layer.

[Study](minds/voices.mjs) · [Signalling brain](public/signal.mjs) · [All 64 runs](evidence/voices.json) · [Verification](test/voices.test.mjs)

<br>

<a name="how-a-universe-gets-made"></a>
<p align="center"><img src="plates/ch-creator.jpg" alt="How a universe gets made" width="100%"></p>

<p align="center"><img src="plates/system.svg" alt="Five stacked layers: creator, laws, universes, vital signs, evidence, with results flowing back to the creator" width="100%"></p>

The GPT-Ada creation cycle couples model inference to reproducible evolutionary computation. One round, in order:

1. **GPT-Ada reads the record.** The creator packet contains 23 configurable laws and their allowed ranges, the life-index definition, and the vital signs of up to 24 previously evaluated universes.
2. **GPT-Ada proposes new laws.** Six universes per round. For each one it also writes a single sentence predicting what will happen, phrased so a run can prove it wrong.
3. **The laws are checked.** Every value must be a number inside its range. The answer is treated as data. Nothing a model writes is ever executed.
4. **The universes run.** Each set of laws runs for 6,000 ticks on four different starting populations.
5. **Life is measured.** One number from 0 to 100, built from five vital signs.
6. **Results return to GPT-Ada.** The feedback packet carries ecological outcomes into the next creation round.

After twenty rounds the best universe is run once on sixteen starting populations the creator never saw.

<details>
<summary><b>The five vital signs</b></summary>
<br>

| Vital sign | What it asks |
|---|---|
| Survival | For what share of the run was anything alive? |
| Food web | How often did hunters and grazers exist at the same time? |
| Lineages | How many founder families still have descendants at the end? |
| Variety | How different are the living from one another, gene by gene? |
| Schooling | Do grazers travel in aligned groups? |

Life index = 100 × survival × (0.25 + 0.25 food web + 0.20 lineages + 0.15 variety + 0.15 schooling). The weights are our choice and are open to argument. [Definition in code](ada/vitals.mjs).

</details>

<details>
<summary><b>The 23 laws</b></summary>
<br>

| Law | By hand | Range | Meaning |
|---|---:|---:|---|
| rain | 55 | 5 – 100 | percent chance per tick that a food particle appears |
| foodCap | 450 | 100 – 900 | food particles the pool can hold |
| foodEnergy | 16 | 4 – 40 | energy a grazer gains from one particle |
| hunterFoodEnergy | 6 | 0 – 40 | energy a hunter gains from one particle |
| huntThreshold | 0.72 | 0.3 – 0.95 | diet above which a cell may hunt |
| sizeAdvantage | 0.16 | 0 – 0.5 | size margin a hunter needs over its prey |
| preyYield | 0.72 | 0.1 – 1 | share of the prey's energy the hunter keeps |
| preyCap | 48 | 10 – 120 | most energy one kill can give |
| costBase | 0.048 | 0.01 – 0.12 | energy every cell pays per tick |
| costSpeed | 0.085 | 0 – 0.3 | extra cost, times speed squared |
| costSense | 0.042 | 0 – 0.15 | extra cost, times sense |
| costSize | 0.052 | 0 – 0.15 | extra cost, times size |
| costFlock | 0.01 | 0 – 0.08 | extra cost, times flock |
| divideAt | 110 | 70 – 200 | energy at which a cell divides |
| lifespan | 1,800 | 400 – 6,000 | ticks before a cell dies of age |
| mutationRate | 16 | 0 – 60 | percent chance that a gene changes at birth |
| mutationStep | 0.36 | 0.02 – 0.8 | full width of one mutation |
| flockStart | 0.3 | 0 – 1 | founders draw flock from zero to this |
| leviathans | 5 | 0 – 8 | immortal predators in the pool |
| leviathanStride | 2.6 | 1 – 3.2 | distance a leviathan covers per tick |
| leviathanRest | 40 | 0 – 300 | ticks a leviathan drifts after a kill |
| shelterRadius | 50 | 10 – 120 | distance within which neighbours confuse a predator |
| crowd | 1 | 0 – 4 | how quickly extra neighbours add protection |

[Source of truth](ada/universe.mjs). With every law at its hand-written value, the engine reproduces the earlier Project Genesis world draw for draw, as demonstrated by the [engine verification suite](test/creation.test.mjs).

</details>

<details>
<summary><b>GPT-Ada runtime interface</b></summary>
<br>

The GPT-Ada creator uses an authenticated Responses-compatible HTTPS endpoint. Configure the endpoint and model identifier issued for your GPT-Ada access.

~~~bash
export ADA_URL=...      # full https endpoint
export ADA_MODEL=...    # identifier assigned to your account
export ADA_API_KEY=...  # never written to disk

node ada/create.mjs --packet   # read exactly what the model will see
node ada/create.mjs --model    # 20 rounds, 120 universes → evidence/creation-model.json
~~~

The runtime records the returned model identifier, every response ID and the full exchange alongside simulation scores, allowing each connected creation run to be traced to its source. [Creator interface](ada/model.mjs) · [Protocol](docs/CREATION.md)

</details>

<br>

<a name="first-light"></a>
<p align="center"><img src="plates/ch-first-light.jpg" alt="First light" width="100%"></p>

The creator architecture uses a quantitative benchmark for universe design. A recorded **evolutionary optimization run** establishes the engine's performance reference: proposed physics are evaluated on multiple initial populations, and the strongest configurations are refined over 20 rounds. The data in this chapter are the engine's reference benchmark; GPT-Ada uses the same law space and scoring protocol.

<p align="center"><img src="plates/creation.png" alt="Life index of 120 universes over 20 rounds, rising from 55 to 94 on training seeds; 55 to 92 on held-out seeds" width="100%"></p>

On sixteen starting populations the search never saw, the hand-written laws score **55**. The best laws it found score **92**. One of the sixteen hand-written universes went extinct. None of the found ones did.

<p align="center"><img src="plates/twin.png" alt="The same founders at tick 6,000 under hand-written laws, 34 cells of one family, and under the found laws, 240 cells of 18 families with 60 hunters" width="100%"></p>

Same 64 founders, same food on the first tick. On the left, one family is left and no hunter survives. On the right, eighteen families and sixty hunters share the pool.

**What the search changed**

| Law | By hand | Found | In plain words |
|---|---:|---:|---|
| costSpeed, costSense, costSize | 0.085, 0.042, 0.052 | 0, 0, 0 | Being fast, sharp-eyed or large became free |
| rain | 55 | 84 | Half again as much food |
| lifespan | 1,800 | 4,472 | Cells live two and a half times longer |
| mutationRate, mutationStep | 16%, 0.36 | 32%, 0.72 | Children differ from parents far more |
| sizeAdvantage | 0.16 | 0.05 | Hunters can take prey nearly their own size |
| leviathanRest | 40 | 131 | Leviathans pause three times longer after a kill |
| crowd | 1 | 0 | Schooling no longer protects anyone |

**Ecological interpretation.** The search found a land of plenty. It made life cheap and long, and it bought variety by turning mutation up until children barely resemble their parents. Schooling did not improve at all: 0.56 before, 0.57 after. The index rewards these shortcuts, and a blind search took them.

The GPT-Ada creator protocol extends this numerical search with explicit scientific hypotheses: every proposed universe pairs its laws with a prediction about survival, ecological diversity or collective behavior. The connected runtime stores those hypotheses alongside measured outcomes, allowing the design choices to be evaluated against the simulation.

[All 121 universes](evidence/creation.json) · [Loop](ada/create.mjs) · [Optimization benchmark](ada/reference.mjs) · [Creation protocol](docs/CREATION.md)

<br>

<a name="bodies-from-dna"></a>
<p align="center"><img src="plates/ch-bodies.jpg" alt="Bodies from DNA" width="100%"></p>

<p align="center"><img src="plates/specimens.png" alt="Six organisms rendered in 3D from their genomes: a grazer, the first hunter, a schooler, a deep descendant, an apex hunter and a drifter" width="100%"></p>

None of these was drawn. Each body is computed from five recorded numbers. Speed stretches it. Size thickens it. The flock gene adds ribs. Sense twists them. Past the hunting threshold the shell grows spines and the nucleus turns red.

The simulation itself is flat: cells are points with a heading. The bodies are a way of seeing a genome at a glance. [Renderer](ada/portrait.c) · [Genomes](evidence/specimens.json)

**Turn one over.** This is the apex hunter as a low-polygon model. Drag it.

```stl
solid apex
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 8.2 0.0
vertex 30.9 7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 8.2 0.0
vertex 27.1 13.5 0.0
vertex 30.9 7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 7.6 2.5
vertex 27.1 13.5 0.0
vertex 27.1 12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 13.5 0.0
vertex 21.1 17.6 0.0
vertex 27.1 12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 12.8 4.2
vertex 21.1 17.6 0.0
vertex 21.1 16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 17.6 0.0
vertex 13.4 20.4 0.0
vertex 21.1 16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 16.7 5.4
vertex 13.4 20.4 0.0
vertex 13.4 19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 20.4 0.0
vertex 4.6 31.7 0.0
vertex 13.4 19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 19.4 6.3
vertex 4.6 31.7 0.0
vertex 4.6 20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 31.7 0.0
vertex -4.6 31.7 0.0
vertex 4.6 20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 20.8 6.7
vertex -4.6 31.7 0.0
vertex -4.6 20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 31.7 0.0
vertex -13.4 20.4 0.0
vertex -4.6 20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 20.8 6.7
vertex -13.4 20.4 0.0
vertex -13.4 19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 20.4 0.0
vertex -21.1 17.6 0.0
vertex -13.4 19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 19.4 6.3
vertex -21.1 17.6 0.0
vertex -21.1 16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 17.6 0.0
vertex -27.1 13.5 0.0
vertex -21.1 16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 16.7 5.4
vertex -27.1 13.5 0.0
vertex -27.1 12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 13.5 0.0
vertex -30.9 8.2 0.0
vertex -27.1 12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 12.8 4.2
vertex -30.9 8.2 0.0
vertex -30.9 7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 7.6 2.5
vertex -30.9 8.2 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 7.6 2.5
vertex 30.9 6.5 4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 7.6 2.5
vertex 27.1 12.8 4.2
vertex 30.9 6.5 4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 6.5 4.7
vertex 27.1 12.8 4.2
vertex 27.1 10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 12.8 4.2
vertex 21.1 16.7 5.4
vertex 27.1 10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 10.9 7.9
vertex 21.1 16.7 5.4
vertex 21.1 14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 16.7 5.4
vertex 13.4 19.4 6.3
vertex 21.1 14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 14.2 10.3
vertex 13.4 19.4 6.3
vertex 13.4 16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 19.4 6.3
vertex 4.6 20.8 6.7
vertex 13.4 16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 16.5 12.0
vertex 4.6 20.8 6.7
vertex 4.6 17.7 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 20.8 6.7
vertex -4.6 20.8 6.7
vertex 4.6 17.7 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 17.7 12.8
vertex -4.6 20.8 6.7
vertex -4.6 17.7 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 20.8 6.7
vertex -13.4 19.4 6.3
vertex -4.6 17.7 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 17.7 12.8
vertex -13.4 19.4 6.3
vertex -13.4 16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 19.4 6.3
vertex -21.1 16.7 5.4
vertex -13.4 16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 16.5 12.0
vertex -21.1 16.7 5.4
vertex -21.1 14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 16.7 5.4
vertex -27.1 12.8 4.2
vertex -21.1 14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 14.2 10.3
vertex -27.1 12.8 4.2
vertex -27.1 10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 12.8 4.2
vertex -30.9 7.6 2.5
vertex -27.1 10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 10.9 7.9
vertex -30.9 7.6 2.5
vertex -30.9 6.5 4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 6.5 4.7
vertex -30.9 7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 6.5 4.7
vertex 30.9 4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 6.5 4.7
vertex 27.1 10.9 7.9
vertex 30.9 4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 4.7 6.5
vertex 27.1 10.9 7.9
vertex 27.1 7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 10.9 7.9
vertex 21.1 14.2 10.3
vertex 27.1 7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 7.9 10.9
vertex 21.1 14.2 10.3
vertex 21.1 10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 14.2 10.3
vertex 13.4 16.5 12.0
vertex 21.1 10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 10.3 14.2
vertex 13.4 16.5 12.0
vertex 13.4 12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 16.5 12.0
vertex 4.6 17.7 12.8
vertex 13.4 12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 12.0 16.5
vertex 4.6 17.7 12.8
vertex 4.6 12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 17.7 12.8
vertex -4.6 17.7 12.8
vertex 4.6 12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 12.8 17.7
vertex -4.6 17.7 12.8
vertex -4.6 12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 17.7 12.8
vertex -13.4 16.5 12.0
vertex -4.6 12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 12.8 17.7
vertex -13.4 16.5 12.0
vertex -13.4 12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 16.5 12.0
vertex -21.1 14.2 10.3
vertex -13.4 12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 12.0 16.5
vertex -21.1 14.2 10.3
vertex -21.1 10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 14.2 10.3
vertex -27.1 10.9 7.9
vertex -21.1 10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 10.3 14.2
vertex -27.1 10.9 7.9
vertex -27.1 7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 10.9 7.9
vertex -30.9 6.5 4.7
vertex -27.1 7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 7.9 10.9
vertex -30.9 6.5 4.7
vertex -30.9 4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 4.7 6.5
vertex -30.9 6.5 4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 4.7 6.5
vertex 30.9 2.5 7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 4.7 6.5
vertex 27.1 7.9 10.9
vertex 30.9 2.5 7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 2.5 7.8
vertex 27.1 7.9 10.9
vertex 27.1 4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 7.9 10.9
vertex 21.1 10.3 14.2
vertex 27.1 4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 4.2 12.8
vertex 21.1 10.3 14.2
vertex 21.1 5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 10.3 14.2
vertex 13.4 12.0 16.5
vertex 21.1 5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 5.4 16.7
vertex 13.4 12.0 16.5
vertex 13.4 6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 12.0 16.5
vertex 4.6 12.8 17.7
vertex 13.4 6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 6.3 19.4
vertex 4.6 12.8 17.7
vertex 4.6 9.8 30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 12.8 17.7
vertex -4.6 12.8 17.7
vertex 4.6 9.8 30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 9.8 30.1
vertex -4.6 12.8 17.7
vertex -4.6 9.8 30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 12.8 17.7
vertex -13.4 12.0 16.5
vertex -4.6 9.8 30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 9.8 30.1
vertex -13.4 12.0 16.5
vertex -13.4 6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 12.0 16.5
vertex -21.1 10.3 14.2
vertex -13.4 6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 6.3 19.4
vertex -21.1 10.3 14.2
vertex -21.1 5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 10.3 14.2
vertex -27.1 7.9 10.9
vertex -21.1 5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 5.4 16.7
vertex -27.1 7.9 10.9
vertex -27.1 4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 7.9 10.9
vertex -30.9 4.7 6.5
vertex -27.1 4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 4.2 12.8
vertex -30.9 4.7 6.5
vertex -30.9 2.5 7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 2.5 7.8
vertex -30.9 4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 2.5 7.8
vertex 30.9 0.0 8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 2.5 7.8
vertex 27.1 4.2 12.8
vertex 30.9 0.0 8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 0.0 8.0
vertex 27.1 4.2 12.8
vertex 27.1 0.0 13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 4.2 12.8
vertex 21.1 5.4 16.7
vertex 27.1 0.0 13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 0.0 13.5
vertex 21.1 5.4 16.7
vertex 21.1 0.0 17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 5.4 16.7
vertex 13.4 6.3 19.4
vertex 21.1 0.0 17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 0.0 17.6
vertex 13.4 6.3 19.4
vertex 13.4 0.0 20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 6.3 19.4
vertex 4.6 9.8 30.1
vertex 13.4 0.0 20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 0.0 20.4
vertex 4.6 9.8 30.1
vertex 4.6 0.0 21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 9.8 30.1
vertex -4.6 9.8 30.1
vertex 4.6 0.0 21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 0.0 21.8
vertex -4.6 9.8 30.1
vertex -4.6 0.0 21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 9.8 30.1
vertex -13.4 6.3 19.4
vertex -4.6 0.0 21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 0.0 21.8
vertex -13.4 6.3 19.4
vertex -13.4 0.0 20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 6.3 19.4
vertex -21.1 5.4 16.7
vertex -13.4 0.0 20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 0.0 20.4
vertex -21.1 5.4 16.7
vertex -21.1 0.0 17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 5.4 16.7
vertex -27.1 4.2 12.8
vertex -21.1 0.0 17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 0.0 17.6
vertex -27.1 4.2 12.8
vertex -27.1 0.0 13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 4.2 12.8
vertex -30.9 2.5 7.8
vertex -27.1 0.0 13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 0.0 13.5
vertex -30.9 2.5 7.8
vertex -30.9 0.0 8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 0.0 8.0
vertex -30.9 2.5 7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 0.0 8.0
vertex 30.9 -2.5 7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 0.0 8.0
vertex 27.1 0.0 13.5
vertex 30.9 -2.5 7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -2.5 7.6
vertex 27.1 0.0 13.5
vertex 27.1 -4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 0.0 13.5
vertex 21.1 0.0 17.6
vertex 27.1 -4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -4.2 12.8
vertex 21.1 0.0 17.6
vertex 21.1 -5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 0.0 17.6
vertex 13.4 0.0 20.4
vertex 21.1 -5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -5.4 16.7
vertex 13.4 0.0 20.4
vertex 13.4 -6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 0.0 20.4
vertex 4.6 0.0 21.8
vertex 13.4 -6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -6.3 19.4
vertex 4.6 0.0 21.8
vertex 4.6 -6.7 20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 0.0 21.8
vertex -4.6 0.0 21.8
vertex 4.6 -6.7 20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -6.7 20.8
vertex -4.6 0.0 21.8
vertex -4.6 -6.7 20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 0.0 21.8
vertex -13.4 0.0 20.4
vertex -4.6 -6.7 20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -6.7 20.8
vertex -13.4 0.0 20.4
vertex -13.4 -6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 0.0 20.4
vertex -21.1 0.0 17.6
vertex -13.4 -6.3 19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -6.3 19.4
vertex -21.1 0.0 17.6
vertex -21.1 -5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 0.0 17.6
vertex -27.1 0.0 13.5
vertex -21.1 -5.4 16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -5.4 16.7
vertex -27.1 0.0 13.5
vertex -27.1 -4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 0.0 13.5
vertex -30.9 0.0 8.0
vertex -27.1 -4.2 12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -4.2 12.8
vertex -30.9 0.0 8.0
vertex -30.9 -2.5 7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -2.5 7.6
vertex -30.9 0.0 8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -2.5 7.6
vertex 30.9 -4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -2.5 7.6
vertex 27.1 -4.2 12.8
vertex 30.9 -4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -4.7 6.5
vertex 27.1 -4.2 12.8
vertex 27.1 -7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -4.2 12.8
vertex 21.1 -5.4 16.7
vertex 27.1 -7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -7.9 10.9
vertex 21.1 -5.4 16.7
vertex 21.1 -10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -5.4 16.7
vertex 13.4 -6.3 19.4
vertex 21.1 -10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -10.3 14.2
vertex 13.4 -6.3 19.4
vertex 13.4 -12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -6.3 19.4
vertex 4.6 -6.7 20.8
vertex 13.4 -12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -12.0 16.5
vertex 4.6 -6.7 20.8
vertex 4.6 -12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -6.7 20.8
vertex -4.6 -6.7 20.8
vertex 4.6 -12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -12.8 17.7
vertex -4.6 -6.7 20.8
vertex -4.6 -12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -6.7 20.8
vertex -13.4 -6.3 19.4
vertex -4.6 -12.8 17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -12.8 17.7
vertex -13.4 -6.3 19.4
vertex -13.4 -12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -6.3 19.4
vertex -21.1 -5.4 16.7
vertex -13.4 -12.0 16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -12.0 16.5
vertex -21.1 -5.4 16.7
vertex -21.1 -10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -5.4 16.7
vertex -27.1 -4.2 12.8
vertex -21.1 -10.3 14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -10.3 14.2
vertex -27.1 -4.2 12.8
vertex -27.1 -7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -4.2 12.8
vertex -30.9 -2.5 7.6
vertex -27.1 -7.9 10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -7.9 10.9
vertex -30.9 -2.5 7.6
vertex -30.9 -4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -4.7 6.5
vertex -30.9 -2.5 7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -4.7 6.5
vertex 30.9 -6.6 4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -4.7 6.5
vertex 27.1 -7.9 10.9
vertex 30.9 -6.6 4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -6.6 4.8
vertex 27.1 -7.9 10.9
vertex 27.1 -10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -7.9 10.9
vertex 21.1 -10.3 14.2
vertex 27.1 -10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -10.9 7.9
vertex 21.1 -10.3 14.2
vertex 21.1 -14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -10.3 14.2
vertex 13.4 -12.0 16.5
vertex 21.1 -14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -14.2 10.3
vertex 13.4 -12.0 16.5
vertex 13.4 -16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -12.0 16.5
vertex 4.6 -12.8 17.7
vertex 13.4 -16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -16.5 12.0
vertex 4.6 -12.8 17.7
vertex 4.6 -25.6 18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -12.8 17.7
vertex -4.6 -12.8 17.7
vertex 4.6 -25.6 18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -25.6 18.6
vertex -4.6 -12.8 17.7
vertex -4.6 -25.6 18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -12.8 17.7
vertex -13.4 -12.0 16.5
vertex -4.6 -25.6 18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -25.6 18.6
vertex -13.4 -12.0 16.5
vertex -13.4 -16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -12.0 16.5
vertex -21.1 -10.3 14.2
vertex -13.4 -16.5 12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -16.5 12.0
vertex -21.1 -10.3 14.2
vertex -21.1 -14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -10.3 14.2
vertex -27.1 -7.9 10.9
vertex -21.1 -14.2 10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -14.2 10.3
vertex -27.1 -7.9 10.9
vertex -27.1 -10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -7.9 10.9
vertex -30.9 -4.7 6.5
vertex -27.1 -10.9 7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -10.9 7.9
vertex -30.9 -4.7 6.5
vertex -30.9 -6.6 4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -6.6 4.8
vertex -30.9 -4.7 6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -6.6 4.8
vertex 30.9 -7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -6.6 4.8
vertex 27.1 -10.9 7.9
vertex 30.9 -7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -7.6 2.5
vertex 27.1 -10.9 7.9
vertex 27.1 -12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -10.9 7.9
vertex 21.1 -14.2 10.3
vertex 27.1 -12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -12.8 4.2
vertex 21.1 -14.2 10.3
vertex 21.1 -16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -14.2 10.3
vertex 13.4 -16.5 12.0
vertex 21.1 -16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -16.7 5.4
vertex 13.4 -16.5 12.0
vertex 13.4 -19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -16.5 12.0
vertex 4.6 -25.6 18.6
vertex 13.4 -19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -19.4 6.3
vertex 4.6 -25.6 18.6
vertex 4.6 -20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -25.6 18.6
vertex -4.6 -25.6 18.6
vertex 4.6 -20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -20.8 6.7
vertex -4.6 -25.6 18.6
vertex -4.6 -20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -25.6 18.6
vertex -13.4 -16.5 12.0
vertex -4.6 -20.8 6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -20.8 6.7
vertex -13.4 -16.5 12.0
vertex -13.4 -19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -16.5 12.0
vertex -21.1 -14.2 10.3
vertex -13.4 -19.4 6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -19.4 6.3
vertex -21.1 -14.2 10.3
vertex -21.1 -16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -14.2 10.3
vertex -27.1 -10.9 7.9
vertex -21.1 -16.7 5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -16.7 5.4
vertex -27.1 -10.9 7.9
vertex -27.1 -12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -10.9 7.9
vertex -30.9 -6.6 4.8
vertex -27.1 -12.8 4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -12.8 4.2
vertex -30.9 -6.6 4.8
vertex -30.9 -7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -7.6 2.5
vertex -30.9 -6.6 4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -7.6 2.5
vertex 30.9 -8.0 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -7.6 2.5
vertex 27.1 -12.8 4.2
vertex 30.9 -8.0 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -8.0 0.0
vertex 27.1 -12.8 4.2
vertex 27.1 -13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -12.8 4.2
vertex 21.1 -16.7 5.4
vertex 27.1 -13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -13.5 0.0
vertex 21.1 -16.7 5.4
vertex 21.1 -17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -16.7 5.4
vertex 13.4 -19.4 6.3
vertex 21.1 -17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -17.6 0.0
vertex 13.4 -19.4 6.3
vertex 13.4 -20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -19.4 6.3
vertex 4.6 -20.8 6.7
vertex 13.4 -20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -20.4 0.0
vertex 4.6 -20.8 6.7
vertex 4.6 -21.8 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -20.8 6.7
vertex -4.6 -20.8 6.7
vertex 4.6 -21.8 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -21.8 0.0
vertex -4.6 -20.8 6.7
vertex -4.6 -21.8 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -20.8 6.7
vertex -13.4 -19.4 6.3
vertex -4.6 -21.8 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -21.8 0.0
vertex -13.4 -19.4 6.3
vertex -13.4 -20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -19.4 6.3
vertex -21.1 -16.7 5.4
vertex -13.4 -20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -20.4 0.0
vertex -21.1 -16.7 5.4
vertex -21.1 -17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -16.7 5.4
vertex -27.1 -12.8 4.2
vertex -21.1 -17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -17.6 0.0
vertex -27.1 -12.8 4.2
vertex -27.1 -13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -12.8 4.2
vertex -30.9 -7.6 2.5
vertex -27.1 -13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -13.5 0.0
vertex -30.9 -7.6 2.5
vertex -30.9 -8.0 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -8.0 0.0
vertex -30.9 -7.6 2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -8.0 0.0
vertex 30.9 -7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -8.0 0.0
vertex 27.1 -13.5 0.0
vertex 30.9 -7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -7.6 -2.5
vertex 27.1 -13.5 0.0
vertex 27.1 -12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -13.5 0.0
vertex 21.1 -17.6 0.0
vertex 27.1 -12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -12.8 -4.2
vertex 21.1 -17.6 0.0
vertex 21.1 -16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -17.6 0.0
vertex 13.4 -20.4 0.0
vertex 21.1 -16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -16.7 -5.4
vertex 13.4 -20.4 0.0
vertex 13.4 -19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -20.4 0.0
vertex 4.6 -21.8 0.0
vertex 13.4 -19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -19.4 -6.3
vertex 4.6 -21.8 0.0
vertex 4.6 -20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -21.8 0.0
vertex -4.6 -21.8 0.0
vertex 4.6 -20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -20.8 -6.7
vertex -4.6 -21.8 0.0
vertex -4.6 -20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -21.8 0.0
vertex -13.4 -20.4 0.0
vertex -4.6 -20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -20.8 -6.7
vertex -13.4 -20.4 0.0
vertex -13.4 -19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -20.4 0.0
vertex -21.1 -17.6 0.0
vertex -13.4 -19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -19.4 -6.3
vertex -21.1 -17.6 0.0
vertex -21.1 -16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -17.6 0.0
vertex -27.1 -13.5 0.0
vertex -21.1 -16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -16.7 -5.4
vertex -27.1 -13.5 0.0
vertex -27.1 -12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -13.5 0.0
vertex -30.9 -8.0 0.0
vertex -27.1 -12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -12.8 -4.2
vertex -30.9 -8.0 0.0
vertex -30.9 -7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -7.6 -2.5
vertex -30.9 -8.0 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -7.6 -2.5
vertex 30.9 -6.6 -4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -7.6 -2.5
vertex 27.1 -12.8 -4.2
vertex 30.9 -6.6 -4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -6.6 -4.8
vertex 27.1 -12.8 -4.2
vertex 27.1 -10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -12.8 -4.2
vertex 21.1 -16.7 -5.4
vertex 27.1 -10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -10.9 -7.9
vertex 21.1 -16.7 -5.4
vertex 21.1 -14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -16.7 -5.4
vertex 13.4 -19.4 -6.3
vertex 21.1 -14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -14.2 -10.3
vertex 13.4 -19.4 -6.3
vertex 13.4 -16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -19.4 -6.3
vertex 4.6 -20.8 -6.7
vertex 13.4 -16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -16.5 -12.0
vertex 4.6 -20.8 -6.7
vertex 4.6 -25.6 -18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -20.8 -6.7
vertex -4.6 -20.8 -6.7
vertex 4.6 -25.6 -18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -25.6 -18.6
vertex -4.6 -20.8 -6.7
vertex -4.6 -25.6 -18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -20.8 -6.7
vertex -13.4 -19.4 -6.3
vertex -4.6 -25.6 -18.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -25.6 -18.6
vertex -13.4 -19.4 -6.3
vertex -13.4 -16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -19.4 -6.3
vertex -21.1 -16.7 -5.4
vertex -13.4 -16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -16.5 -12.0
vertex -21.1 -16.7 -5.4
vertex -21.1 -14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -16.7 -5.4
vertex -27.1 -12.8 -4.2
vertex -21.1 -14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -14.2 -10.3
vertex -27.1 -12.8 -4.2
vertex -27.1 -10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -12.8 -4.2
vertex -30.9 -7.6 -2.5
vertex -27.1 -10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -10.9 -7.9
vertex -30.9 -7.6 -2.5
vertex -30.9 -6.6 -4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -6.6 -4.8
vertex -30.9 -7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -6.6 -4.8
vertex 30.9 -4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -6.6 -4.8
vertex 27.1 -10.9 -7.9
vertex 30.9 -4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -4.7 -6.5
vertex 27.1 -10.9 -7.9
vertex 27.1 -7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -10.9 -7.9
vertex 21.1 -14.2 -10.3
vertex 27.1 -7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -7.9 -10.9
vertex 21.1 -14.2 -10.3
vertex 21.1 -10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -14.2 -10.3
vertex 13.4 -16.5 -12.0
vertex 21.1 -10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -10.3 -14.2
vertex 13.4 -16.5 -12.0
vertex 13.4 -12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -16.5 -12.0
vertex 4.6 -25.6 -18.6
vertex 13.4 -12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -12.0 -16.5
vertex 4.6 -25.6 -18.6
vertex 4.6 -12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -25.6 -18.6
vertex -4.6 -25.6 -18.6
vertex 4.6 -12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -12.8 -17.7
vertex -4.6 -25.6 -18.6
vertex -4.6 -12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -25.6 -18.6
vertex -13.4 -16.5 -12.0
vertex -4.6 -12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -12.8 -17.7
vertex -13.4 -16.5 -12.0
vertex -13.4 -12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -16.5 -12.0
vertex -21.1 -14.2 -10.3
vertex -13.4 -12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -12.0 -16.5
vertex -21.1 -14.2 -10.3
vertex -21.1 -10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -14.2 -10.3
vertex -27.1 -10.9 -7.9
vertex -21.1 -10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -10.3 -14.2
vertex -27.1 -10.9 -7.9
vertex -27.1 -7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -10.9 -7.9
vertex -30.9 -6.6 -4.8
vertex -27.1 -7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -7.9 -10.9
vertex -30.9 -6.6 -4.8
vertex -30.9 -4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -4.7 -6.5
vertex -30.9 -6.6 -4.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -4.7 -6.5
vertex 30.9 -2.5 -7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -4.7 -6.5
vertex 27.1 -7.9 -10.9
vertex 30.9 -2.5 -7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -2.5 -7.6
vertex 27.1 -7.9 -10.9
vertex 27.1 -4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -7.9 -10.9
vertex 21.1 -10.3 -14.2
vertex 27.1 -4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -4.2 -12.8
vertex 21.1 -10.3 -14.2
vertex 21.1 -5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -10.3 -14.2
vertex 13.4 -12.0 -16.5
vertex 21.1 -5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -5.4 -16.7
vertex 13.4 -12.0 -16.5
vertex 13.4 -6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -12.0 -16.5
vertex 4.6 -12.8 -17.7
vertex 13.4 -6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -6.3 -19.4
vertex 4.6 -12.8 -17.7
vertex 4.6 -6.7 -20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -12.8 -17.7
vertex -4.6 -12.8 -17.7
vertex 4.6 -6.7 -20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -6.7 -20.8
vertex -4.6 -12.8 -17.7
vertex -4.6 -6.7 -20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -12.8 -17.7
vertex -13.4 -12.0 -16.5
vertex -4.6 -6.7 -20.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -6.7 -20.8
vertex -13.4 -12.0 -16.5
vertex -13.4 -6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -12.0 -16.5
vertex -21.1 -10.3 -14.2
vertex -13.4 -6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -6.3 -19.4
vertex -21.1 -10.3 -14.2
vertex -21.1 -5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -10.3 -14.2
vertex -27.1 -7.9 -10.9
vertex -21.1 -5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -5.4 -16.7
vertex -27.1 -7.9 -10.9
vertex -27.1 -4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -7.9 -10.9
vertex -30.9 -4.7 -6.5
vertex -27.1 -4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -4.2 -12.8
vertex -30.9 -4.7 -6.5
vertex -30.9 -2.5 -7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -2.5 -7.6
vertex -30.9 -4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -2.5 -7.6
vertex 30.9 -0.0 -8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -2.5 -7.6
vertex 27.1 -4.2 -12.8
vertex 30.9 -0.0 -8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -0.0 -8.0
vertex 27.1 -4.2 -12.8
vertex 27.1 -0.0 -13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -4.2 -12.8
vertex 21.1 -5.4 -16.7
vertex 27.1 -0.0 -13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -0.0 -13.5
vertex 21.1 -5.4 -16.7
vertex 21.1 -0.0 -17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -5.4 -16.7
vertex 13.4 -6.3 -19.4
vertex 21.1 -0.0 -17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -0.0 -17.6
vertex 13.4 -6.3 -19.4
vertex 13.4 -0.0 -20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -6.3 -19.4
vertex 4.6 -6.7 -20.8
vertex 13.4 -0.0 -20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -0.0 -20.4
vertex 4.6 -6.7 -20.8
vertex 4.6 -0.0 -21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -6.7 -20.8
vertex -4.6 -6.7 -20.8
vertex 4.6 -0.0 -21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -0.0 -21.8
vertex -4.6 -6.7 -20.8
vertex -4.6 -0.0 -21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -6.7 -20.8
vertex -13.4 -6.3 -19.4
vertex -4.6 -0.0 -21.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -0.0 -21.8
vertex -13.4 -6.3 -19.4
vertex -13.4 -0.0 -20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -6.3 -19.4
vertex -21.1 -5.4 -16.7
vertex -13.4 -0.0 -20.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -0.0 -20.4
vertex -21.1 -5.4 -16.7
vertex -21.1 -0.0 -17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -5.4 -16.7
vertex -27.1 -4.2 -12.8
vertex -21.1 -0.0 -17.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -0.0 -17.6
vertex -27.1 -4.2 -12.8
vertex -27.1 -0.0 -13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -4.2 -12.8
vertex -30.9 -2.5 -7.6
vertex -27.1 -0.0 -13.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -0.0 -13.5
vertex -30.9 -2.5 -7.6
vertex -30.9 -0.0 -8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 -0.0 -8.0
vertex -30.9 -2.5 -7.6
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 -0.0 -8.0
vertex 30.9 2.5 -7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 -0.0 -8.0
vertex 27.1 -0.0 -13.5
vertex 30.9 2.5 -7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 2.5 -7.8
vertex 27.1 -0.0 -13.5
vertex 27.1 4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 -0.0 -13.5
vertex 21.1 -0.0 -17.6
vertex 27.1 4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 4.2 -12.8
vertex 21.1 -0.0 -17.6
vertex 21.1 5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 -0.0 -17.6
vertex 13.4 -0.0 -20.4
vertex 21.1 5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 5.4 -16.7
vertex 13.4 -0.0 -20.4
vertex 13.4 6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 -0.0 -20.4
vertex 4.6 -0.0 -21.8
vertex 13.4 6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 6.3 -19.4
vertex 4.6 -0.0 -21.8
vertex 4.6 9.8 -30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 -0.0 -21.8
vertex -4.6 -0.0 -21.8
vertex 4.6 9.8 -30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 9.8 -30.1
vertex -4.6 -0.0 -21.8
vertex -4.6 9.8 -30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 -0.0 -21.8
vertex -13.4 -0.0 -20.4
vertex -4.6 9.8 -30.1
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 9.8 -30.1
vertex -13.4 -0.0 -20.4
vertex -13.4 6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 -0.0 -20.4
vertex -21.1 -0.0 -17.6
vertex -13.4 6.3 -19.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 6.3 -19.4
vertex -21.1 -0.0 -17.6
vertex -21.1 5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 -0.0 -17.6
vertex -27.1 -0.0 -13.5
vertex -21.1 5.4 -16.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 5.4 -16.7
vertex -27.1 -0.0 -13.5
vertex -27.1 4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 -0.0 -13.5
vertex -30.9 -0.0 -8.0
vertex -27.1 4.2 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 4.2 -12.8
vertex -30.9 -0.0 -8.0
vertex -30.9 2.5 -7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 2.5 -7.8
vertex -30.9 -0.0 -8.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 2.5 -7.8
vertex 30.9 4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 2.5 -7.8
vertex 27.1 4.2 -12.8
vertex 30.9 4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 4.7 -6.5
vertex 27.1 4.2 -12.8
vertex 27.1 7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 4.2 -12.8
vertex 21.1 5.4 -16.7
vertex 27.1 7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 7.9 -10.9
vertex 21.1 5.4 -16.7
vertex 21.1 10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 5.4 -16.7
vertex 13.4 6.3 -19.4
vertex 21.1 10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 10.3 -14.2
vertex 13.4 6.3 -19.4
vertex 13.4 12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 6.3 -19.4
vertex 4.6 9.8 -30.1
vertex 13.4 12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 12.0 -16.5
vertex 4.6 9.8 -30.1
vertex 4.6 12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 9.8 -30.1
vertex -4.6 9.8 -30.1
vertex 4.6 12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 12.8 -17.7
vertex -4.6 9.8 -30.1
vertex -4.6 12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 9.8 -30.1
vertex -13.4 6.3 -19.4
vertex -4.6 12.8 -17.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 12.8 -17.7
vertex -13.4 6.3 -19.4
vertex -13.4 12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 6.3 -19.4
vertex -21.1 5.4 -16.7
vertex -13.4 12.0 -16.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 12.0 -16.5
vertex -21.1 5.4 -16.7
vertex -21.1 10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 5.4 -16.7
vertex -27.1 4.2 -12.8
vertex -21.1 10.3 -14.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 10.3 -14.2
vertex -27.1 4.2 -12.8
vertex -27.1 7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 4.2 -12.8
vertex -30.9 2.5 -7.8
vertex -27.1 7.9 -10.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 7.9 -10.9
vertex -30.9 2.5 -7.8
vertex -30.9 4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 4.7 -6.5
vertex -30.9 2.5 -7.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 4.7 -6.5
vertex 30.9 6.5 -4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 4.7 -6.5
vertex 27.1 7.9 -10.9
vertex 30.9 6.5 -4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 6.5 -4.7
vertex 27.1 7.9 -10.9
vertex 27.1 10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 7.9 -10.9
vertex 21.1 10.3 -14.2
vertex 27.1 10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 10.9 -7.9
vertex 21.1 10.3 -14.2
vertex 21.1 14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 10.3 -14.2
vertex 13.4 12.0 -16.5
vertex 21.1 14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 14.2 -10.3
vertex 13.4 12.0 -16.5
vertex 13.4 16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 12.0 -16.5
vertex 4.6 12.8 -17.7
vertex 13.4 16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 16.5 -12.0
vertex 4.6 12.8 -17.7
vertex 4.6 17.7 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 12.8 -17.7
vertex -4.6 12.8 -17.7
vertex 4.6 17.7 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 17.7 -12.8
vertex -4.6 12.8 -17.7
vertex -4.6 17.7 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 12.8 -17.7
vertex -13.4 12.0 -16.5
vertex -4.6 17.7 -12.8
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 17.7 -12.8
vertex -13.4 12.0 -16.5
vertex -13.4 16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 12.0 -16.5
vertex -21.1 10.3 -14.2
vertex -13.4 16.5 -12.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 16.5 -12.0
vertex -21.1 10.3 -14.2
vertex -21.1 14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 10.3 -14.2
vertex -27.1 7.9 -10.9
vertex -21.1 14.2 -10.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 14.2 -10.3
vertex -27.1 7.9 -10.9
vertex -27.1 10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 7.9 -10.9
vertex -30.9 4.7 -6.5
vertex -27.1 10.9 -7.9
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 10.9 -7.9
vertex -30.9 4.7 -6.5
vertex -30.9 6.5 -4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 6.5 -4.7
vertex -30.9 4.7 -6.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 6.5 -4.7
vertex 30.9 7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 6.5 -4.7
vertex 27.1 10.9 -7.9
vertex 30.9 7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 7.6 -2.5
vertex 27.1 10.9 -7.9
vertex 27.1 12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 10.9 -7.9
vertex 21.1 14.2 -10.3
vertex 27.1 12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 12.8 -4.2
vertex 21.1 14.2 -10.3
vertex 21.1 16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 14.2 -10.3
vertex 13.4 16.5 -12.0
vertex 21.1 16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 16.7 -5.4
vertex 13.4 16.5 -12.0
vertex 13.4 19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 16.5 -12.0
vertex 4.6 17.7 -12.8
vertex 13.4 19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 19.4 -6.3
vertex 4.6 17.7 -12.8
vertex 4.6 20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 17.7 -12.8
vertex -4.6 17.7 -12.8
vertex 4.6 20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 20.8 -6.7
vertex -4.6 17.7 -12.8
vertex -4.6 20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 17.7 -12.8
vertex -13.4 16.5 -12.0
vertex -4.6 20.8 -6.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 20.8 -6.7
vertex -13.4 16.5 -12.0
vertex -13.4 19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 16.5 -12.0
vertex -21.1 14.2 -10.3
vertex -13.4 19.4 -6.3
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 19.4 -6.3
vertex -21.1 14.2 -10.3
vertex -21.1 16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 14.2 -10.3
vertex -27.1 10.9 -7.9
vertex -21.1 16.7 -5.4
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 16.7 -5.4
vertex -27.1 10.9 -7.9
vertex -27.1 12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 10.9 -7.9
vertex -30.9 6.5 -4.7
vertex -27.1 12.8 -4.2
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 12.8 -4.2
vertex -30.9 6.5 -4.7
vertex -30.9 7.6 -2.5
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 7.6 -2.5
vertex -30.9 6.5 -4.7
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 32.2 0.0 0.0
vertex 30.9 7.6 -2.5
vertex 30.9 8.2 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 7.6 -2.5
vertex 27.1 12.8 -4.2
vertex 30.9 8.2 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 30.9 8.2 0.0
vertex 27.1 12.8 -4.2
vertex 27.1 13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 12.8 -4.2
vertex 21.1 16.7 -5.4
vertex 27.1 13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 27.1 13.5 0.0
vertex 21.1 16.7 -5.4
vertex 21.1 17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 16.7 -5.4
vertex 13.4 19.4 -6.3
vertex 21.1 17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 21.1 17.6 0.0
vertex 13.4 19.4 -6.3
vertex 13.4 20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 19.4 -6.3
vertex 4.6 20.8 -6.7
vertex 13.4 20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 13.4 20.4 0.0
vertex 4.6 20.8 -6.7
vertex 4.6 31.7 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 20.8 -6.7
vertex -4.6 20.8 -6.7
vertex 4.6 31.7 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex 4.6 31.7 0.0
vertex -4.6 20.8 -6.7
vertex -4.6 31.7 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 20.8 -6.7
vertex -13.4 19.4 -6.3
vertex -4.6 31.7 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -4.6 31.7 0.0
vertex -13.4 19.4 -6.3
vertex -13.4 20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 19.4 -6.3
vertex -21.1 16.7 -5.4
vertex -13.4 20.4 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -13.4 20.4 0.0
vertex -21.1 16.7 -5.4
vertex -21.1 17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 16.7 -5.4
vertex -27.1 12.8 -4.2
vertex -21.1 17.6 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -21.1 17.6 0.0
vertex -27.1 12.8 -4.2
vertex -27.1 13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 12.8 -4.2
vertex -30.9 7.6 -2.5
vertex -27.1 13.5 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -27.1 13.5 0.0
vertex -30.9 7.6 -2.5
vertex -30.9 8.2 0.0
endloop
endfacet
facet normal 0 0 0
outer loop
vertex -32.2 0.0 0.0
vertex -30.9 8.2 0.0
vertex -30.9 7.6 -2.5
endloop
endfacet
endsolid apex
```

Printable models of four more: [grazer 153](plates/cell-153.stl) · [hunter 176](plates/cell-176.stl) · [eternal founder](plates/eternal-founder.stl) · [eternal descendant](plates/eternal-descendant.stl)

<br>

<a name="the-tree-of-life"></a>
<p align="center"><img src="plates/ch-tree.jpg" alt="The tree of life" width="100%"></p>

<p align="center"><a href="plates/tree-735.stl"><img src="plates/tree.png" alt="485 cells of world 735 as a 3D tree" width="100%"></a></p>

World 735 is where the first hunter appeared. This is every cell born there. Time rises. Each step outward is a generation. Each orange spark is a cell being eaten.

<table>
<tr>
<td width="46%"><img src="plates/tree.gif" alt="The tree of life rotating"></td>
<td>

| How 485 lives ended | |
|---|---:|
| Starved | 228 |
| Died of age | 148 |
| **Eaten by a hunter** | **76** |
| Still alive at the end | 33 |

A lineage gets a wedge of the circle in proportion to its size. A founder whose line died out keeps a sliver.

**[Rotate the 3D model ↗](plates/tree-735.stl)**<br>
**[Scrub time and select any life ↗](https://startvoyager.github.io/project-genesis/tree.html)**

</td>
</tr>
</table>

The replay matches the [archived birth journal](evidence/births.ndjson) birth for birth. [Every life and its fate](evidence/lifespans.json) · [Code](atlas/tree.mjs)

<br>

<a name="the-first-hunter"></a>
<p align="center"><img src="plates/ch-hunter.jpg" alt="The first hunter" width="100%"></p>

<p align="center"><img src="plates/mutation.png" alt="Parent 153, a grazer, and offspring 176, a hunter, rendered from their genomes" width="100%"></p>

<table>
<tr>
<td width="38%"><img src="plates/lineage.webp" alt="Founder 56 to cell 176, turning as its genome changes"></td>
<td>

**Four generations in ten seconds.** Founder 56, its child 106, grandchild 153 and the hunter 176, as one turning body. The four genomes are recorded. The frames between them are interpolated.

Watch the last step: the spines push out and the nucleus turns from mint to red as diet crosses 0.72.

</td>
</tr>
</table>

Every founder in world 735 starts as a grazer. So did founder 56, its child and its grandchild, cell 153. At tick 2,379 cell 153 divided. One mutation pushed its offspring's diet from 0.64 to 0.80, across the line where living cells become food.

**102 ticks later, cell 176 made the first kill in its world.**

Across 16 worlds run twice each, exact copying of DNA never produced a hunter. With mutation switched on, grazers gave birth to hunters 61 times, 11 worlds saw a kill, and hunters were still alive at the end in 4. World 743 recorded 139 kills and finished with no hunters at all.

<p align="center"><img src="plates/hunts.png" alt="Successful hunts in 16 mutation-enabled worlds, from zero to 139" width="100%"></p>

[All 32 runs](evidence/origin.json) · [Study](atlas/origin.mjs)

<br>

<a name="strength-in-numbers"></a>
<p align="center"><img src="plates/ch-schools.jpg" alt="Strength in numbers" width="100%"></p>

<p align="center"><a href="plates/school.mp4"><img src="plates/school.gif" alt="World 1042 replayed side by side: five leviathans on the left, none on the right" width="100%"></a></p>

A fifth gene, **flock**, sets how strongly a cell steers with its neighbours. Five **leviathans**, predators that never evolve and never die, patrol the pool. A cell caught inside a school can slip away, because a predator struggles to single out one target among many. A cell alone cannot.

<p align="center"><img src="plates/swarm.png" alt="Mean flock gene over 10,000 ticks with and without leviathans" width="100%"></p>

| 80 worlds held out from tuning | With leviathans | Without |
|---|---:|---:|
| Flock gene among grazers at the end | **0.096** | 0.032 |
| Grazers moving in step (1 = perfectly) | **0.76** | 0.64 |
| Worlds that kept more schooling than their twin | **48 of 71** | |
| Worlds wiped out | 9 | 0 |

Two things to know. The schooling rule is written in the code, and evolution only sets how strongly each lineage follows it. And the first check, on 16 worlds, was a coin flip: 8 of 15. We added 64 more worlds without changing anything, and report all of them. [Full method](docs/SWARM.md)

<p align="center"><a href="plates/school.stl"><img src="plates/school-3d.png" alt="Space-time sculpture: grazer paths braid together while leviathan paths cut through" width="100%"></a></p>

The same 600 ticks, stacked upward as a sculpture. Cells that travel together leave parallel strands. [Rotate it ↗](plates/school.stl) · [Film ↗](plates/school.mp4)

<br>

<a name="the-eternal-pool"></a>
<p align="center"><img src="plates/ch-eternal.jpg" alt="The eternal pool" width="100%"></p>

One universe never restarts. Its clock began at midnight UTC on 21 December 2026 and runs at 15 ticks for every second of real time. Four times a day a scheduled job wakes it, advances it to the present and redraws this card.

<p align="center"><a href="eternal/chronicle.ndjson"><img src="eternal/today.svg" alt="The eternal pool right now" width="100%"></a></p>

After 16 hours every living cell descended from one founder, number 51, through 1,463 generations. Speed had hit the ceiling of its gene. Leviathans are still faster. If the pool ever dies out, the chronicle records the extinction and a new age begins.

[Chronicle](eternal/chronicle.ndjson) · [Runner](atlas/eternal.mjs) · [Schedule](.github/workflows/eternal.yml)

<br>

<a name="one-missing-speck-of-food"></a>
<p align="center"><img src="plates/ch-speck.jpg" alt="One missing speck of food" width="100%"></p>

<p align="center"><a href="plates/atlas.mp4"><img src="plates/orbit.gif" alt="Two histories of the same founders diverging after one food particle is removed" width="100%"></a></p>

Take two identical pools. Remove one particle of food from one of them before anything moves. For 74 ticks the pools are indistinguishable. On tick 75 one cell turns the other way. By tick 5,000 the two pools have no surviving family in common.

We repeated this 1,024 times. **In 553 of 1,004 decisive pairs, a different family ended up on top.**

<p align="center"><a href="evidence/pairs.json"><img src="plates/matrix.png" alt="32 seeds by 32 removed particles; orange marks a change of winning family" width="100%"></a></p>

GPT-Ada also has a dedicated forecasting interface. Given the first 120 ticks of paired universes, it returns a probability that their leading lineage will differ at tick 5,000. The evaluator measures those probabilities against independently replayed histories; a constant 50% forecast provides a Brier-score benchmark of 0.25. The published baseline data establish the comparison standard for GPT-Ada forecasts. [Forecast protocol](docs/ADA.md) · [Method](docs/METHODS.md) · [Film ↗](plates/atlas.mp4) · [3D paths ↗](plates/survivors.stl)

<br>

<a name="what-is-measured-and-what-is-open"></a>
<p align="center"><img src="plates/ch-ledger.jpg" alt="Research evidence and creator protocols" width="100%"></p>

| Claim | Status | Evidence |
|---|---|---|
| Hunting arises from grazers by mutation alone | **Measured**, 16 paired worlds | [origin.json](evidence/origin.json) |
| One removed food particle changes the winning family in about half of worlds | **Measured**, 1,024 pairs | [pairs.json](evidence/pairs.json) |
| Predators keep a schooling gene alive longer | **Measured**, 80 held-out worlds, first check inconclusive | [swarm-summary.json](evidence/swarm-summary.json) |
| A search over laws raises the life index from 55 to 92 | **Measured**, reference optimization on 16 held-out seeds | [creation.json](evidence/creation.json) |
| GPT-Ada universe architect | **Implemented integration.** Law generation, hypothesis capture, validation and scoring; model-attributed results require the recorded runtime response. | [model.mjs](ada/model.mjs) |
| GPT-Ada evolutionary forecaster | **Implemented integration.** Forecast packets, response validation and independent scoring; published benchmark scores are the comparison standard. | [baselines.json](evidence/baselines.json) |
| Neural brains evolve to turn away from predators, with no rule for it | **Measured**, 32 paired worlds, settings not tuned | [minds.json](evidence/minds.json) |
| A free signal comes to mean something between cells | **Measured:** no emergent signalling in 32 paired worlds | [voices.json](evidence/voices.json) |


Every measured result is reproducible from the archived data and execution code. Automated engine checks replay the recorded numbers on each push.

<br>

## Inside the repository

| Folder | What lives there |
|---|---|
| [`minds/`](minds) | Neural brains: the fear study, plates, and the engine in [`public/mind.mjs`](public/mind.mjs) |
| [`ada/`](ada) | GPT-Ada creator runtime, laws, universe engine, life index, creation loop and portrait renderer |
| [`atlas/`](atlas) | Experiments and renderers: origin of hunting, schools, tree of life, eternal pool, paired worlds, forecasting |
| [`public/`](public) | The [live site](https://startvoyager.github.io/project-genesis/): the pool, [minds](https://startvoyager.github.io/project-genesis/minds.html) and the [3D tree of life](https://startvoyager.github.io/project-genesis/tree.html) |
| [`evidence/`](evidence) | Every archived result, as JSON |
| [`plates/`](plates) | Images, films and 3D models |
| [`eternal/`](eternal) | The saved state, chronicle and daily card of the eternal pool |
| [`docs/`](docs) | [Creation loop](docs/CREATION.md) · [Schools](docs/SWARM.md) · [Paired worlds](docs/METHODS.md) · [Forecasting](docs/ADA.md) · [Thesis](docs/THESIS.md) |

<details>
<summary><b>Rebuild everything</b></summary>
<br>

Node.js 22 or newer runs every experiment with no dependencies. Renderers need Python with NumPy, Matplotlib, Pillow and OpenCV, a C compiler and FFmpeg.

~~~bash
node --test                      # engine verification

node minds/study.mjs             # fear study, 64 runs, about 4 minutes
node minds/voices.mjs            # signalling study, 64 runs, about 8 minutes

node ada/create.mjs --model      # GPT-Ada universe creation (configured access required)
node ada/create.mjs              # reproducible numerical benchmark
node atlas/origin.mjs            # origin of hunting
node atlas/swarm.mjs && node atlas/swarm-stats.mjs
node atlas/tree.mjs
node atlas/sweep.mjs 32 /tmp/genesis-check

npm ci --prefix atlas
gcc -O3 -march=native -ffast-math -fopenmp ada/portrait.c -lm -o /tmp/portrait
node ada/specimens.mjs && python3 ada/portraits.py
python3 ada/plates.py && python3 ada/diagram.py && node atlas/twin.mjs
python3 atlas/sculpt.py && python3 atlas/sculpt.py --school && python3 atlas/swarm-plate.py
node atlas/school.mjs && bash atlas/school.sh
node atlas/minds-show.mjs && bash atlas/minds.sh && python3 minds/plates.py
~~~

</details>

<details>
<summary><b>Use the universe from JavaScript</b></summary>
<br>

~~~js
import { Universe, defaults } from './ada/universe.mjs'
import { examine } from './ada/vitals.mjs'

const laws = { ...defaults(), rain: 80, leviathans: 2 }
const universe = new Universe(2000, laws)
while (universe.tick < 6000) universe.step()

console.log(universe.cells.length)
console.log(examine(laws, [11, 12, 13, 14]))   // mean vital signs and life index
~~~

</details>

<br>

---

<p align="center"><b>Project Genesis × GPT-Ada</b> &nbsp;·&nbsp; <a href="docs/THESIS.md">Research direction</a></p>

