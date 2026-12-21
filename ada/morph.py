"""plates/lineage.webp: one recorded lineage of world 735 as a turning, changing body.
Founder 56 -> 106 -> 153 -> 176 (the first hunter). Bodies between the four
recorded genomes are interpolated; the four genomes themselves are archived.
Needs /tmp/portrait (see ada/portrait.c)."""
import json, subprocess, io, math, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
B = {b['id']: b for b in map(json.loads, open('evidence/births.ndjson'))}
line = [56, 106, 153, 176]
K = ['speed', 'sense', 'size', 'diet']
F = '/usr/share/fonts/opentype/inter/'
font = lambda n, s: ImageFont.truetype(F + n + '.otf', s)
N, HOLD, MOVE = 0, 6, 14
seq = []
for i, cid in enumerate(line):
    seq += [(i, 0.0)] * HOLD
    if i < len(line) - 1: seq += [(i, (k + 1) / MOVE) for k in range(MOVE)]
seq += [(len(line) - 1, 0.0)] * 10
ease = lambda t: t * t * (3 - 2 * t)
frames = []
S = 520
for f, (i, t) in enumerate(seq):
    a = B[line[i]]['dna']; b = B[line[min(i + 1, len(line) - 1)]]['dna']; e = ease(t)
    g = {k: a[k] + (b[k] - a[k]) * e for k in K}
    yaw = 0.62 + 2 * math.pi * f / len(seq)
    ppm = subprocess.run(['/tmp/portrait', str(S), str(S), str(g['speed']), str(g['sense']), str(g['size']), str(g['diet']), '0', '0.72', str(yaw)], capture_output=True).stdout
    im = Image.new('RGB', (S, S + 150), (8, 9, 10)); im.paste(Image.open(io.BytesIO(ppm)), (0, 0))
    d = ImageDraw.Draw(im)
    cur = line[i] if t < .5 else line[i + 1]
    hunter = g['diet'] > .72
    d.text((36, 30), 'World 735', font=font('Inter-Medium', 20), fill=(138, 135, 127))
    d.text((S - 36, 30), f'Generation {line.index(cur)}', font=font('Inter-Medium', 20), fill=(138, 135, 127), anchor='ra')
    d.text((36, S - 6), f'Cell {cur}', font=font('InterDisplay-SemiBold', 40), fill='white')
    d.text((S - 36, S + 8), 'hunter' if hunter else 'grazer', font=font('Inter-SemiBold', 24), fill=(255, 88, 39) if hunter else (155, 238, 221), anchor='ra')
    for k, key in enumerate(K):
        x = 36 + k * 116
        d.text((x, S + 66), key.capitalize(), font=font('Inter-Regular', 17), fill=(138, 135, 127))
        d.rectangle([x, S + 96, x + 96, S + 100], fill=(42, 42, 46))
        d.rectangle([x, S + 96, x + 96 * g[key], S + 100], fill=(255, 88, 39) if key == 'diet' and hunter else (239, 230, 216))
    frames.append(im); print(f, file=sys.stderr)
frames[0].save('plates/lineage.webp', save_all=True, append_images=frames[1:], duration=90, loop=0, quality=72, method=4)
frames[len(frames) - 5].save('/tmp/spec/lineage.jpg', quality=88)
