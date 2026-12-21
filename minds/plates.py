"""Plates for Project Genesis 05. Run from the repository root.
Writes plates/cover.png (needs media/cover-art.png), plates/minds.png, plates/brain.svg."""
import json, math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from PIL import Image, ImageDraw, ImageFont

ink, hot, cream, grey, line, mint = '#08090a', '#ff5827', '#efe6d8', '#8a877f', '#26262a', '#9beedd'
F = '/usr/share/fonts/opentype/inter/'
font = lambda n, s: ImageFont.truetype(F + n + '.otf', s)

# ---- cover: generated artwork, set type ----
art = Image.open('media/cover-art.png').convert('RGB').resize((2400, 1029), Image.LANCZOS)
d = ImageDraw.Draw(art)
d.text((110, 214), 'ATTRACTOR AI', font=font('Inter-Medium', 26), fill=(255, 88, 39))
d.text((104, 262), 'PROJECT', font=font('InterDisplay-Light', 150), fill='white')
d.text((102, 402), 'GENESIS', font=font('InterDisplay-Bold', 150), fill='white')
d.text((110, 590), 'An empty universe. A model. Life.', font=font('Inter-Regular', 50), fill=(239, 230, 216))
art.save('plates/cover.png')

M = json.load(open('evidence/minds.json')); S = M['summary']; runs = M['runs']
T = lambda fig, x, y, s, size, color=cream, weight='normal', family='Inter', **k: fig.text(x, y, s, fontsize=size, color=color, fontweight=weight, fontfamily=family, **k)

# ---- minds.png ----
fig = plt.figure(figsize=(16, 9), dpi=110, facecolor=ink)
T(fig, .045, .92, 'PROJECT GENESIS', 14, weight='semibold'); T(fig, .955, .92, 'Minds  ·  32 held-out worlds', 14, grey, ha='right')
T(fig, .045, .80, 'Fear evolves only where there is something to fear.', 36, 'white', 'semibold', 'Inter Display')
ax = fig.add_axes([.065, .15, .40, .52], facecolor=ink)
for arm, col in [('control', cream), ('leviathans', hot)]:
    C = np.array([[c['leviathan'] if c['leviathan'] is not None else np.nan for c in r[arm]['course']] for r in runs])
    t = [c['tick'] for c in runs[0][arm]['course']]
    for row in C: ax.plot(t, row, color=col, alpha=.12, lw=.9)
    m = np.nanmean(C, 0); ax.plot(t, m, color=col, lw=3.2)
    ax.text(30600, m[-1], f'{m[-1]:+.2f}', color=col, fontsize=14, fontfamily='Inter', va='center')
ax.axhline(0, color=grey, lw=.8)
ax.set(xlim=(0, 30000), ylim=(-.9, .35)); ax.set_xticks([0, 10000, 20000, 30000]); ax.set_xticklabels(['0', '10,000', '20,000', '30,000']); ax.set_yticks([-.75, -.5, -.25, 0, .25])
ax.tick_params(colors=grey, labelsize=11, length=0)
for s_ in ax.spines.values(): s_.set_visible(False)
ax.grid(axis='y', color=line, lw=1)
for l in ax.get_xticklabels() + ax.get_yticklabels(): l.set_fontfamily('Inter')
T(fig, .065, .69, 'Turn toward a leviathan (+) or away from it (−), averaged over each population', 12, grey)
T(fig, .065, .075, 'Tick', 12, grey)
# polar tuning curve
pax = fig.add_axes([.535, .2, .2, .42], projection='polar', facecolor=ink)
ang = -np.pi + (np.arange(36) + .5) * 2 * np.pi / 36
def avoid(key, arm):
    rows = [r[arm]['curve'] for r in runs if r[arm]['curve']]
    c = np.mean(rows, 0); return np.clip(-c * np.sign(np.sin(ang)), 0, None)
for key, arm, col in [('f', 'founders', grey), ('c', 'control', cream), ('l', 'leviathans', hot)]:
    v = avoid(key, arm); pax.plot(np.r_[ang, ang[0]], np.r_[v, v[0]], color=col, lw=2.6 if arm == 'leviathans' else 1.6)
    if arm == 'leviathans': pax.fill(ang, v, color=hot, alpha=.18)
