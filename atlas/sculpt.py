"""Render the world 735 tree of life from public/tree-735.json.
Run from the repository root with numpy, matplotlib and Pillow.
Writes plates/tree.png (still) and plates/tree.gif (one full turn)."""
import json, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
from PIL import Image

rows = json.load(open('public/tree-735.json'))
ink, mint, hot, cream = '#0b0d0c', np.array([.61, .93, .87]), np.array([1, .35, .15]), '#efe6d8'
END = 10000
R = lambda g: 14 + 7 * g
Z = lambda t: t * 0.012
cells = {r[0]: dict(id=r[0], parent=r[1], gen=r[3], born=r[4], died=r[5], angle=r[6],
                    diet=r[7], cause=r[11]) for r in rows}

def pos(c, t):
    return np.array([R(c['gen']) * np.cos(c['angle']), R(c['gen']) * np.sin(c['angle']), Z(t)])

tris, tone, glow = [], [], []
def prism(a, b, r, color, shine):
    d = b - a
    L = np.linalg.norm(d)
    if L < 1e-6: return
    u = d / L
    ref = np.array([0, 0, 1.]) if abs(u[2]) < .9 else np.array([1., 0, 0])
    p = np.cross(u, ref); p /= np.linalg.norm(p)
    q = np.cross(u, p)
    ang = np.arange(6) * np.pi / 3
    off = r * (np.cos(ang)[:, None] * p + np.sin(ang)[:, None] * q)
    A, B = a + off, b + off
    for i in range(6):
        j = (i + 1) % 6
        tris.extend([[A[i], A[j], B[i]], [B[i], A[j], B[j]]])
        tone.extend([color, color]); glow.extend([shine, shine])

for c in cells.values():
    hunter = c['diet'] > .72
    color = hot if hunter else mint
    shine = 1.15 if c['cause'] == 'l' else (.85 if hunter else .42)
    prism(pos(c, c['born']), pos(c, c['died']), .9 if hunter else .5, color, shine)
    if c['parent']:
        prism(pos(cells[c['parent']], c['born']), pos(c, c['born']), .28, color, shine * .7)

T = np.array(tris); T[:, :, 2] -= Z(END) / 2
tone, glow = np.array(tone), np.array(glow)
N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12

def bloom(path, strength=.55):
    import cv2
    im = cv2.imread(path)
    small = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 6)
    glow = cv2.resize(small, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)
    cv2.imwrite(path, cv2.addWeighted(im, 1, glow, strength, 0))

def frame(phi, size=(9, 9), title=True, dpi=100):
    c, s = np.cos(phi), np.sin(phi)
    rot = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    e = np.radians(16)
    tilt = np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]])
    M = tilt @ rot
    P = T @ M.T
    n = N @ M.T
    order = P[:, :, 1].mean(1).argsort()[::-1]  # far to near (y is depth)
    light = np.abs(n @ np.array([-.5, -.6, .62]) / np.linalg.norm([-.5, -.6, .62]))
    rim = (1 - np.abs(n[:, 1])) ** 3
    rgb = (tone * (.18 + .82 * light[:, None]) * glow[:, None] + .25 * rim[:, None]).clip(0, 1)
    fig = plt.figure(figsize=size, facecolor=ink, dpi=dpi)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=ink)
    ax.set_xlim(-120, 120); ax.set_ylim(-110, 130); ax.set_aspect('equal'); ax.axis('off')
    pts = P[order][:, :, [0, 2]]
    ax.add_collection(PolyCollection(pts, facecolors=rgb[order], edgecolors=rgb[order], linewidths=.3))
    # Orange sparks mark the 76 cells that were eaten, at the moment of death.
    E = np.array([pos(c, c['died']) for c in cells.values() if c['cause'] == 'e'])
    E[:, 2] -= Z(END) / 2
    E = E @ M.T
    ax.scatter(E[:, 0], E[:, 2], s=size[0] * 2.2, color='#ffb38a', edgecolors='none', zorder=5)
    ax.scatter(E[:, 0], E[:, 2], s=size[0] * 9, color='#ff5827', alpha=.25, edgecolors='none', zorder=4)
    if title:
        fig.text(.05, .94, 'GENESIS / 03   ·   WORLD 735 · TREE OF LIFE', color=cream, fontsize=13, fontfamily='DejaVu Sans Mono')
        fig.text(.05, .06, 'TIME ↑   10,000 TICKS        GENERATION →   RADIUS', color='#8a877f', fontsize=10, fontfamily='DejaVu Sans Mono')
    return fig

