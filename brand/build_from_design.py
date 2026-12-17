"""Cuts the Konso-GPT logo and Konso imagery out of the owner's design posters (design/*.png) into app assets.
Run from the repo root: python brand/build_from_design.py   (needs Pillow, numpy)"""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
A = Image.open('design/reference-A-complete-assistant.png').convert('RGB')
B = Image.open('design/reference-B-learn-speak-preserve.png').convert('RGB')
out = 'mobile/assets/brand'

def crop(im, box, scale=2):
    s = im.size[0] / 1536.0
    c = im.crop(tuple(int(v * s) for v in box)); return c.resize((c.width * scale, c.height * scale), Image.LANCZOS)

# --- logo: gold crown "H" keyed onto transparency (dark navy background removed)
lg = crop(A, (62, 12, 236, 178), 3).filter(ImageFilter.UnsharpMask(2, 80, 2))
a = np.asarray(lg).astype(float); key = a.max(axis=2)
alpha = np.clip((key - 38) * 3.2, 0, 255)
h, w = alpha.shape; y, x = np.ogrid[:h, :w]
r = np.sqrt(((x - w / 2) / (w * 0.5)) ** 2 + ((y - h / 2) / (h * 0.5)) ** 2)
alpha *= np.clip((1.0 - r) * 4.0, 0, 1)                      # soft elliptical vignette removes poster edge artefacts
rgba = np.dstack([a, alpha]).astype('uint8'); logo = Image.fromarray(rgba, 'RGBA')
bb = logo.getbbox(); logo = logo.crop(bb); logo.save(f'{out}/logo.png'); print('logo', logo.size)

# --- photos
hut = crop(B, (832, 0, 1198, 172), 2); hut.convert('RGB').save(f'{out}/hero-hut.jpg', quality=90)
sp = crop(B, (34, 512, 232, 684), 3); sp.convert('RGB').save(f'{out}/splash-huts.jpg', quality=90)
cu = crop(A, (1210, 34, 1536, 192), 2); cu.convert('RGB').save(f'{out}/culture.jpg', quality=90)

# --- launcher icon, adaptive foreground, splash icon, favicon built from the logo
def disc(size, c_in=(22, 38, 82), c_out=(7, 13, 31)):
    y, x = np.ogrid[:size, :size]; r = np.clip(np.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2), 0, 1)[..., None]
    return Image.fromarray((np.array(c_in) * (1 - r) + np.array(c_out) * r).astype('uint8'), 'RGB').convert('RGBA')
def place(base, im, frac):
    n = int(base.width * frac); k = n / max(im.size); e = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    base.alpha_composite(e, ((base.width - e.width) // 2, (base.height - e.height) // 2)); return base
place(disc(1024), logo, 0.78).convert('RGB').save(f'{out}/icon.png')
place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), logo, 0.56).save(f'{out}/adaptive-icon.png')
place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), logo, 0.9).save(f'{out}/splash-icon.png')
place(disc(96), logo, 0.85).convert('RGB').save(f'{out}/favicon.png')
print('assets written')