pax.set_theta_zero_location('N'); pax.set_theta_direction(-1); pax.set_ylim(0, .75); pax.set_yticks([]); pax.set_xticks([0, np.pi / 2, np.pi, 3 * np.pi / 2]); pax.set_xticklabels(['ahead', 'right', 'behind', 'left'], color=grey, fontsize=11, fontfamily='Inter')
pax.spines['polar'].set_color(line); pax.grid(color=line)
T(fig, .535, .69, 'How hard they turn away,\nby where the leviathan is', 12, grey, va='top', linespacing=1.4)
# arena
A = S['arena']
T(fig, .79, .69, 'Caught in the arena, of 64', 12, grey)
for k, (name, v, col) in enumerate([('Random brains', A['founders'], grey), ('Evolved without leviathans', A['control'], cream), ('Evolved among leviathans', A['leviathans'], hot)]):
    y = .58 - k * .13
    T(fig, .79, y, f'{v:.0f}', 44, col, 'semibold', 'Inter Display')
    T(fig, .79, y - .03, name, 12.5, grey)
    fig.add_artist(plt.Rectangle((.79, y - .048), .165, .005, color=line)); fig.add_artist(plt.Rectangle((.79, y - .048), .165 * v / 64, .005, color=col))
T(fig, .045, .03, f"Cream: no leviathans.  Orange: four leviathans.  Grey: founders.  {S['turn']['moreAvoidant']} of {S['resolved']} worlds turned away more with leviathans; {A['safer']} of {S['resolved']} were caught less.", 11.5, grey)
fig.savefig('plates/minds.png', facecolor=ink); plt.close(fig)

G = json.load(open('evidence/minds-show.json'))
# ---- brain.svg: one evolved brain, with signals travelling along its strongest connections ----
w = G['brain']; IN, HID, OUT = 11, 6, 2
names = ['bias', 'food · side', 'food · ahead', 'food · near', 'leviathan · side', 'leviathan · ahead', 'leviathan · near', 'neighbour · side', 'neighbour · ahead', 'neighbour · near', 'energy']
Wd, Hd = 1600, 900
xi, xh, xo = 420, 800, 1180
yi = [170 + i * 62 for i in range(IN)]; yh = [250 + i * 92 for i in range(HID)]; yo = [390, 570]
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd}" font-family="Inter, -apple-system, Segoe UI, Helvetica, Arial, sans-serif">',
     f'<rect width="{Wd}" height="{Hd}" rx="28" fill="#08090a"/>',
     '<text x="70" y="80" fill="#efe6d8" font-size="20" font-weight="600">PROJECT GENESIS</text>',
     f'<text x="{Wd-70}" y="80" fill="#8a877f" font-size="20" text-anchor="end">One evolved brain  ·  80 weights  ·  world 130</text>']
edges = [(abs(w[h * IN + i]), xi, yi[i], xh, yh[h], w[h * IN + i]) for h in range(HID) for i in range(IN)] + \
        [(abs(w[IN * HID + h * OUT + k]), xh, yh[h], xo, yo[k], w[IN * HID + h * OUT + k]) for h in range(HID) for k in range(OUT)]
top = sorted(edges, reverse=True)[:14]
for a, x1, y1, x2, y2, v in sorted(edges):
    col = '#ff5827' if v < 0 else '#9beedd'
    o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{min(5, .4 + 1.6 * a):.2f}" opacity="{min(.9, .12 + .35 * a):.2f}"/>')
for k, (a, x1, y1, x2, y2, v) in enumerate(top):
    col = '#ffb38a' if v < 0 else '#d6fff6'
    o.append(f'<circle r="4.5" fill="{col}"><animateMotion dur="{1.6 + (k % 5) * .35:.2f}s" begin="{(k * .37) % 2:.2f}s" repeatCount="indefinite" path="M{x1},{y1} L{x2},{y2}"/></circle>')
