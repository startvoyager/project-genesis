"""Chapter plates and the animated counter strip for the README.
Writes plates/ch-*.jpg (generated key art from media/art with type set over it)
and plates/stats.svg (pure SVG, animated with SMIL)."""
FONT = 'font-family="Inter, -apple-system, Segoe UI, Helvetica, Arial, sans-serif"'
chapters = [
    ('minds', 'Minds', 'Nobody told them to run.'),
    ('voices', 'Voices', 'We gave them a voice. Nobody used it.'),
    ('creator', 'The creator’s seat', 'A model writes the laws. The universe does the rest.'),
    ('first-light', 'First light', 'The score a model has to beat.'),
    ('bodies', 'Bodies from DNA', 'Five numbers in, one organism out.'),
    ('tree', 'The tree of life', '485 lives. One family tree.'),
    ('hunter', 'The first hunter', 'One mutation apart.'),
    ('schools', 'Strength in numbers', 'Does danger make cells stick together?'),
    ('eternal', 'The eternal pool', 'One universe that never restarts.'),
    ('speck', 'One missing speck of food', '1,024 alternate histories.'),
    ('ledger', 'The ledger', 'What is measured. What is still open.'),
]
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/opentype/inter/'
font = lambda name, size: ImageFont.truetype(F + name + '.otf', size)
for n, (slug, title, sub) in enumerate(chapters, 1):
    # Generated key art (media/art), cropped to a banner, with the chapter set in type.
    art = Image.open(f'media/art/{slug}.jpg').crop((0, 90, 2400, 940)).resize((2000, 708), Image.LANCZOS)
    # Fade the left side to black so the type always sits on a clean field.
    fade = Image.linear_gradient('L').rotate(90).resize((900, 708)).point(lambda v: int(255 * min(1, max(0, (v / 255 - .12) / .5))))
    art.paste(Image.new('RGB', (900, 708), (0, 0, 0)), (0, 0), Image.eval(fade, lambda v: 255 - v))
    d = ImageDraw.Draw(art)
    d.text((84, 150), f'{n:02d}', font=font('InterDisplay-Bold', 150), fill=(0, 0, 0), stroke_width=2, stroke_fill=(255, 88, 39))
    size = 84 if len(title) < 20 else 68
    d.text((88, 356), title, font=font('InterDisplay-SemiBold', size), fill='white')
    d.text((90, 356 + size + 22), sub, font=font('Inter-Regular', 32), fill=(201, 196, 184))
    art.save(f'plates/ch-{slug}.jpg', quality=88)

# ---- counters ----
stats = [('29', ' of 32', 'worlds where fear evolved', 'with no rule for it'), ('92', ' from 55', 'life index after the first', 'search over 23 laws'),
         ('4092', '', 'generations before the eternal', 'pool’s first extinction'), ('55', '', 'tests replay the archive', 'on every push')]
W, H, DH, DW = 1600, 300, 110, 62
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>', f'<rect width="{W}" height="{H}" rx="26" fill="#08090a"/>',
     f'<defs><clipPath id="win"><rect x="0" y="0" width="{W}" height="{DH}"/></clipPath></defs>']
for k, (num, tail, l1, l2) in enumerate(stats):
    x0 = 70 + k * 380
    if k: o.append(f'<rect x="{x0-30}" y="60" width="1" height="180" fill="#1c1c20"/>')
    o.append(f'<g transform="translate({x0},50)" clip-path="url(#win)">')
    for j, ch in enumerate(num):
        d = int(ch); col = ''.join(f'<text x="{DW/2}" y="{i*DH+92}" font-size="104" font-weight="600" fill="#ff5827" text-anchor="middle" letter-spacing="-3">{i % 10}</text>' for i in range(d + 11))
        end = -(d + 10) * DH
        o.append(f'<g transform="translate({j*DW},0)"><g transform="translate(0,{end})">{col}<animateTransform attributeName="transform" type="translate" values="0,0;0,{end};0,{end};0,0" keyTimes="0;{.18+.04*j+.03*k:.2f};.94;1" calcMode="spline" keySplines=".2 .7 .2 1;0 0 1 1;.6 0 .4 1" dur="12s" repeatCount="indefinite"/></g></g>')
    o.append('</g>')
    if tail: o.append(f'<text x="{x0+len(num)*DW+8}" y="142" font-size="30" fill="#8a877f">{tail.strip()}</text>')
    o.append(f'<text x="{x0+4}" y="208" font-size="23" fill="#efe6d8">{l1}</text><text x="{x0+4}" y="240" font-size="23" fill="#efe6d8">{l2}</text>')
o.append('</svg>')
open('plates/stats.svg', 'w').write('\n'.join(o))
