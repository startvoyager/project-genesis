"""Plate for Project Genesis 03. Run from the repository root after node atlas/swarm.mjs
and node atlas/swarm-stats.mjs. Writes plates/swarm.png."""
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

course = json.load(open('evidence/swarm-course.json'))['course']
S = json.load(open('evidence/swarm-summary.json'))
ink, hot, cream, grey, line = '#0b0d0c', '#ff5827', '#efe6d8', '#8a877f', '#2a2a27'
mono = 'Inter'

fig = plt.figure(figsize=(16, 9), dpi=110, facecolor=ink)
fig.text(.045, .92, 'PROJECT GENESIS', color=cream, fontsize=14, fontfamily='Inter')
fig.text(.955, .92, 'Strength in numbers  ·  80 held-out worlds', color=cream, fontsize=14, fontfamily='Inter', ha='right')
fig.add_artist(plt.Line2D([.045, .955], [.895, .895], color=line, lw=1))
fig.text(.045, .8, 'Danger keeps the school together.', color='white', fontsize=40, fontweight='bold', fontfamily='Inter')

ax = fig.add_axes([.075, .16, .53, .55], facecolor=ink)
ticks = None
for arm, color, z in [('control', cream, 2), ('leviathans', hot, 3)]:
    series = [np.array(v, dtype=float) for k, v in course.items() if k.endswith(arm)]
    ticks = series[0][:, 0]
    F = np.array([s[:, 1] for s in series])  # NaN after extinction
    for f in F: ax.plot(ticks, f, color=color, alpha=.09, lw=.8, zorder=z)
    m = np.nanmean(F, 0)
    ax.plot(ticks, m, color=color, lw=3.2, zorder=z + 2)
    ax.text(10150, m[-1], f'{m[-1]:.3f}', color=color, fontsize=14, fontfamily='Inter', va='center')
ax.set(xlim=(0, 10000), ylim=(0, .42))
ax.set_yticks([0, .1, .2, .3, .4]); ax.set_xticks([0, 2500, 5000, 7500, 10000])
ax.set_xticklabels(['0', '2,500', '5,000', '7,500', '10,000'])
ax.tick_params(colors=grey, labelsize=11, length=0)
for t in ax.get_xticklabels() + ax.get_yticklabels(): t.set_fontfamily(mono)
for sp in ax.spines.values(): sp.set_visible(False)
ax.grid(axis='y', color=line, lw=1)
ax.set_xlabel('Tick', color=grey, fontsize=11, fontfamily='Inter', loc='left')
fig.text(.075, .73, 'Mean flock gene of living grazers.  Thin lines are single worlds.', color=grey, fontsize=11, fontfamily='Inter')

h = S['held-out']
fig.text(.68, .62, f"{h['higherFlock']} / {h['resolved']}", color=hot, fontsize=64, fontweight='bold', fontfamily='Inter')
fig.text(.68, .565, 'held-out worlds kept more schooling\nwith leviathans than without', color='white', fontsize=15, fontfamily='Inter', va='top', linespacing=1.35)
rows = [
    ('Five leviathans', f"{h['flock']['leviathans']:.3f}", hot),
    ('Control', f"{h['flock']['control']:.3f}", cream),
    ('Sign test, one-sided', f"p = {h['signTest']:.3f}", grey),
    ('Worlds lost to leviathans', f"{h['extinct']['leviathans']} / {h['seeds']}", grey),
    ('First 16-seed check', f"{S['first']['higherFlock']} / {S['first']['resolved']}", grey),
]
for k, (a, b, c) in enumerate(rows):
    y = .42 - k * .06
    fig.add_artist(plt.Line2D([.68, .955], [y + .04, y + .04], color=line, lw=1))
    fig.text(.68, y, a, color=c, fontsize=13, fontfamily='Inter')
    fig.text(.955, y, b, color=c, fontsize=13, fontfamily='Inter', ha='right')
fig.text(.68, .1, 'Founders start with flock in [0, 0.3).\nEnd values exclude extinct worlds.', color=grey, fontsize=11, fontfamily='Inter', linespacing=1.5)
fig.text(.045, .05, 'Flock gene at tick 10,000.  Development seeds 900–915 excluded.', color=grey, fontsize=11, fontfamily='Inter')
fig.savefig('plates/swarm.png', facecolor=ink)