for i in range(IN):
    lev = 4 <= i <= 6
    o.append(f'<circle cx="{xi}" cy="{yi[i]}" r="11" fill="#08090a" stroke="{"#ff5827" if lev else "#efe6d8"}" stroke-width="2"/>')
    o.append(f'<text x="{xi-28}" y="{yi[i]+6}" fill="{"#ff5827" if lev else "#8a877f"}" font-size="18" text-anchor="end">{names[i]}</text>')
for y in yh: o.append(f'<circle cx="{xh}" cy="{y}" r="15" fill="#08090a" stroke="#efe6d8" stroke-width="2"><animate attributeName="r" values="15;18;15" dur="2.4s" begin="{(y % 7) * .3:.1f}s" repeatCount="indefinite"/></circle>')
for y, nm in zip(yo, ['turn', 'swim']):
    o.append(f'<circle cx="{xo}" cy="{y}" r="17" fill="#efe6d8"/>'); o.append(f'<text x="{xo+36}" y="{y+7}" fill="#ffffff" font-size="24" font-weight="600">{nm}</text>')
o.append(f'<text x="70" y="{Hd-60}" fill="#8a877f" font-size="17">Mint lines excite, orange lines inhibit, thickness is strength. Every weight was set by mutation and survival. None was written.</text>')
o.append('</svg>')
open('plates/brain.svg', 'w').write('\n'.join(o))

# ---- voices.png ----
V = json.load(open('evidence/voices.json')); VS = V['summary']; vr = V['runs']
fig = plt.figure(figsize=(16, 9), dpi=110, facecolor=ink)
T(fig, .045, .92, 'PROJECT GENESIS', 14, weight='semibold'); T(fig, .955, .92, 'Voices  ·  32 held-out worlds', 14, grey, ha='right')
T(fig, .045, .80, 'We gave them a voice. Nobody used it.', 38, 'white', 'semibold', 'Inter Display')
rng = np.random.default_rng(3)
rows = [('alarm', 'Louder near a leviathan'), ('foodCall', 'Louder near food'), ('hearThrust', 'Swims harder on hearing a call'), ('hearToward', 'Turns toward the caller')]
ax = fig.add_axes([.30, .17, .34, .5], facecolor=ink)
for k, (key, name) in enumerate(rows):
    y = len(rows) - 1 - k
    for arm, col, dy in [('control', cream, -.16), ('leviathans', hot, .16)]:
        v = np.array([r[arm][key] for r in vr])
        ax.scatter(v, y + dy + rng.uniform(-.07, .07, len(v)), s=26, color=col, alpha=.55, linewidths=0)
        ax.plot([v.mean()] * 2, [y + dy - .13, y + dy + .13], color=col, lw=3)
    T(fig, .045, .225 + y * .125, name, 15, 'white')
ax.axvline(0, color=grey, lw=1)
ax.set(xlim=(-.5, .5), ylim=(-.6, len(rows) - .4)); ax.set_yticks([]); ax.set_xticks([-.4, -.2, 0, .2, .4])
ax.tick_params(colors=grey, labelsize=11, length=0)
for s_ in ax.spines.values(): s_.set_visible(False)
for l in ax.get_xticklabels(): l.set_fontfamily('Inter')
T(fig, .30, .69, 'Each dot is one world. A language would pull the orange dots away from zero.', 12, grey)
A = VS['arena']
T(fig, .72, .69, 'Caught in the arena, of 64', 12, grey)
for k, (name, v) in enumerate([('Hearing intact', A['intact']), ('Everyone deaf', A['deaf']), ('Everyone hears noise', A['noise'])]):
    y = .58 - k * .13
    T(fig, .72, y, f'{v:.0f}', 44, cream, 'semibold', 'Inter Display'); T(fig, .72, y - .03, name, 12.5, grey)
    fig.add_artist(plt.Rectangle((.72, y - .048), .235, .005, color=line)); fig.add_artist(plt.Rectangle((.72, y - .048), .235 * v / 64, .005, color=cream))
T(fig, .045, .05, 'Cream: evolved without leviathans.  Orange: evolved among them.  Bars are world means.  None is distinguishable from zero across 32 worlds.', 11.5, grey)
fig.savefig('plates/voices.png', facecolor=ink); plt.close(fig)
