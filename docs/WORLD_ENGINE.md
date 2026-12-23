# World engine

[Project](../README.md) · [Morphogenesis](MORPHOGENESIS.md) · [Experiments](WORLD_EXPERIMENTS.md) · [Asset record](ASSETS.md)

A world is one JSON file and a seed. Everything after that is computed: the same file always gives the same arrays, down to the last bit.

~~~mermaid
flowchart LR
  A[World file and seed] --> B[Validate]
  B --> C[Terrain and erosion]
  C --> D[Water and landmarks]
  D --> E[Resource field]
  E --> F[Organisms and evolution]
  F --> G[Archived runs]
  F --> H[Observatory]
  D --> I[Blender scenes]
  F --> I
~~~

| | Abyss | Eden | Exogenesis |
|---|---|---|---|
| File | [abyss.json](../worlds/abyss.json) | [eden.json](../worlds/eden.json) | [exogenesis.json](../worlds/exogenesis.json) |
| Seed | 1001 | 2002 | 3003 |
| Movement | swim | walk | glide |
| Gravity | 1.0 | 1.0 | 0.38 |
| Ground | rift with nine vents | ridges cut by simulated rain, one river network | stepped mesas, craters, six stone arches |
| Food | mineral particles near vents, drifting snow above | plants where the soil is moist | spores that float above the ground |
| Penalty | dark water shortens sight | climbing costs energy | weight that the sails do not carry costs energy |

## The steps

1. **Validate.** [`validate`](../worlds/world.mjs) lists every missing or out-of-range field. A world written by a model goes through the same check, and nothing in it is executed.
2. **Terrain.** [`terrain.mjs`](../worlds/terrain.mjs) builds a 385 × 385 heightfield from layered noise. Eden is then eroded by simulated droplets that pick up and drop sediment.
3. **Water.** Priority-flood drainage fills basins and sends every cell's rain downhill. Cells with enough upstream area become river.
4. **Landmarks.** Vents, arches and the cavern overhang, which a heightfield cannot do. [`rocks.mjs`](../worlds/rocks.mjs) makes them as signed-distance volumes and meshes them.
5. **Resources.** A fertility map decides where food appears.
6. **Evidence.** [`evidence/worlds`](../evidence/worlds) keeps the SHA-256 of every field. The tests rebuild each world and compare.

## Rebuild

~~~bash
node blender/export.mjs                       # terrain, rocks and bodies into build/
pip install bpy                               # or use an installed Blender 4.0 or later
python3 blender/worlds.py eden herd           # one still
python3 blender/worlds.py eden --blend        # save the scene file
~~~

Vegetation is a Geometry Nodes system on the terrain mesh. Its density is read from three attributes the engine wrote: slope, fertility and water depth. Fog is a shader term that depends on distance, not a rendered volume, which keeps a frame affordable on a two-core machine.

## A world from a model

[`ada/world.mjs`](../ada/world.mjs) prepares the packet for GPT-Ada: the three worlds as examples, the experiment outcomes and the answer format. A connected run stores the response identifier next to the results. **No connected run is archived in this repository yet**; these three worlds are hand-written configurations.

~~~bash
node ada/world.mjs --packet      # what the model reads
node ada/world.mjs --model       # needs ADA_URL, ADA_MODEL, ADA_API_KEY
node ada/world.mjs my-world.json # check and run your own
~~~

## Limits

- The worlds are 120 units wide and their populations are capped at 220, so a full world stops growing until something dies.
- Water in the Abyss has no currents. Wind in Exogenesis is not simulated.
- Terrain does not change after it is built. Organisms do not alter it.
