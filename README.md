![GENESIS — 64 founders, one shared pool](media/cover.svg)

<p align="center">
  <a href="https://genesis-attractor.vercel.app/"><strong>Open the live pool</strong></a> &nbsp; · &nbsp;
  <a href="https://genesis-attractor.vercel.app/?seed=731&amp;pause">Start at tick zero</a> &nbsp; · &nbsp;
  <a href="media/genesis.mp4">Watch the 16-second film</a> &nbsp; · &nbsp;
  <a href="">Attractor AI ↗</a>
</p>

# Which families survive?

At tick 200, the pool holds **111 cells from 59 families**. By tick 10,000, it holds **46 cells from just two families**. Follow either survivor back far enough and you reach one of 64 founders.

Those numbers come from [seed 731](lab/baseline.json). Change a single setting and run it again.

<p align="center"><img src="media/life.gif" width="720" alt="A four-second crop of the first feeding rush. Cells turn toward nearby food, then split."></p>

## Your first experiment

1. Open [the paused pool](https://genesis-attractor.vercel.app/?seed=731&amp;pause). Press **Play**. The first generation starts with 320 food particles.
2. Select a coral cell. Rings mark its living family. Watch its energy as it approaches a smaller neighbor.
3. Set **Food supply** to 22%, then press **Replay**. This resets the seed and keeps your settings. Use **16×** to move through lean periods.
4. Choose **Export** to keep a snapshot, including the generator state. **Live pool** returns to the current shared cycle.

| Ecosystem · tick 79 | Specimen · tick 122 |
|:---:|:---:|
| [![Population history and family counts](media/pool.png)](media/pool.png) | [![A magnified founder and its inherited traits](media/cell.png)](media/cell.png) |
| Track turnover as food disappears. | Inspect the parent, energy and four traits of one cell. |

The film follows one uninterrupted sequence of simulation steps. It switches to specimen view, visits two cells and accelerates to 4×. [Download the MP4](https://raw.githubusercontent.com/startvoyager/Project-Genesis/main/media/genesis.mp4).

## Field notes · 10,000 ticks

All three runs start from the same founders. Each row links to six recorded observations.

| Run | Food | Mutation per trait | Living | Families | Births | Deaths | Deepest living generation |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Baseline](lab/baseline.json) | 55% | 16% | 46 | 2 | 390 | 408 | 14 |
| [Scarcity](lab/scarcity.json) | 22% | 16% | 19 | 1 | 182 | 227 | 16 |
| [Inheritance only](lab/control.json) | 55% | 0% | 48 | 4 | 359 | 375 | 17 |

The most interesting difference is easy to miss. With mutation switched off, **four** founding families survive, twice the baseline count. That observation raises a question for the next run. Does it persist across seeds?

One seed gives us a case study. The same random stream drives mutation, movement and food placement, so changing a setting can also change the sequence of events. A stronger experiment would isolate those streams and repeat paired trials.

## Inside a tick

~~~mermaid
flowchart TD
  A[Seed and settings] --> B[Place food]
  B --> C[Sense nearby targets]
  C --> D{Nearest target}
  D -->|Food| E[Graze]
  D -->|Smaller prey| F[Hunt]
  D -->|None| G[Wander]
  E --> H[Move and pay energy costs]
  F --> H
  G --> H
  H --> I[Remove dead cells]
  I --> J{Energy at least 110 and room left?}
  J -->|Yes| K[Split energy and copy traits]
  K --> L[Mutate offspring]
  J -->|No| M[Advance clock]
  L --> M
  M --> B
~~~

[The engine](public/world.mjs) updates cells in array order. A cell can eat when its target falls inside its contact radius. Newborns wait until the next tick to move. A family survives as long as any descendant of its founder remains alive.

| Trait | What it changes | Trade-off |
|---|---|---|
| Speed | Travel between 0.67 and 2.32 units per tick | Movement cost grows quadratically with speed. |
| Sense | Search within 28 to 108 units | Wider searches drain more energy. |
| Size | Contact radius and prey eligibility | Larger bodies cost more to maintain. |
| Diet | Values above 0.72 enable hunting | A hunter gains 6 energy from food. A grazer gains 16. |

A hunter needs a size advantage greater than 0.16. It takes up to 48 energy from a kill. At division a child receives half the parent's energy and a copy of each trait. A mutation adds an offset of up to ±0.18, clipped to the unit interval.

**Model boundaries.** The pool holds up to 240 cells. Cells die at 1,800 ticks or when energy runs out. Founders, food, predation and division are programmed rules. The experiment measures which lineages persist under those rules. It makes no claim about the origin of biological life.

## GPT-Ada · research workflow

The [research brief](lab/brief.md) gives GPT-Ada a specific job. Compare family retention, identify a confound and design a follow-up that could disprove the proposed explanation.

~~~mermaid
flowchart LR
  A[Three run logs] --> C[Research adapter]
  B[Field brief] --> C
  C --> D[GPT-Ada]
  D --> E[Reviewable report]
  E --> F[New experiment]
  F --> A
~~~

| Stage | What helps Ada | What to check |
|---|---|---|
| Read the pool | Six checkpoints per run and explicit trait rules | Every reported count matches a log. |
| Challenge an explanation | A zero-mutation control and a lower food supply | The report separates observation from hypothesis. |
| Design the next run | A replayable seed and a headless runner | The proposal names a metric and a result that would refute it. |

The browser and the command-line runner use the same local engine. The published counts and footage come from that engine. The optional [GPT-Ada adapter](lab/ada.mjs) has been checked in dry-run mode. No GPT-Ada response or model-authored result is attributed to this release.

~~~bash
# Inspect exactly what the adapter would send. No network request.
node lab/ada.mjs --dry-run

# With ADA_URL, ADA_MODEL and ADA_API_KEY configured in your shell
node lab/ada.mjs > report.local.json
~~~

Use the full HTTPS Responses-compatible URL and model identifier supplied by your access provider. Keep credentials outside the repository. The adapter sends the brief and aggregate logs, then records the returned model ID, response ID and report. Review the report before changing any rules. [OpenAI Voyager](https://openai.com/index/voyager/)

## Run it locally

Use Node.js 22+ for experiments and Python 3 for the static server. No package installation or API key is required to run the pool.

~~~bash
git clone https://github.com/startvoyager/project-genesis.git
cd Project-Genesis
node --test
node lab/run.mjs 731 55 16
node lab/run.mjs 731 22 16
node lab/run.mjs 731 55 0
python3 -m http.server 8080 --directory public
~~~

Open [localhost:8080](http://localhost:8080/?seed=731). To advance a browser export by another 1,000 ticks, run `node lab/run.mjs --resume path/to/export.json`.

### Embed a world in JavaScript

~~~js
import { World } from './public/world.mjs'

const pool = new World(731, 55, 16)
for (let t = 0; t < 200; t++) pool.step()
console.log(pool.stats())
// 111 living, 56 births, 9 deaths, 59 surviving families
~~~

### How the shared clock works

[The viewer](public/app.mjs) derives a seed from the UTC quarter-hour and advances to the current tick at 15 ticks per second. Every 15 minutes a new pool begins. Visitors reconstruct the same timeline on their devices. Clock drift and differences in floating-point math can affect agreement. There is no permanent server-side population.

Pausing, changing speed or moving a slider forks a local run. A seed link restores the starting conditions. Export captures the precise state. [The renderer](public/art.mjs) draws the water and organisms independently of the simulation's random stream.

---

<p align="center"><b>Attractor AI</b> &nbsp; / &nbsp; <a href="https://genesis-attractor.vercel.app/">Return to the pool</a></p>
