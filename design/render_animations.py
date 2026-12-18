"""Renders the animation previews (GIF) that document the in-app motion: splash entrance and the bottom-tab indicator.
Run from repo root: python design/render_animations.py"""
import io, base64
from PIL import Image
from playwright.sync_api import sync_playwright
import importlib.util, sys
spec = importlib.util.spec_from_file_location('rs', 'design/render_screens.py'); rs = importlib.util.module_from_spec(spec); spec.loader.exec_module(rs)
ANIM = """
.lg{animation:pop 900ms cubic-bezier(.2,1.5,.4,1) both}.tx{animation:fade 700ms 450ms ease-out both}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}@keyframes fade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.ind{animation:slide 650ms cubic-bezier(.3,1.3,.5,1) both}@keyframes slide{from{transform:translateX(0)}to{transform:translateX(288px)}}
"""
def frames(pg, html, n, dur, box=None):
    pg.set_content(html); pg.wait_for_timeout(150); out = []
    for i in range(n):
        t = dur * i / (n - 1)
        pg.evaluate('t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})', t)
        png = pg.screenshot(clip=box) if box else pg.screenshot(); out.append(Image.open(io.BytesIO(png)).convert('P', palette=Image.ADAPTIVE))
    return out
def save(fr, path, ms=45): fr[0].save(path, save_all=True, append_images=fr[1:] + [fr[-1]] * 14, duration=ms, loop=0, optimize=True); print(path)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 780}, device_scale_factor=1)
    s = rs.S['01-splash'].replace('<img src="' + rs.LOGO + '" style="width:176px', '<img class="lg" src="' + rs.LOGO + '" style="width:176px').replace('<div style="font-size:42px;font-weight:700;letter-spacing:-.5px;margin-top:6px">', '<div class="tx" style="font-size:42px;font-weight:700;letter-spacing:-.5px;margin-top:6px">')
    save(frames(pg, f'<html><head><meta charset="utf-8"><style>{rs.CSS}{ANIM}</style></head><body>{s}</body></html>', 26, 1300), 'design/animations/splash-entrance.gif')
    nav = rs.nav('home').replace('<div class="gp">', '<div class="gp">')
    html = f'<html><head><meta charset="utf-8"><style>{rs.CSS}{ANIM}.nav .ni.on:before{{display:none}}.nav .ni.on .pill{{background:none;box-shadow:none}}.ni.on{{color:#8FA0C4}}</style></head><body><div class="scr" style="height:780px">{nav}<div class="ind" style="position:absolute;left:0;bottom:0;width:72px;height:84px;z-index:7;pointer-events:none"><div style="position:absolute;top:0;left:21px;width:30px;height:3px;border-radius:0 0 3px 3px;background:#F6C453;box-shadow:0 0 10px #F6C453"></div><div style="position:absolute;top:14px;left:9px;width:54px;height:30px;border-radius:15px;background:rgba(246,196,83,.18);box-shadow:0 0 18px rgba(246,196,83,.3)"></div></div></div></body></html>'
    save(frames(pg, html, 22, 650, {'x': 0, 'y': 696, 'width': 360, 'height': 84}), 'design/animations/tab-indicator-slide.gif', 40)
    b.close()