if __name__ == '__main__' and '--school' not in sys.argv:
    fig = frame(.6, size=(16, 9), title=False, dpi=110)
    ax = fig.axes[0]
    ax.set_xlim(-200, 120); ax.set_ylim(-95, 85)
    fig.text(.045, .92, 'GENESIS   /   03                                                                        WORLD 735   +   TREE OF LIFE', color=cream, fontsize=14, fontfamily='DejaVu Sans Mono')
    fig.text(.045, .83, '485 lives.\nOne family tree.', color='white', fontsize=44, fontweight='bold', fontfamily='Inter', linespacing=1.1, va='top')
    fig.text(.047, .63, 'Every cell born in world 735, replayed\nfrom its recorded genome and parent.', color='#c9c4b8', fontsize=14, fontfamily='Inter', va='top', linespacing=1.4)
    stats = [('Starved', 228, '#c9c4b8'), ('Died of age', 148, '#c9c4b8'), ('Eaten', 76, '#ff5827'), ('Alive at tick 10,000', 33, '#9beedd')]
    for k, (name, v, col) in enumerate(stats):
        y = .43 - k * .065
        fig.text(.048, y, '●  ' + name, color=col, fontsize=14, fontfamily='DejaVu Sans Mono')
        fig.text(.29, y, str(v), color=col, fontsize=14, fontfamily='DejaVu Sans Mono', ha='right')
    fig.text(.045, .07, 'TIME RISES   ·   EACH STEP OUTWARD IS A GENERATION   ·   ORANGE = HUNTER', color='#8a877f', fontsize=11, fontfamily='DejaVu Sans Mono')
    fig.savefig('plates/tree.png', facecolor=ink)
    bloom('plates/tree.png')
    plt.close(fig)
    if '--still' in sys.argv: sys.exit()
    frames = []
    for k in range(40):
        fig = frame(2 * np.pi * k / 40, size=(6, 6), dpi=100)
        fig.canvas.draw()
        fig.savefig('/tmp/_f.png', facecolor=ink); bloom('/tmp/_f.png', .45)
        frames.append(Image.open('/tmp/_f.png').convert('RGB'))
        plt.close(fig)
    pal = frames[0].quantize(colors=96, method=Image.Quantize.MEDIANCUT)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    q[0].save('plates/tree.gif', save_all=True, append_images=q[1:], duration=90, loop=0)


def school():
    """Space-time sculpture of world 1042: grazers (mint) and leviathans (orange)."""
    data = json.load(open('evidence/school-tracks.json'))
    tri, col = [], []
    def tube(pts, r, sides, color):
        pts = np.array(pts)
        ang = np.arange(sides) * 2 * np.pi / sides
        rings = pts[:, None, :] + r * np.stack([np.cos(ang), np.sin(ang), 0 * ang], 1)[None]
        for a, b in zip(rings[:-1], rings[1:]):
            for i in range(sides):
                j = (i + 1) % sides
                tri.extend([[a[i], a[j], b[i]], [b[i], a[j], b[j]]]); col.extend([color, color])
    for p in data['grazers']:
        if len(p) > 1: tube(p, .35, 6, mint)
    for p in data['leviathans']: tube(p, 1.1, 8, hot)
    T = np.array(tri); C = np.array(col)
    T[:, :, 2] -= 72
    Nn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); Nn /= np.linalg.norm(Nn, axis=1)[:, None] + 1e-12
    fig = plt.figure(figsize=(16, 9), facecolor=ink, dpi=110)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=ink); ax.axis('off'); ax.set_aspect('equal')
    phi, e = np.radians(-30), np.radians(12)
    rot = np.array([[np.cos(phi), -np.sin(phi), 0], [np.sin(phi), np.cos(phi), 0], [0, 0, 1]])
    tilt = np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]])
    M = tilt @ rot
    P = T @ M.T; n = Nn @ M.T
    order = P[:, :, 1].mean(1).argsort()[::-1]
    light = np.abs(n @ (np.array([-.5, -.6, .62]) / 1.0))
    rgb = (C * (.15 + .85 * light[:, None].clip(0, 1)) + .2 * ((1 - np.abs(n[:, 1])) ** 3)[:, None]).clip(0, 1)
    ax.add_collection(PolyCollection(P[order][:, :, [0, 2]], facecolors=rgb[order], edgecolors=rgb[order], linewidths=.25))
    ax.set_xlim(-232, 106); ax.set_ylim(-88, 102)
    fig.text(.045, .92, 'GENESIS   /   03                                                                  WORLD 1042   +   SPACE-TIME', color=cream, fontsize=14, fontfamily='DejaVu Sans Mono')
    fig.text(.045, .83, 'Schools leave\nbraids.', color='white', fontsize=44, fontweight='bold', fontfamily='Inter', va='top', linespacing=1.1)
    fig.text(.047, .63, 'Ticks 9,400 to 10,000 rise from the floor.\nMint tubes are grazers. Orange tubes are\nthe five leviathans hunting them.', color='#c9c4b8', fontsize=14, fontfamily='Inter', va='top', linespacing=1.45)
    fig.text(.045, .07, 'X · Y  POSITION        Z  TIME        PARALLEL TUBES  =  CELLS MOVING TOGETHER', color='#8a877f', fontsize=11, fontfamily='DejaVu Sans Mono')
    fig.savefig('plates/school-3d.png', facecolor=ink); plt.close(fig)
    bloom('plates/school-3d.png', .5)

if __name__ == '__main__' and '--school' in sys.argv:
    school()
