"""media/hero-type.png: the transparent title layer for the animated cover."""
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/opentype/inter/'; font = lambda n, s: ImageFont.truetype(F + n + '.otf', s)
W, H = 1470, 630
t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
g = Image.linear_gradient('L').rotate(90).resize((620, H)).point(lambda v: int(255 * min(1, max(0, (v / 255 - .1) / .55))))
t.paste(Image.new('RGBA', (620, H), (0, 0, 0, 255)), (0, 0), Image.eval(g, lambda v: 255 - v))
d.text((70, 138), 'ATTRACTOR AI', font=font('Inter-Medium', 17), fill=(255, 88, 39, 255))
d.text((66, 168), 'PROJECT', font=font('InterDisplay-Light', 96), fill=(255, 255, 255, 255))
d.text((64, 258), 'GENESIS', font=font('InterDisplay-Bold', 96), fill=(255, 255, 255, 255))
d.text((70, 384), 'An empty universe. A model. Life.', font=font('Inter-Regular', 29), fill=(239, 230, 216, 255))
t.save('media/hero-type.png')
