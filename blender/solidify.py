"""Makes the exported STL files strictly solid: every edge gets exactly two faces.
  python3 blender/solidify.py        needs trimesh and pymeshfix"""
import glob, os, numpy as np, trimesh, pymeshfix
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '../assets/models/*.stl'))):
    m = trimesh.load(f); solids = []
    for part in m.split(only_watertight=False):      # body and eyes are separate shells
        if len(part.faces) < 40: continue
        v, t = pymeshfix.clean_from_arrays(np.asarray(part.vertices), np.asarray(part.faces)); solids.append(trimesh.Trimesh(v, t))
    out = trimesh.util.concatenate(solids); out.export(f)
    print(os.path.basename(f), len(m.faces), '->', len(out.faces), 'solid', all(s.is_watertight for s in solids), 'volume', round(m.volume / 1000, 1), '->', round(out.volume / 1000, 1), 'cm3')
