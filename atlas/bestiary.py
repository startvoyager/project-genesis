"""3D portraits of an eternal-pool founder and its deepest descendant.
Run from the repository root after node atlas/bestiary.mjs.
Uses the specimen.py encoding (speed = length, size = radius, sense = rib
twist, diet = curvature) and adds flock as the number of ribs.
Writes plates/eternal.png, plates/eternal-founder.stl, plates/eternal-descendant.stl."""
import json, struct
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection

B = json.load(open('evidence/bestiary.json'))
ink, mint, cream, grey = '#0b0d0c', '#9beedd', '#efe6d8', '#8a877f'

def shell(d, n=72, m=36):
    ribs = 4 + round(16 * d['flock'])
    v, u = np.meshgrid(np.arange(n) * 2 * np.pi / n, np.arange(1, m) * np.pi / m)
    r = np.sin(u) ** .82 * (.64 + d['size']) * (1 + .17 * np.cos(ribs * v + u * 5 * d['sense']) + .06 * np.cos(24 * u))
    x = (1 + d['speed']) * np.cos(u)
    y = r * np.cos(v)
    z = r * np.sin(v) + d['diet'] * np.cos(u) ** 2
    pts = np.vstack(([[1 + d['speed'], 0, d['diet']]], np.c_[x.ravel(), y.ravel(), z.ravel()], [[-1 - d['speed'], 0, d['diet']]]))
    faces = []
    for j in range(n):
        a, b = j + 1, (j + 1) % n + 1
        faces.append([0, a, b])
        for k in range(m - 2):
            faces.extend([[a, a + n, b], [b, a + n, b + n]])
            a, b = a + n, b + n
        faces.append([len(pts) - 1, b, a])
    return pts[np.array(faces)], ribs

def normals(t):
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)

fig = plt.figure(figsize=(16, 9), dpi=110, facecolor=ink)
def label(x, y, s, size, color='white', font='DejaVu Sans Mono', **kw):
    fig.text(x, y, s, fontsize=size, color=color, fontfamily=font, **kw)
label(.045, .92, 'GENESIS   /   03', 14, cream)
label(.955, .92, f"ETERNAL POOL   +   AGE {B['age']}   +   TICK {B['tick']:,}", 14, cream, ha='right')
fig.add_artist(plt.Line2D([.045, .955], [.895, .895], color='#2a2a27', lw=1))
label(.045, .8, f"{B['descendant']['generation']:,} generations later.", 40, 'white', 'Inter', fontweight='bold')
for k, key in enumerate(['founder', 'descendant']):
    c = B[key]; d = c['dna']
    t, ribs = shell(d)
    with open(f'plates/eternal-{key}.stl', 'wb') as f:
        f.write(struct.pack('<80sI', f"GENESIS / eternal / cell {c['id']}".encode(), len(t)))
        for nrm, face in zip(normals(t), t):
            f.write(struct.pack('<12fH', *nrm, *face.flatten(), 0))
    ax = fig.add_axes([.03 + .48 * k, .25, .46, .5], xlim=(-2.5, 2.5), ylim=(-1.95, 1.95), aspect='equal'); ax.axis('off')
    t = t @ np.array([[.96, .28, 0], [-.28, .96, 0], [0, 0, 1]])
    t = t[t[:, :, 2].mean(1).argsort()]
    n = normals(t)
    light = np.maximum(0, n @ np.array([-.45, .76, .46]))
    base = np.array([.94, .9, .84]) if k == 0 else np.array([.39, .94, .87])
    rgb = np.outer(.09 + .79 * light + .32 * (1 - abs(n[:, 2])) ** 3, base)
    rgb += np.outer(np.maximum(0, n @ np.array([-.26, .43, .864])) ** 21, [1, .95, .85])
    rgb = rgb.clip(0, 1)
    ax.add_collection(PolyCollection(t[:, :, :2], facecolors=rgb, edgecolors=rgb, linewidths=.4))
    x0 = .06 + .48 * k
    label(x0, .2, ['Founder', 'Descendant'][k] + f"   /   {c['id']:,}", 22, 'white', 'DejaVu Serif')
    label(x0, .145, f"GENERATION {c['generation']:,}     FAMILY {c['family']}     {ribs} RIBS", 12, cream if k == 0 else mint)
    label(x0, .1, '   '.join(f"{g.upper()} {d[g]:.2f}" for g in ['speed', 'sense', 'size', 'diet', 'flock']), 11, grey)
label(.045, .045, 'LENGTH = SPEED   ·   RADIUS = SIZE   ·   TWIST = SENSE   ·   CURVE = DIET   ·   RIBS = FLOCK', 11, grey)
fig.savefig('plates/eternal.png', facecolor=ink)
