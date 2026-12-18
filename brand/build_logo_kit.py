"""Builds the logo kit in design/assets/logo from the owner's gold crown-H logo (mobile/assets/brand/logo.png).
Run from repo root: python brand/build_logo_kit.py"""
import base64, shutil
from PIL import Image
import numpy as np
from playwright.sync_api import sync_playwright
OUT = 'design/assets/logo'; SRC = 'mobile/assets/brand/logo.png'
logo = Image.open(SRC).convert('RGBA')
def fit(im, size):
    k = size / max(im.size); return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
fit(logo, 1024).save(f'{OUT}/konso-gpt-logo-transparent-1024.png'); fit(logo, 512).save(f'{OUT}/konso-gpt-logo-transparent-512.png')
b64 = base64.b64encode(open(f'{OUT}/konso-gpt-logo-transparent-512.png', 'rb').read()).decode(); w, h = fit(logo, 512).size
open(f'{OUT}/konso-gpt-logo.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Konso-GPT logo"><image width="{w}" height="{h}" xlink:href="data:image/png;base64,{b64}"/></svg>')
shutil.copy('brand/logo.svg', f'{OUT}/konso-gpt-emblem-vector.svg')
def disc(size, c_in=(22, 38, 82), c_out=(7, 13, 31)):
    y, x = np.ogrid[:size, :size]; r = np.clip(np.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2), 0, 1)[..., None]
    return Image.fromarray((np.array(c_in) * (1 - r) + np.array(c_out) * r).astype('uint8'), 'RGB').convert('RGBA')
def place(base, im, frac):
    e = fit(im, int(base.width * frac)); base.alpha_composite(e, ((base.width - e.width) // 2, (base.height - e.height) // 2)); return base
place(disc(1024), logo, 0.78).convert('RGB').save(f'{OUT}/android-launcher-icon-1024.png')
place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), logo, 0.56).save(f'{OUT}/android-adaptive-foreground-1024.png')
place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), logo, 0.9).save(f'{OUT}/splash-logo-1024.png')
fav = place(disc(256), logo, 0.85).convert('RGB'); fav.resize((64, 64), Image.LANCZOS).save(f'{OUT}/favicon-64.png'); fav.save(f'{OUT}/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
uri = 'data:image/png;base64,' + b64
def lockup(path, sub, bg=None, w=900, h=300):
    html = f'<body style="margin:0;background:{bg or "transparent"};width:{w}px;height:{h}px;display:flex;align-items:center;gap:26px;padding:0 40px;font-family:\'DM Sans\',sans-serif"><img src="{uri}" style="height:{h-60}px"><div><div style="font-size:84px;font-weight:700;color:#F5F1E8;letter-spacing:-1px;line-height:1">Konso<span style="color:#F6C453">-GPT</span></div><div style="font-size:30px;color:#F6C453;margin-top:8px">{sub}</div></div></body>'
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_content(html); pg.wait_for_timeout(100); pg.screenshot(path=path, omit_background=bg is None); b.close()
lockup(f'{OUT}/konso-gpt-wordmark-horizontal.png', 'Learn • Speak • Preserve')
lockup(f'{OUT}/admin-logo.png', 'Admin Panel', bg='#070D1F', w=760, h=240)
shutil.copy(f'{OUT}/admin-logo.png', 'backend/app/static/admin-logo.png'); shutil.copy(f'{OUT}/favicon-64.png', 'backend/app/static/favicon.png')
print('logo kit written')
