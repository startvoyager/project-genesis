---
name: blender-production
description: Build scenes, rigs, renders and exports with Blender and Python.
---

# Blender production

1. `node blender/export.mjs` first. Scenes read `build/`, never hand-edited files.
2. Shared code is in `blender/genesis.py`. It must run in Blender 4.0 and in current `bpy`; pick sockets by name or by enabled type, not by index.
3. Preview at `--size 640 --samples 8` and look at the picture before a full render.
4. Interface captures come from `blender/desk.py` in the real application. Never draw or generate an interface.
5. Reopen every exported GLB and check meshes, joints and animation.
