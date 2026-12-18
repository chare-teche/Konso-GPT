"""Cuts the Konso photography out of the owner's design posters (design/references/*.png) into app and design assets.
Run from repo root: python brand/build_photos.py"""
from PIL import Image, ImageFilter
R = 'design/references/'
P1 = Image.open(R + 'reference-1-voice-culture.png').convert('RGB'); P2 = Image.open(R + 'reference-2-welcome-account.png').convert('RGB'); P3 = Image.open(R + 'reference-3-profile-bar.png').convert('RGB')
def cut(im, box, name, scale=3, inset=(0, 0, 0, 0)):
    x0, y0, x1, y1 = box; x0 += inset[0]; y0 += inset[1]; x1 -= inset[2]; y1 -= inset[3]
    c = im.crop((x0, y0, x1, y1)); c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    for d in ('mobile/assets/photos', 'design/assets/photos'): c.save(f'{d}/{name}.jpg', quality=92)
    print(name, c.size)
cut(P2, (880, 0, 1214, 205), 'huts-hero', inset=(4, 2, 4, 36))          # two stone houses, big tree, blue sky
cut(P3, (278, 770, 498, 890), 'huts-village', inset=(2, 2, 2, 22))      # stone houses, path
cut(P1, (218, 840, 410, 978), 'huts-sunny', inset=(8, 6, 8, 8))         # beehive house, tree, clouds
cut(P2, (728, 770, 958, 905), 'huts-group', inset=(4, 4, 4, 38))        # group of stone houses
cut(P2, (18, 440, 232, 640), 'splash', inset=(4, 0, 12, 82))            # houses and path (spinner cut off)
cut(P1, (690, 0, 1212, 192), 'banner', inset=(0, 0, 272, 0))            # beehive house with trees
for i, (x0, x1) in enumerate([(735, 810), (813, 888), (886, 962)]):      # three thumbnail photos
    cut(P2, (x0, 1006, x1, 1068), f'thumb-{i + 1}', scale=4)
