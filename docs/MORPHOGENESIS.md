# Morphogenesis

[Project](../README.md) · [World engine](WORLD_ENGINE.md) · [Experiments](WORLD_EXPERIMENTS.md)

Twenty-four numbers become one animal. Nineteen shape the body and five weight its steering. No mesh is modelled by hand, and there is no library of parts.

~~~mermaid
flowchart LR
  A[24 genes] --> B[Body plan]
  B --> C[Signed-distance volume]
  C --> D[Closed mesh]
  B --> E[Skeleton]
  E --> F[Skin weights]
  D --> F
  A --> G[Mass, speed, sight, bite, upkeep]
  F --> H[GLB, STL, Blender rig]
  G --> I[Ecosystem]
~~~

| Genes | Effect |
|---|---|
| length, girth, taper, segments | the trunk |
| symmetry | bilateral below the threshold, radial above it |
| limbs, limbLength, limbPlace, stance | how many limbs, how long, where they attach, fin or standing leg |
| jaw, fan | mandibles for prey, bristles for particles |
| eyes, eyeSize | sight |
| armor, spines, tail | plates, spikes and the tail fin |
| hue, pattern, glow | pigment and photophores |
| wFood, wFlee, wAlign, wCohere, wSpace | steering weights, from -1 to 1 |

[`body.mjs`](../morphogenesis/body.mjs) blends primitives into one volume and extracts a surface with surface nets. [`phenotype.mjs`](../morphogenesis/phenotype.mjs) turns the same genes into physical traits. A heavier jaw bites harder and costs more to carry, so a body cannot improve everything at once.

## Ten reference organisms

Their genomes were written by hand to show the range of the system. They are **not** results of evolution. Evolved bodies appear in [experiment C](WORLD_EXPERIMENTS.md#c-one-line-of-descent) and in the [observatory](https://startvoyager.github.io/project-genesis/observatory.html).

| Name | World | Role | Model |
|---|---|---|---|
| Protos | Abyss | single cell | [GLB](../assets/models/protos.glb) · [STL](../assets/models/protos.stl) |
| Catena | Abyss | multicellular chain | [GLB](../assets/models/catena.glb) · [STL](../assets/models/catena.stl) |
| Velella | Abyss | aquatic grazer | [GLB](../assets/models/velella.glb) · [STL](../assets/models/velella.stl) |
| Corona | Abyss | filter feeder | [GLB](../assets/models/corona.glb) · [STL](../assets/models/corona.stl) |
| Charon | Abyss | aquatic predator | [GLB](../assets/models/charon.glb) · [STL](../assets/models/charon.stl) |
| Tessera | Eden | herbivore | [GLB](../assets/models/bovid.glb) · [STL](../assets/models/bovid.stl) |
| Ferox | Eden | predator | [GLB](../assets/models/ferox.glb) · [STL](../assets/models/ferox.stl) |
| Castellan | Eden | armored grazer | [GLB](../assets/models/testudo.glb) · [STL](../assets/models/testudo.stl) |
| Aeolid | Exogenesis | glider | [GLB](../assets/models/aeolid.glb) · [STL](../assets/models/aeolid.stl) |
| Oculus | Exogenesis | sentinel | [GLB](../assets/models/oculus.glb) · [STL](../assets/models/oculus.stl) |

Genomes, traits and mesh counts: [species.json](../evidence/worlds/species.json). Every GLB carries a skeleton, skin weights and one looping movement. STL files are in millimetres, 40 mm to a body unit. All ten are also in [organisms.blend](../assets/models/organisms.blend).

## Checks and limits

- The tests grow random genomes and require a surface with no open edge, normalised weights and valid joints.
- Where two thin parts touch, a few edges are shared by four faces. The STL files are repaired into strict solids by [`solidify.py`](../blender/solidify.py).
- The walk and swim cycles are sine waves along the skeleton. There is no muscle or contact simulation.
- Growth is a direct mapping from genes to shape. It does not simulate cells dividing.
