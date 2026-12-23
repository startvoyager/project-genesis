"""Figures for the five spatial experiments, drawn only from evidence/simulation3d."""
import json, matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, numpy as np
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/inter/Inter-*.otf'): fm.fontManager.addfont(f)
BG, INK, DIM, HOT, MINT, SAND = '#08090a', '#efe6d8', '#8a877f', '#ff5827', '#9beedd', '#d9a45b'
plt.rcParams.update({'font.family': 'Inter', 'font.size': 15, 'text.color': INK, 'axes.edgecolor': '#2a2a27', 'axes.labelcolor': DIM, 'xtick.color': DIM, 'ytick.color': INK, 'figure.facecolor': BG, 'axes.facecolor': BG, 'savefig.facecolor': BG, 'axes.spines.top': False, 'axes.spines.right': False, 'xtick.major.size': 0, 'ytick.major.size': 0})
load = lambda k: json.load(open(f'evidence/simulation3d/{k}.json'))
def save(fig, name): fig.savefig(f'plates/{name}.png', dpi=100); plt.close(fig)
ticks = lambda ax, hi: ax.set_xticks(range(0, hi + 1, 2000), [f'{v:,}' for v in range(0, hi + 1, 2000)])
rng = np.random.default_rng(0)

A = load('A'); fig, axs = plt.subplots(1, 2, figsize=(16, 6.2), sharey=True, gridspec_kw=dict(wspace=.06, left=.07, right=.97, top=.86, bottom=.13))
for ax, on, name in ((axs[0], True, 'Mutation on'), (axs[1], False, 'Mutation off')):
    for y, r in enumerate([r for r in A['runs'] if bool(r['mutationRate']) == on]):
        t = [c[0] for c in r['course']]; h = np.array([c[2] for c in r['course']]); ax.plot([200, 8000], [y, y], color='#2a2a27', lw=1.5)
        ax.scatter([a for a, b in zip(t, h) if b], [y] * int((h > 0).sum()), s=[14 + 26 * b for b in h if b], color=HOT, lw=0, zorder=3)
        if r['firstKill']: ax.plot([r['firstKill']] * 2, [y - .42, y + .42], color=INK, lw=2, zorder=4)
    ax.set_title(name, loc='left', fontsize=20, pad=14, color=INK); ticks(ax, 8000); ax.set_xlabel('Tick'); ax.spines['left'].set_visible(False)
axs[0].set_yticks(range(16), [f'World {100+i}' for i in range(16)], fontsize=12); axs[0].invert_yaxis()
fig.text(.97, .93, 'Dot: hunters alive, by count.  Bar: first kill.', ha='right', color=DIM, fontsize=14); save(fig, 'w3-hunting')

B = load('B'); ok = [r for r in B['runs'] if r['hunted'] and r['safe']]; fig, axs = plt.subplots(1, 2, figsize=(16, 6.2), gridspec_kw=dict(width_ratios=[1.35, 1], wspace=.32, left=.125, right=.97, top=.86, bottom=.13))
ax = axs[0]; names = dict(wFood='Toward food', wFlee='Away from danger', wAlign='Match neighbours', wCohere='Stay close', wSpace='Keep distance')
for y, w in enumerate(names):
    for arm, c, dy in (('hunted', HOT, -.16), ('safe', MINT, .16)):
        v = [r[arm]['weights'][w] for r in ok]; ax.scatter(v, y + dy + rng.uniform(-.05, .05, len(v)), s=34, color=c, alpha=.55, lw=0); ax.plot([np.mean(v)] * 2, [y + dy - .14, y + dy + .14], color=c, lw=4)
ax.axvline(0, color=DIM, lw=1); ax.set_yticks(range(5), names.values()); ax.invert_yaxis(); ax.set_xlim(-1, 1); ax.set_xlabel('Evolved steering weight'); ax.spines['left'].set_visible(False)
ax.text(-1, -.62, 'Evolved with predators', color=HOT, fontsize=15); ax.text(-.28, -.62, 'Evolved without', color=MINT, fontsize=15)
ax = axs[1]; T = B['summary']['trial']; rows = [('founders', 'Founders', DIM), ('safe', 'Evolved without', MINT), ('hunted', 'Evolved with predators', HOT), ('hand', 'Written by hand', INK)]
for y, (k, n, c) in enumerate(rows):
    v = T[k]['caughtOf100']; ax.barh(y, v, color=c, height=.5); ax.text(v + 1, y, f'{v:.0f}', va='center', fontsize=20, color=INK)
