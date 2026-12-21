"""plates/system.svg: the creation loop as five stacked layers."""
import math, random
random.seed(7)
W, H = 1600, 1290
cx, cy, s = 520, 200, 25
def iso(x, y, z=0): return (cx + (x - y) * math.cos(math.pi / 6) * s, cy + (x + y) * 0.5 * s - z * s)
P = lambda pts: ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="Inter, -apple-system, Segoe UI, Helvetica, Arial, sans-serif">',
       '<defs><radialGradient id="g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#14181a"/><stop offset="1" stop-color="#08090a"/></radialGradient>'
       '<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>',
       f'<rect width="{W}" height="{H}" rx="28" fill="url(#g)"/>',
       '<text x="70" y="86" fill="#efe6d8" font-size="20" font-weight="600">PROJECT GENESIS</text>',
       f'<text x="{W-70}" y="86" fill="#8a877f" font-size="20" text-anchor="end">How a universe gets made</text>']
N = 10
layers = [
    ('Creator', 'GPT ADA, or any model behind the same interface.', 'Reads every universe tried so far. Writes the next laws and one testable sentence about each.', '#ff5827', 'ada/model.mjs'),
    ('Laws', '23 physical constants.', 'Food, energy costs, mutation, predators, shelter. Checked against fixed ranges; nothing the model writes is executed.', '#efe6d8', 'ada/universe.mjs'),
    ('Universes', 'Each set of laws runs on several seeds.', '64 founders, five genes, 6,000 ticks. Same organisms and update order every time.', '#9beedd', 'ada/universe.mjs'),
    ('Vital signs', 'One life index from 0 to 100.', 'Survival, a working food web, surviving lineages, genetic variety, schooling.', '#efe6d8', 'ada/vitals.mjs'),
    ('Evidence', 'Every run is archived and replayable.', 'Held-out seeds decide the final score. The creator sees the results and writes again.', '#8a877f', 'evidence/creation.json'),
]
gap = 8.2
for i, (name, lead, body, color, src) in enumerate(layers):
    z = -i * gap
    top = [iso(0, 0, z), iso(N, 0, z), iso(N, N, z), iso(0, N, z)]
    t = .5
    left = [iso(0, N, z), iso(N, N, z), iso(N, N, z - t), iso(0, N, z - t)]
    right = [iso(N, 0, z), iso(N, N, z), iso(N, N, z - t), iso(N, 0, z - t)]
    out.append(f'<polygon points="{P(top)}" fill="{color}" opacity=".10" filter="url(#b)"/>')
    out.append(f'<polygon points="{P(left)}" fill="#0d0f10" stroke="{color}" stroke-opacity=".35"/>')
    out.append(f'<polygon points="{P(right)}" fill="#0a0c0d" stroke="{color}" stroke-opacity=".35"/>')
    out.append(f'<polygon points="{P(top)}" fill="#111416" stroke="{color}" stroke-opacity=".8" stroke-width="1.5"/>')
    if i == 0:
        x, y = iso(N / 2, N / 2, z)
        out.append(f'<circle cx="{x}" cy="{y}" r="60" fill="#ff5827" opacity=".35" filter="url(#b)"/>')
        for k in range(3):
            out.append(f'<ellipse cx="{x}" cy="{y}" rx="78" ry="22" fill="none" stroke="#ff5827" stroke-width="1.6" opacity=".8" transform="rotate({k*60} {x} {y})"/>')
        out.append(f'<circle cx="{x}" cy="{y}" r="9" fill="#ffd2bd"/>')
    if i == 1:
        for k in range(23):
            a, b = 1 + (k % 6) * 1.45, 1.2 + (k // 6) * 2.1
            v = random.uniform(.2, 1)
            out.append(f'<polygon points="{P([iso(a, b, z), iso(a + 1.1, b, z), iso(a + 1.1, b + .28, z), iso(a, b + .28, z)])}" fill="#2a2a2e"/>')
            out.append(f'<polygon points="{P([iso(a, b, z), iso(a + 1.1 * v, b, z), iso(a + 1.1 * v, b + .28, z), iso(a, b + .28, z)])}" fill="#efe6d8"/>')
    if i == 2:
        for a in range(4):
            for b in range(4):
                x0, y0 = .8 + a * 2.2, .8 + b * 2.2
                out.append(f'<polygon points="{P([iso(x0, y0, z), iso(x0 + 1.8, y0, z), iso(x0 + 1.8, y0 + 1.8, z), iso(x0, y0 + 1.8, z)])}" fill="#0c1716" stroke="#9beedd" stroke-opacity=".35"/>')
                for _ in range(random.randint(3, 9)):
                    x, y = iso(x0 + random.uniform(.2, 1.6), y0 + random.uniform(.2, 1.6), z)
                    out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.2" fill="{"#ff5827" if random.random() < .2 else "#9beedd"}"/>')
    if i == 3:
        for k, v in enumerate([1, 1, .95, .97, .57]):
            a = 1.4 + k * 1.6
            h = 3.2 * v
            base = [iso(a, 7.4, z), iso(a + 1, 7.4, z), iso(a + 1, 8.4, z), iso(a, 8.4, z)]
            topf = [iso(a, 7.4, z + h), iso(a + 1, 7.4, z + h), iso(a + 1, 8.4, z + h), iso(a, 8.4, z + h)]
            out.append(f'<polygon points="{P([base[3], base[2], topf[2], topf[3]])}" fill="#cfc7b8"/>')
            out.append(f'<polygon points="{P([base[1], base[2], topf[2], topf[1]])}" fill="#8f897e"/>')
            out.append(f'<polygon points="{P(topf)}" fill="#efe6d8"/>')
    if i == 4:
        for k in range(7):
            b = 1.2 + k * 1.15
            out.append(f'<polygon points="{P([iso(1.2, b, z), iso(8.8 - (k * 37 % 5) * .6, b, z), iso(8.8 - (k * 37 % 5) * .6, b + .22, z), iso(1.2, b + .22, z)])}" fill="#8a877f" opacity=".7"/>')
    # connector to the next layer
    if i < 4:
        x, y = iso(N, N, z - t)
        x2, y2 = iso(N, N, z - gap)
        out.append(f'<line x1="{x}" y1="{y+6}" x2="{x2}" y2="{y2-8}" stroke="#8a877f" stroke-dasharray="3 6" stroke-width="1.5"/>')
    # label
    lx, ly = 980, iso(N, 0, z)[1] - 6
    ex, ey = iso(N, 0, z)
    out.append(f'<line x1="{ex+8}" y1="{ey}" x2="{lx-24}" y2="{ey}" stroke="{color}" stroke-opacity=".5"/>')
    out.append(f'<text x="{lx}" y="{ly}" fill="{color}" font-size="30" font-weight="600">{i+1}  {name}</text>')
    out.append(f'<text x="{lx}" y="{ly+34}" fill="#ffffff" font-size="19">{lead}</text>')
    words, line, yy = body.split(), '', ly + 62
    for w in words + ['']:
        if len(line) + len(w) > 56 or w == '':
            out.append(f'<text x="{lx}" y="{yy}" fill="#8a877f" font-size="16.5">{line.strip()}</text>'); yy += 23; line = ''
        line += w + ' '
    out.append(f'<text x="{lx}" y="{yy+4}" fill="#5d5b56" font-size="14">{src}</text>')
# feedback arc from Evidence back to Creator
a, b = iso(0, N, -4 * gap), iso(0, N, 0)
out.append(f'<path d="M{a[0]-10},{a[1]} C{a[0]-190},{a[1]-120} {b[0]-190},{b[1]+160} {b[0]-12},{b[1]+4}" fill="none" stroke="#ff5827" stroke-width="2.5"/>')
out.append(f'<polygon points="{b[0]-12},{b[1]+4} {b[0]-30},{b[1]+6} {b[0]-22},{b[1]+22}" fill="#ff5827"/>')
out.append(f'<text x="{a[0]-150}" y="{(a[1]+b[1])/2+6}" fill="#ff5827" font-size="17" text-anchor="middle" transform="rotate(-90 {a[0]-150} {(a[1]+b[1])/2})">results go back to the creator</text>')
out.append('</svg>')
open('plates/system.svg', 'w').write('\n'.join(out))
