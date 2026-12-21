"""Compose plates/specimens.png from evidence/specimens.json.
Build the tracer first:
  gcc -O3 -march=native -ffast-math -fopenmp ada/portrait.c -lm -o /tmp/portrait"""
import json, subprocess, io
from PIL import Image, ImageChops, ImageDraw, ImageFont

S = json.load(open('evidence/specimens.json'))
F = '/usr/share/fonts/opentype/inter/'
font = lambda name, size: ImageFont.truetype(F + name + '.otf', size)
W, H, TW, TH = 2400, 1730, 760, 520
im = Image.new('RGB', (W, H), (8, 9, 10))
d = ImageDraw.Draw(im)
d.text((90, 80), 'PROJECT GENESIS', font=font('Inter-SemiBold', 26), fill=(239, 230, 216))
d.text((W - 90, 80), 'Six genomes, six bodies', font=font('Inter-Regular', 26), fill=(138, 135, 127), anchor='ra')
d.text((90, 150), 'Every body is computed from its DNA.', font=font('InterDisplay-SemiBold', 76), fill='white')
for i, s in enumerate(S):
    g = s['dna']
    ppm = subprocess.run(['/tmp/portrait', str(TW), str(TH)] + [str(g[k]) for k in ['speed', 'sense', 'size', 'diet', 'flock']] + [str(s['threshold'])], capture_output=True).stdout
    tile = Image.open(io.BytesIO(ppm))
    x, y = 60 + (i % 3) * TW, 290 + (i // 3) * 660
    im.paste(ImageChops.add(im.crop((x, y, x + TW, y + TH)), tile), (x, y))
    hunter = g['diet'] > s['threshold']
    accent = (255, 88, 39) if hunter else (155, 238, 221)
    d.text((x + 40, y + TH + 4), s['name'], font=font('InterDisplay-SemiBold', 38), fill='white')
    d.text((x + 40, y + TH + 56), s['note'], font=font('Inter-Regular', 21), fill=(138, 135, 127))
    for k, key in enumerate(['speed', 'sense', 'size', 'diet', 'flock']):
        bx = x + 40 + k * 136
        d.text((bx, y + TH + 98), key.upper(), font=font('Inter-Medium', 15), fill=(138, 135, 127))
        d.rectangle([bx, y + TH + 124, bx + 110, y + TH + 127], fill=(42, 42, 39))
        d.rectangle([bx, y + TH + 124, bx + 110 * g[key], y + TH + 127], fill=accent if key == 'diet' else (239, 230, 216))
d.text((90, H - 70), 'Length follows speed. Girth follows size. Ribs count the flock gene. Twist follows sense. Spines and a red nucleus mark a hunter.',
       font=font('Inter-Regular', 22), fill=(138, 135, 127))
im.save('plates/specimens.png')

# plates/mutation.png: the grazer parent and its hunter offspring, side by side.
W, H, TW, TH = 2400, 1180, 1100, 720
im = Image.new('RGB', (W, H), (8, 9, 10))
d = ImageDraw.Draw(im)
d.text((90, 80), 'PROJECT GENESIS', font=font('Inter-SemiBold', 26), fill=(239, 230, 216))
d.text((W - 90, 80), 'World 735  ·  tick 2,379', font=font('Inter-Regular', 26), fill=(138, 135, 127), anchor='ra')
d.text((90, 150), 'One mutation apart.', font=font('InterDisplay-SemiBold', 76), fill='white')
for i, (s, role) in enumerate(zip(S[:2], ['Parent  ·  cell 153', 'Offspring  ·  cell 176'])):
    g = s['dna']
    ppm = subprocess.run(['/tmp/portrait', str(TW), str(TH)] + [str(g[k]) for k in ['speed', 'sense', 'size', 'diet', 'flock']] + [str(s['threshold'])], capture_output=True).stdout
    x, y = 70 + i * (TW + 60), 270
    im.paste(ImageChops.add(im.crop((x, y, x + TW, y + TH)), Image.open(io.BytesIO(ppm))), (x, y))
    col = (255, 88, 39) if i else (155, 238, 221)
    d.text((x + 30, y + TH + 10), role, font=font('InterDisplay-SemiBold', 40), fill='white')
    d.text((x + 30, y + TH + 66), f"Diet {g['diet']:.2f}  ·  {'hunter' if i else 'grazer'}", font=font('Inter-Medium', 26), fill=col)
d.text((W - 90, H - 62), 'Hunting begins above diet 0.72', font=font('Inter-Regular', 22), fill=(138, 135, 127), anchor='ra')
im.save('plates/mutation.png')