ax.set_yticks(range(4), [r[1] for r in rows]); ax.invert_yaxis(); ax.set_xticks([]); ax.spines[['bottom', 'left']].set_visible(False); ax.set_xlim(0, 62); ax.set_title('Caught out of 100 in the same trial', loc='left', fontsize=17, pad=12); save(fig, 'w3-together')

C = load('C'); col = dict(abyss=MINT, eden=SAND, exogenesis=HOT); fig, ax = plt.subplots(figsize=(16, 5.4)); fig.subplots_adjust(left=.07, right=.86, top=.93, bottom=.15)
genes = [g for g in C['lines'][0]['line'][0]['genome'] if not g.startswith('w')]; ends = {}
for l in C['lines']:
    v = np.array([[b['genome'][g] for g in genes] for b in l['line']]); d = np.sqrt(((v - v[0]) ** 2).sum(1)); g = [b['generation'] for b in l['line']]; ax.plot(g, d, color=col[l['world']], lw=2.4, alpha=.9); ax.scatter(g[-1], d[-1], color=col[l['world']], s=40, zorder=3)
for k, (n, c) in enumerate(col.items()): ax.text(1.02, .92 - .1 * k, n.title(), color=c, transform=ax.transAxes, fontsize=17)
ax.set_xlabel('Generation'); ax.set_ylabel('Distance from the founder’s body genes'); ax.set_xlim(0, 39); ax.set_ylim(0); ax.tick_params(axis='y', colors=DIM); save(fig, 'w3-lineage')

D = load('D'); G = D['summary']['genes']; order = sorted(G, key=lambda g: -(max(G[g][w] for w in col) - min(G[g][w] for w in col))); fig, ax = plt.subplots(figsize=(16, 7.6)); fig.subplots_adjust(left=.12, right=.97, top=.9, bottom=.1)
for y, g in enumerate(order):
    v = [G[g][w] for w in col]; ax.plot([min(v), max(v)], [y, y], color='#3a3a36', lw=3, zorder=1); low = min(t['p'] for t in G[g]['tests'].values()) < .05
    for w, c in col.items(): ax.scatter(G[g][w], y, s=120, color=c, zorder=3, lw=0)
    ax.text(-.012, y, g, ha='right', va='center', transform=ax.get_yaxis_transform(), color=INK if low else DIM, fontweight=600 if low else 400)
ax.set_yticks([]); ax.invert_yaxis(); ax.set_xlim(0, 1); ax.set_xlabel('Mean gene value after 8,000 ticks, 12 seeds'); ax.spines['left'].set_visible(False)
for k, (n, c) in enumerate(col.items()): ax.text(.0 + .1 * k, 1.03, n.title(), color=c, transform=ax.transAxes, fontsize=17)
save(fig, 'w3-worlds')

E = load('E'); fig, ax = plt.subplots(figsize=(16, 6)); fig.subplots_adjust(left=.07, right=.8, top=.94, bottom=.14); t = np.arange(1, 41) * 200
for k, c, n in (('chanceDistance', MINT, 'One plant removed'), ('gravityDistance', HOT, 'Gravity 1.6×')):
    M = np.array([[np.nan if v is None else v for v in r[k]] for r in E['runs'] if None not in (r['gravityDistance'][-1], r['chanceDistance'][-1])], float)
    for r in M: ax.plot(t, r, color=c, lw=1, alpha=.28)
    m = np.nanmean(M, 0); ax.plot(t, m, color=c, lw=4); ax.text(8120, m[-1], n, color=c, va='center', fontsize=18)
ticks(ax, 8000); ax.set_xlim(0, 8000); ax.set_ylim(0); ax.tick_params(axis='y', colors=DIM); ax.set_xlabel('Tick'); ax.set_ylabel('Distance between the twins’ mean bodies'); save(fig, 'w3-twins')
