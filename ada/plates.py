"""plates/creation.png from evidence/creation.json."""
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

C = json.load(open('evidence/creation.json'))
ink, hot, cream, grey, line, mint = '#08090a', '#ff5827', '#efe6d8', '#8a877f', '#26262a', '#9beedd'
fig = plt.figure(figsize=(16, 9), dpi=110, facecolor=ink)
T = lambda x, y, s, size, color=cream, weight='normal', family='Inter', **k: fig.text(x, y, s, fontsize=size, color=color, fontweight=weight, fontfamily=family, **k)
T(.045, .92, 'PROJECT GENESIS', 14, weight='semibold'); T(.955, .92, 'The creation loop  ·  reference run', 14, grey, ha='right')
T(.045, .80, 'Rewrite the laws. Measure the life.', 40, 'white', 'semibold', 'Inter Display')

ax = fig.add_axes([.07, .15, .5, .55], facecolor=ink)
H = C['history']
r = np.array([h['round'] for h in H]); s = np.array([h['score']['index'] for h in H])
rng = np.random.default_rng(1)
ax.scatter(r[1:] + rng.uniform(-.25, .25, len(r) - 1), s[1:], s=34, color=cream, alpha=.35, linewidths=0)
best = [s[r <= k].max() for k in range(0, C['rounds'] + 1)]
ax.step(range(0, C['rounds'] + 1), best, where='post', color=hot, lw=3)
ax.scatter([0], [s[0]], s=110, color=mint, zorder=5)
ax.annotate('Hand-written laws', (0, s[0]), (1.2, s[0] - 9), color=mint, fontsize=12, fontfamily='Inter')
ax.annotate(f'Best universe  {max(s):.0f}', (C['rounds'], max(s)), (C['rounds'] - 6.3, max(s) + 3.5), color=hot, fontsize=12, fontfamily='Inter')
ax.set(xlim=(-.8, C['rounds'] + .8), ylim=(0, 104)); ax.set_xticks([0, 5, 10, 15, 20]); ax.set_yticks([0, 25, 50, 75, 100])
ax.tick_params(colors=grey, labelsize=11, length=0)
for t in ax.get_xticklabels() + ax.get_yticklabels(): t.set_fontfamily('Inter')
for sp in ax.spines.values(): sp.set_visible(False)
ax.grid(axis='y', color=line, lw=1)
ax.set_xlabel('Round  ·  six new universes each', color=grey, fontsize=12, fontfamily='Inter', loc='left')
T(.07, .72, 'Life index of every universe tried, on four training seeds', 12, grey)

hand, made = C['heldOut']['hand'], C['heldOut']['created']
T(.66, .66, f"{hand['index']:.0f}", 60, cream, 'semibold', 'Inter Display')
T(.745, .675, '→', 40, grey)
T(.80, .66, f"{made['index']:.0f}", 60, hot, 'semibold', 'Inter Display')
T(.66, .61, 'life index on 16 universes the search never saw', 14, 'white')
rows = [('Survival', 'survival'), ('Hunters and grazers together', 'web'), ('Founder lineages', 'lineages'), ('Genetic variety', 'variety'), ('Schooling', 'schooling')]
for k, (name, key) in enumerate(rows):
    y = .50 - k * .075
    T(.66, y + .022, name, 12.5, grey)
    for j, (v, col) in enumerate([(hand[key], cream), (made[key], hot)]):
        yy = y - j * .014
        fig.add_artist(plt.Rectangle((.66, yy), .295, .006, color=line))
        fig.add_artist(plt.Rectangle((.66, yy), .295 * v, .006, color=col))
T(.66, .115, 'Cream: laws written by hand.  Orange: laws found by the loop.', 11.5, grey)
T(.045, .05, 'Reference creator: an evolution strategy with no language model.  120 universes, 6,000 ticks each.', 11.5, grey)
fig.savefig('plates/creation.png', facecolor=ink)
