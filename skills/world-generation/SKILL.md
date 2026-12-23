---
name: world-generation
description: Create, change or validate a Project Genesis world. Use for terrain, water, landmarks, resources and world files.
---

# World generation

1. Copy the closest file in `worlds/` and give it a new id and seed. Keep every field.
2. Run `node ada/world.mjs worlds/<id>.json`. It lists invalid fields, then runs three seeds. Do not continue if a population dies in all three.
3. Change terrain code only when no field can express the idea. `worlds/terrain.mjs` must stay free of Node imports, because the browser loads it.
4. Rebuild evidence with `node blender/export.mjs`, then run `node --test test/worlds.test.mjs`. A changed digest for an existing world is a breaking change: archived experiments depend on it.
