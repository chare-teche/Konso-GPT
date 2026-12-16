"""Generates the Konso-GPT brand assets (original emblem: tiered Konso thatched house, stone terraces, sound waves, spark).
Run: python brand/generate_brand.py   (needs Pillow, numpy)"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 2048; K = S / 1024.0
NAVY, NAVY2, GOLD, GOLD_L, GOLD_D, ORANGE, CLAY, INK = '#0A1020', '#1B2C5A', '#F6C453', '#FFD983', '#D79A22', '#FF8A1F', '#C8662A', '#F5F1E8'

def px(v): return int(round(v * K))
def disc_gradient(size, c_in, c_out):
    y, x = np.ogrid[:size, :size]; r = np.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2)
    r = np.clip(r, 0, 1)[..., None]
    a, b = np.array(Image.new('RGB', (1, 1), c_in).getpixel((0, 0))), np.array(Image.new('RGB', (1, 1), c_out).getpixel((0, 0)))
    return Image.fromarray((a * (1 - r) + b * r).astype('uint8'), 'RGB')

def emblem():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).ellipse([px(512 - 450), px(512 - 450), px(512 + 450), px(512 + 450)], fill=255)
    im.paste(disc_gradient(S, NAVY2, NAVY), (0, 0), mask)
    d = ImageDraw.Draw(im)
    d.ellipse([px(512 - 470), px(512 - 470), px(512 + 470), px(512 + 470)], outline=GOLD, width=px(26))
    d.ellipse([px(512 - 430), px(512 - 430), px(512 + 430), px(512 + 430)], outline=GOLD_D, width=px(4))
    # stone terraces
    for (x0, x1, y0, c) in [(232, 792, 722, ORANGE), (282, 742, 668, GOLD), (332, 692, 614, ORANGE)]:
        d.rounded_rectangle([px(x0), px(y0), px(x1), px(y0 + 40)], radius=px(20), fill=c)
    # walls and door
    d.rectangle([px(392), px(470), px(632), px(614)], fill=CLAY)
    d.rounded_rectangle([px(480), px(520), px(544), px(614)], radius=px(30), fill=NAVY)
    d.rectangle([px(480), px(580), px(544), px(614)], fill=NAVY)
    # tiered thatched roof
    for (cy, hw, top, col) in [(410, 205, 410, GOLD_D), (330, 150, 330, GOLD), (250, 92, 250, GOLD_L)]:
        d.polygon([(px(512), px(top - 70 if top != 410 else 330)), (px(512 - hw), px(cy + 86)), (px(512 + hw), px(cy + 86))], fill=col)
    for yy, hw in [(496, 205), (416, 150), (336, 92)]:
        d.line([(px(512 - hw), px(yy)), (px(512 + hw), px(yy))], fill=NAVY, width=px(5))
    d.line([(px(512), px(262)), (px(512), px(222))], fill=GOLD_L, width=px(8)); d.ellipse([px(500), px(206), px(524), px(230)], fill=GOLD_L)
    # sound waves
    for r, w in [(70, 16), (112, 14), (154, 12)]:
        d.arc([px(700 - r), px(450 - r), px(700 + r), px(450 + r)], -42, 42, fill=GOLD, width=px(w))
    # AI spark
    cx, cy, a, b = 300, 330, 44, 12
    d.polygon([(px(cx), px(cy - a)), (px(cx + b), px(cy - b)), (px(cx + a), px(cy)), (px(cx + b), px(cy + b)), (px(cx), px(cy + a)), (px(cx - b), px(cy + b)), (px(cx - a), px(cy)), (px(cx - b), px(cy - b))], fill=GOLD_L)
    return im.resize((1024, 1024), Image.LANCZOS)

def place(base, em, scale):
    n = int(1024 * scale); e = em.resize((n, n), Image.LANCZOS); base.alpha_composite(e, ((1024 - n) // 2, (1024 - n) // 2)); return base

em = emblem(); out = 'mobile/assets/brand'
em.save(f'{out}/emblem.png'); em.save('brand/emblem.png')
icon = disc_gradient(1024, '#16254D', NAVY).convert('RGBA'); place(icon, em, 0.9).convert('RGB').save(f'{out}/icon.png')
place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), em, 0.62).save(f'{out}/adaptive-icon.png')
em.save(f'{out}/splash-icon.png'); em.resize((96, 96), Image.LANCZOS).save(f'{out}/favicon.png')
# wordmark + preview sheet
f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 150); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 54)
wm = Image.new('RGBA', (1500, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(wm)
d.text((20, 30), 'Konso', font=f1, fill=INK); w = d.textlength('Konso', font=f1); d.text((20 + w, 30), '-GPT', font=f1, fill=GOLD)
d.text((24, 235), 'Learn  •  Speak  •  Preserve', font=f2, fill=GOLD_L); d.text((24, 320), 'Our Language, Our Heritage, Our Pride.', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 40), fill='#A8B3CC')
wm.save('brand/wordmark.png')
sheet = Image.new('RGB', (1500, 900), NAVY); sheet.paste(em.resize((520, 520), Image.LANCZOS), (60, 60), em.resize((520, 520), Image.LANCZOS))
sheet.paste(wm.resize((820, 235), Image.LANCZOS), (640, 90), wm.resize((820, 235), Image.LANCZOS))
for i, (nm, rad) in enumerate([('icon.png', 0.22), ('adaptive-icon.png', 0.5)]):
    ic = Image.open(f'{out}/{nm}').convert('RGBA').resize((220, 220), Image.LANCZOS)
    bg = Image.new('RGBA', (220, 220), NAVY if nm.startswith('adaptive') else (0, 0, 0, 0)); bg.alpha_composite(ic)
    m = Image.new('L', (220, 220), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 219, 219], radius=int(220 * rad), fill=255)
    sheet.paste(bg.convert('RGB'), (660 + i * 260, 400), m)
ImageDraw.Draw(sheet).text((660, 640), 'Launcher icon (square and circle masks)', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 28), fill='#A8B3CC')
sheet.save('brand/brand-preview.png'); print('brand assets written')
