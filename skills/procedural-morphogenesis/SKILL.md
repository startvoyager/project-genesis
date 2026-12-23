---
name: procedural-morphogenesis
description: Change how genomes become bodies, or add a reference organism.
---

# Procedural morphogenesis

1. A gene lives in `morphogenesis/genome.mjs`, its shape in `body.mjs`, its cost in `phenotype.mjs`. A gene that gives a benefit must also have a cost.
2. Do not add, remove or reorder genes without a new experiment run: seeds would no longer replay.
3. Check a body at detail 44 (observatory) and 230 (Blender). Both must report `open 0`.
4. New reference organisms go in `species.mjs` with a role and a note, and are labelled hand-written, never evolved.
