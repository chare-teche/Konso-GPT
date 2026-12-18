"""Renders the 20 individual Konso-GPT screen designs (1080 x 2340 PNG) from HTML/CSS with headless Chromium.
Run from repo root:  python design/render_screens.py     (needs playwright + chromium)
All Konso words come from data/entries_review.json (the 2022 dictionary); nothing is invented."""
import base64, json, os, sys
from playwright.sync_api import sync_playwright

OUT = 'design/screens'; os.makedirs(OUT, exist_ok=True)
D = json.load(open('data/entries_review.json'))
def E(en):
    x = next(e for e in D if e['english'].lower() == en and e['afaa_xonso'] and '(' not in e['afaa_xonso'])
    am = x['amharic'].split('፥')[0].split('?')[0].strip()
    return dict(x=x['afaa_xonso'].split(',')[0].strip(), a=am, p=x['page'], e=en, pos=x['part_of_speech'])
cap = lambda s: s[:1].upper() + s[1:]
def img(path):
    ext = path.rsplit('.', 1)[1]; mime = 'image/png' if ext == 'png' else 'image/jpeg'
    return f"data:{mime};base64," + base64.b64encode(open(path, 'rb').read()).decode()
LOGO = img('mobile/assets/brand/logo.png'); PH = {k: img(f'design/assets/photos/{k}.jpg') for k in ['huts-hero', 'huts-village', 'huts-sunny', 'huts-group', 'splash', 'banner']}

IC = {
 'home': '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 'learn': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/><path d="M22 9v6"/>',
 'chat': '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
 'translate': '<path d="M5 8h12"/><path d="m14 4 4 4-4 4"/><path d="M19 16H7"/><path d="m10 12-4 4 4 4"/>',
 'more': '<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>',
 'search': '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 'mic': '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
 'star': '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 'speaker': '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
 'copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
 'share': '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
 'bell': '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.8 1.8H4.2z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
 'gear': '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
 'trophy': '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 14v4M8.5 20.5h7"/>',
 'flame': '<path d="M12 3c.6 3.6 4.8 5 4.8 10a4.8 4.8 0 0 1-9.6 0c0-1.8.8-3 1.8-4 .2 1.6 1 2.4 2 2.6C10.6 8.4 11 5.6 12 3z"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 'culture': '<path d="M3 9.5 12 4l9 5.5"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8"/><path d="M3 20.5h18"/>',
 'check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'x': '<path d="M6 6l12 12M18 6 6 18"/>',
 'chev-r': '<path d="m9 6 6 6-6 6"/>', 'chev-l': '<path d="m15 6-6 6 6 6"/>', 'chev-d': '<path d="m6 9 6 6 6-6"/>',
 'arrow-r': '<path d="M5 12h14M13 6l6 6-6 6"/>', 'arrow-l': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
 'send': '<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-3.5-7.5L3.5 10z"/>', 'plus': '<path d="M12 5v14M5 12h14"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', 'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 'refresh': '<path d="M20 11a8 8 0 0 0-14-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14 4l2-2"/><path d="M20 20v-5h-5"/>', 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'play': '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', 'stop': '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
 'bot': '<rect x="4" y="8" width="16" height="11" rx="4"/><path d="M12 4v4"/><circle cx="9" cy="13.5" r="1.3" fill="currentColor"/><circle cx="15" cy="13.5" r="1.3" fill="currentColor"/>',
 'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', 'book': '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
 'bars': '<path d="M5 20V12M12 20V5M19 20v-9"/>', 'moon': '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
 'textsize': '<path d="M4 19 9 6l5 13M5.8 15h6.4M16 19l2.5-6.5L21 19"/>', 'help': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5"/>',
 'download': '<path d="M12 3v12M7 11l5 5 5-5M5 20h14"/>', 'crown': '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>', 'medal': '<circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-2 7 5.5-3 5.5 3-2-7"/>',
 'edit': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', 'flag': '<path d="M5 21V4M5 5h13l-2 4 2 4H5"/>', 'thumb': '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.5 2.5V9h5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7"/>',
 'wave': '<path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 10v4M21 12h0"/>', 'sparkle': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
 'person-card': '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4M6 16c.6-1.4 1.8-2 3-2s2.4.6 3 2"/>',
}
def ic(n, s=24, c='currentColor', sw=2): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[n]}</svg>'

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#070D1F;--card:#0F1A33;--card2:#16233F;--line:#22335A;--gold:#F6C453;--or:#FF8A1F;--ink:#F5F1E8;--mute:#A8B3CC;--blue:#2563EB}
body{width:360px;height:780px;background:#000;font-family:'DM Sans','FreeSans','DejaVu Sans',sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.scr{position:relative;width:360px;height:780px;overflow:hidden;background:radial-gradient(130% 55% at 50% -5%,#142a5e 0%,#0b1636 45%,#070D1F 75%)}
.glow{position:absolute;left:-60px;right:-60px;bottom:-120px;height:260px;background:radial-gradient(60% 60% at 50% 100%,rgba(255,138,31,.28),transparent 70%);pointer-events:none}
.sb{height:30px;display:flex;justify-content:space-between;align-items:center;padding:6px 20px 0;font-size:13px;font-weight:600;position:relative;z-index:5}
.sb span:last-child{display:flex;gap:5px;align-items:center}
.ct{position:absolute;top:30px;left:0;right:0;bottom:0;padding:6px 16px 0}
.hd{display:flex;align-items:center;gap:10px;height:48px}.hd h1{font-size:22px;font-weight:700;flex:1;letter-spacing:-.2px}
.ib{width:40px;height:40px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:rgba(255,138,31,.14);color:var(--or)}
.ib.plain{background:transparent;color:var(--ink)}.ib.gold{color:var(--gold)}.ib.sm{width:34px;height:34px;border-radius:17px}
.card{background:linear-gradient(180deg,rgba(24,38,72,.9),rgba(15,26,51,.95));border:1px solid var(--line);border-radius:18px;padding:13px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.card.gold{border-color:rgba(246,196,83,.7);box-shadow:0 0 0 1px rgba(246,196,83,.15),0 8px 24px rgba(0,0,0,.35)}
.btn{height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:16px}
.btn.p{background:linear-gradient(180deg,#FFA02E,#F27608);color:#2A1400;box-shadow:0 6px 18px rgba(255,138,31,.38)}
.btn.s{background:rgba(255,138,31,.14);color:var(--or);border:1px solid rgba(255,138,31,.35)}
.btn.o{border:1.5px solid var(--line);color:var(--ink);background:rgba(255,255,255,.02)}
.btn.g{background:linear-gradient(180deg,#FFD25C,#F5A70C);color:#2A1400;box-shadow:0 6px 18px rgba(246,196,83,.3)}
.btn.d{border:1.5px solid rgba(255,107,107,.6);color:#FF8A8A;background:rgba(255,107,107,.06)}
.btn.dis{background:#16233F;color:#6F7FA3;border:1px solid var(--line);box-shadow:none}
.btn.sm{height:36px;font-size:13px;padding:0 12px;border-radius:12px;font-weight:600}
.chip{height:36px;padding:0 14px;border-radius:18px;display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;background:var(--card2);border:1px solid var(--line);color:var(--ink);white-space:nowrap}
.chip.on{background:linear-gradient(180deg,#FFA02E,#F27608);color:#2A1400;border-color:transparent}.chip.off{opacity:.5}
.st{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:11px;font-size:11px;font-weight:700}
.st.wa{background:#3A3012;color:#F6D37A}.st.ok{background:#12342B;color:#7FE0B0}.st.ai{background:#3B1F25;color:#F6AFA0}.st.pl{background:#16233F;color:#A8B3CC;border:1px solid var(--line)}
.field{height:50px;border-radius:14px;background:rgba(22,35,63,.9);border:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:0 14px;color:var(--mute);font-size:15px}
.search{height:46px;border-radius:23px;background:rgba(22,35,63,.9);border:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:0 8px 0 16px;color:var(--mute);font-size:15px}
.tile{border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:104px;color:#fff;font-weight:700;font-size:16px;box-shadow:0 8px 20px rgba(0,0,0,.4);position:relative;overflow:hidden}
.tile small{font-size:11.5px;font-weight:500;opacity:.95}.tile:after{content:'';position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.22),transparent 45%)}
.blue{background:linear-gradient(135deg,#2D6BFF,#1B3FC4)}.green{background:linear-gradient(135deg,#0A875A,#036545)}.orange{background:linear-gradient(135deg,#D9580A,#A93307)}.purple{background:linear-gradient(135deg,#7C3AED,#5B21B6)}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.sec{font-size:17px;font-weight:700;display:flex;justify-content:space-between;align-items:center}.sec a{font-size:13px;color:var(--gold);font-weight:600}
.m{color:var(--mute);font-size:12.5px}.gold{color:var(--gold)}.or{color:var(--or)}
.bar{height:8px;border-radius:4px;background:#22335A;overflow:hidden}.bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#1FD38A,#16A765)}.bar.o i{background:linear-gradient(90deg,#FFB54A,#FF8A1F)}
.nav{position:absolute;left:0;right:0;bottom:0;height:84px;background:linear-gradient(180deg,#0F1A33,#0A1226);border-top:1px solid rgba(246,196,83,.35);display:flex;padding:8px 6px 0;box-shadow:0 -8px 24px rgba(0,0,0,.45);z-index:6}
.ni{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;color:#8FA0C4;font-size:11.5px;font-weight:600;position:relative;padding-top:8px}
.ni .pill{width:50px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center}
.ni.on{color:var(--gold)}.ni.on .pill{background:rgba(246,196,83,.16);box-shadow:0 0 18px rgba(246,196,83,.28)}.ni.on:before{content:'';position:absolute;top:-1px;width:30px;height:3px;border-radius:0 0 3px 3px;background:var(--gold);box-shadow:0 0 10px var(--gold)}
.gp{position:absolute;bottom:7px;left:50%;margin-left:-60px;width:120px;height:4px;border-radius:2px;background:rgba(255,255,255,.35)}
.photo{border-radius:20px;background-size:cover;background-position:center;position:relative;overflow:hidden}
.ava{width:44px;height:44px;border-radius:22px;background:#3A2410;border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--gold);font-size:17px}
.bot{width:36px;height:36px;border-radius:18px;background:linear-gradient(135deg,#3B82F6,#1D4ED8);display:flex;align-items:center;justify-content:center;color:#fff;flex:none}
.row{display:flex;align-items:center;gap:12px}.col{display:flex;flex-direction:column}
.list .it{display:flex;align-items:center;gap:12px;height:54px;padding:0 4px;border-top:1px solid rgba(34,51,90,.8);font-size:15px;font-weight:600}.list .it:first-child{border-top:0}
.list .it .ic{width:34px;height:34px;border-radius:10px;background:rgba(255,138,31,.14);color:var(--or);display:flex;align-items:center;justify-content:center}
.list .it .go{margin-left:auto;color:var(--mute)}.list .it .val{margin-left:auto;color:var(--mute);font-weight:500;font-size:14px;display:flex;align-items:center;gap:4px}
.sw{margin-left:auto;width:46px;height:28px;border-radius:14px;background:#2563EB;position:relative}.sw:after{content:'';position:absolute;right:3px;top:3px;width:22px;height:22px;border-radius:11px;background:#fff}
.sw.off{background:#2A3A5E}.sw.off:after{right:auto;left:3px;background:#8FA0C4}
.fab{position:absolute;right:18px;bottom:104px;width:56px;height:56px;border-radius:28px;background:linear-gradient(180deg,#FFA02E,#F27608);color:#2A1400;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(255,138,31,.5);z-index:7}
.dim{position:absolute;inset:0;background:rgba(3,6,16,.62);z-index:8}.sheet{position:absolute;left:0;right:0;bottom:0;background:#0F1A33;border-radius:26px 26px 0 0;border-top:1px solid rgba(246,196,83,.5);padding:10px 18px 24px;z-index:9;box-shadow:0 -14px 40px rgba(0,0,0,.6)}
.grab{width:44px;height:4px;border-radius:2px;background:#2A3A5E;margin:0 auto 12px}
.bub{max-width:78%;padding:11px 14px;border-radius:18px;font-size:15px;line-height:1.4}.bub.me{background:#2563EB;color:#fff;border-bottom-right-radius:6px;margin-left:auto}.bub.ai{background:#0F1A33;border:1px solid var(--line);border-top-left-radius:6px}
.stat{border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--card);border:1px solid var(--line)}.stat b{font-size:22px}.stat small{font-size:11.5px;color:var(--mute)}
"""

def sbar():
    return '<div class="sb"><span>9:41</span><span>' + '<svg width="16" height="12" viewBox="0 0 16 12" fill="#F5F1E8"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="4.3" y="5.5" width="3" height="6.5" rx="1"/><rect x="8.6" y="3" width="3" height="9" rx="1"/><rect x="12.9" y="0" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="#F5F1E8" stroke-width="1.8" stroke-linecap="round"><path d="M1 4.2a10 10 0 0 1 14 0M3.5 7a6.5 6.5 0 0 1 9 0"/><circle cx="8" cy="10" r="1.2" fill="#F5F1E8" stroke="none"/></svg><svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="#F5F1E8" opacity=".6"/><rect x="2" y="2" width="17" height="8" rx="2" fill="#F5F1E8"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="#F5F1E8" opacity=".6"/></svg>' + '</span></div>'
NAVS = [('home', 'Home'), ('learn', 'Learn'), ('chat', 'Chat'), ('translate', 'Translate'), ('more', 'More')]
def nav(active):
    return '<div class="nav">' + ''.join(f'<div class="ni{" on" if k == active else ""}"><div class="pill">{ic(k, 23, sw=2 if k != "more" else 2)}</div><span>{l}</span></div>' for k, l in NAVS) + '<div class="gp"></div></div>'
def scr(body, active=None, fab=None, extra='', status=True):
    return f'<div class="scr"><div class="glow"></div>{sbar() if status else ""}<div class="ct" style="{"bottom:84px" if active else ""}">{body}</div>{nav(active) if active else ""}{fab or ""}{extra}</div>'
def hd(title, left=None, right=None, icon=None):
    l = f'<div class="ib plain">{ic(left, 24)}</div>' if left else ''
    i = f'<div class="ib">{ic(icon, 22)}</div>' if icon else ''
    r = ''.join(f'<div class="ib {c}">{ic(n, 22)}</div>' for n, c in (right or []))
    return f'<div class="hd">{l}{i}<h1>{title}</h1>{r}</div>'
chip = lambda t, on=False, off=False, i=None: f'<span class="chip{" on" if on else ""}{" off" if off else ""}">{ic(i, 15) if i else ""}{t}</span>'
st = lambda t, k='wa': f'<span class="st {k}">{t}</span>'
btn = lambda t, k='p', i=None, cls='': f'<div class="btn {k} {cls}">{ic(i, 19) if i else ""}{t}</div>'
NR = st('Not yet reviewed')
def ring(pct, size=150, label=None, sub=None):
    r = size / 2 - 11; c = 2 * 3.14159 * r
    return f'<div style="position:relative;width:{size}px;height:{size}px"><svg width="{size}" height="{size}"><circle cx="{size/2}" cy="{size/2}" r="{r}" fill="none" stroke="#22335A" stroke-width="12"/><circle cx="{size/2}" cy="{size/2}" r="{r}" fill="none" stroke="url(#rg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="{c*pct/100:.1f} {c:.1f}" transform="rotate(-90 {size/2} {size/2})"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD25C"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient></defs></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:{size*.25:.0f}px">{label or str(pct)+"%"}</b><span class="m">{sub or ""}</span></div></div>'

name, thanks, morning, mother, father, brother, sister, water, hello, peace, greet = [E(w) for w in ['name', 'thank you', 'good morning', 'mother', 'father', 'brother', 'sister', 'water', 'hello', 'peace', 'greeting']]
S = {}

# 01 splash
S['01-splash'] = scr(f'''<div class="col" style="align-items:center;height:100%;padding-top:60px"><img src="{LOGO}" style="width:176px;height:174px;object-fit:contain;filter:drop-shadow(0 0 28px rgba(246,196,83,.45))"><div style="font-size:42px;font-weight:700;letter-spacing:-.5px;margin-top:6px">Konso<span class="gold">-GPT</span></div><div style="font-size:16px;margin-top:4px">Language • AI • Culture</div><div class="gold" style="font-size:13.5px;margin-top:2px">Learn • Speak • Preserve</div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:url({PH['splash']}) center/cover"></div><div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(180deg,#070D1F 0%,rgba(7,13,31,0) 40%,rgba(7,13,31,.92) 100%)"></div>
<div class="col" style="position:absolute;left:0;right:0;bottom:36px;align-items:center;gap:8px"><div style="width:68px;height:68px;border-radius:34px;background:rgba(7,13,31,.82);display:flex;align-items:center;justify-content:center"><svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="#22335A" stroke-width="4"/><path d="M22 5a17 17 0 0 1 17 17" fill="none" stroke="#F6C453" stroke-width="4" stroke-linecap="round"/></svg></div><div style="font-size:13px;text-shadow:0 1px 6px #000">Loading your Konso AI...</div><div class="m" style="font-size:11.5px">by Chare Tech</div></div>''', status=False)
# 02 onboarding
S['02-onboarding'] = scr(f'''<div style="position:absolute;left:-16px;right:-16px;top:-30px;height:360px;background:url({PH['huts-hero']}) center/cover"></div><div style="position:absolute;left:-16px;right:-16px;top:-30px;height:360px;background:linear-gradient(180deg,rgba(7,13,31,.2),rgba(7,13,31,.1) 40%,#070D1F 98%)"></div>
<div style="position:absolute;top:34px;left:0;right:0;display:flex;justify-content:center"><div style="width:84px;height:84px;border-radius:42px;background:radial-gradient(circle,#16254f,#070D1F);border:1.5px solid var(--gold);display:flex;align-items:center;justify-content:center;box-shadow:0 0 30px rgba(246,196,83,.4)"><img src="{LOGO}" style="width:56px;height:55px;object-fit:contain"></div></div>
<div style="position:absolute;top:300px;left:16px;right:16px"><div style="font-size:15px;color:var(--mute)">Welcome to</div><div style="font-size:36px;font-weight:700;letter-spacing:-.5px;line-height:1.05">Konso<span class="gold">-GPT</span></div><div style="font-size:15px;margin-top:6px">Discover • Learn • Communicate in Afaa Xonso</div>
<div class="col" style="gap:9px;margin-top:16px">{''.join(f'<div class="card row" style="padding:10px 12px;border-radius:14px"><div class="ib" style="width:34px;height:34px">{ic(i,19)}</div><b style="font-size:14.5px">{t}</b></div>' for i,t in [('book','Learn the Konso Language'),('chat','Translate & Chat with the dictionary'),('culture','Explore Our Culture')])}</div>
<div style="margin-top:14px">{btn('Get Started','p','arrow-r')}</div><div style="text-align:center;margin-top:10px;font-size:14px;font-weight:600">Skip</div><div class="row" style="justify-content:center;gap:6px;margin-top:10px"><i style="width:22px;height:7px;border-radius:4px;background:var(--or)"></i><i style="width:7px;height:7px;border-radius:4px;background:#2A3A5E"></i><i style="width:7px;height:7px;border-radius:4px;background:#2A3A5E"></i></div></div>''', status=True)
# 03 login
S['03-login-register'] = scr(f'''<div class="col" style="align-items:center;margin-top:8px"><img src="{LOGO}" style="width:100px;height:98px;object-fit:contain"><div style="font-size:26px;font-weight:700;margin-top:2px">Konso<span class="gold">-GPT</span></div><div class="m" style="font-size:14px">Account Access</div></div>
<div class="card" style="margin-top:16px;padding:6px"><div class="row" style="gap:6px"><div class="btn p" style="flex:1;height:42px;font-size:15px">Login</div><div class="btn" style="flex:1;height:42px;font-size:15px;color:var(--mute)">Register</div></div></div>
<div class="col" style="gap:12px;margin-top:16px"><div class="field">{ic('mail',19)}Email</div><div class="field">{ic('lock',19)}<span style="flex:1">Password</span>{ic('eye',19)}</div>
<div class="row" style="font-size:13.5px;gap:8px"><span style="width:20px;height:20px;border-radius:6px;background:var(--or);display:flex;align-items:center;justify-content:center;color:#2A1400">{ic('check',14,sw=3)}</span>Stay signed in on this device</div>
{btn('Login','p','arrow-r')}<div class="m" style="text-align:center">or</div>{btn('Create New Account','o','user')}{btn('Continue without an account','s')}
<div class="m" style="text-align:center;font-size:12px">Accounts need your Konso-GPT server address (Settings). Without one, everything works offline on this device.</div></div>''')
# 04 home
S['04-home'] = scr(f'''<div class="row" style="height:54px"><div class="ib plain">{ic('more',24)}</div><div class="row" style="flex:1;justify-content:center;gap:8px"><img src="{LOGO}" style="width:38px;height:37px;object-fit:contain"><div><b class="gold" style="font-size:20px">Konso-GPT</b><div class="m" style="font-size:11px">Learn • Speak • Preserve</div></div></div><div class="ib plain">{ic('bell',24)}</div></div>
<div class="search">{ic('search',19)}<span style="flex:1">Search a word in any language</span><div class="ib sm plain" style="color:var(--mute)">{ic('mic',18)}</div></div>
<div class="photo" style="height:150px;margin-top:12px;border:1px solid var(--gold);background-image:url({PH['banner']})"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,13,31,.95),rgba(7,13,31,.55) 55%,rgba(7,13,31,.05))"></div><div class="col" style="position:absolute;left:16px;top:0;bottom:0;justify-content:center;gap:2px"><span class="m">Good morning, Chare</span><b class="gold" style="font-size:26px">{cap(morning['x'])}</b><span style="font-size:16px">{cap(morning['e'])}</span><span class="m" style="font-size:11.5px;margin-top:4px">Dictionary p. {morning['p']} · not yet reviewed</span></div></div>
<div class="g2" style="margin-top:12px"><div class="tile blue">{ic('bot',30,'#fff')}AI Chat<small>Talk with the dictionary</small></div><div class="tile green">{ic('translate',30,'#fff')}Translate<small>Any language</small></div><div class="tile orange">{ic('book',30,'#fff')}Dictionary<small>Search words</small></div><div class="tile purple">{ic('learn',30,'#fff')}Learn<small>Take lessons</small></div></div>
<div class="sec" style="margin-top:14px">Word of the Day<a>View All ›</a></div><div class="card gold row" style="margin-top:8px"><div class="ib gold" style="background:rgba(246,196,83,.15)">{ic('star',22)}</div><div class="col" style="flex:1"><b style="font-size:20px">{cap(name['x'])}</b><span class="m">{name['e']} · {name['a']}</span></div><div class="ib">{ic('speaker',20)}</div></div>''', 'home')
# 05 learn dashboard
les = [('Numbers','calculator','orange',14),('Family','family','blue',14),('Greetings','hand','green',11),('Body','body','purple',14),('Animals','paw','orange',15),('Colours','palette','blue',6),('Food and drink','food','green',10)]
IC.update({'calculator': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4"/>', 'family': '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0M15 20a4.5 4.5 0 0 1 6-4"/>', 'hand': '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 10V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2 6-5 6-3 0-4.5-2-6-5l-1.5-3a1.5 1.5 0 0 1 2.5-1.5z"/>', 'body': '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M6 10h12M9 21l3-6 3 6"/>', 'paw': '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 12c-3 0-5.5 3-5.5 5.2 0 1.6 1.4 2.3 3 2 1-.2 1.7-.5 2.5-.5s1.5.3 2.5.5c1.6.3 3-.4 3-2C17.5 15 15 12 12 12z"/>', 'palette': '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>', 'food': '<path d="M7 3v8a2 2 0 0 0 2 2v8M7 3v6M11 3v6M16 21V3c-2.5 1.5-3 5-3 8h3"/>'})
S['05-learn'] = scr(hd('Learn', icon='learn') + f'''<div class="card"><div class="sec">Your Progress<b class="gold">29%</b></div><div class="bar o" style="margin:10px 0 6px"><i style="width:29%"></i></div><span class="m">2 / 7 lessons mastered</span></div>
<div class="card" style="margin-top:10px"><span class="m">Next Lesson</span><div class="sec" style="margin:2px 0 8px"><b style="font-size:19px">Greetings</b></div>{btn('Start Lesson','g','play')}</div>
<div class="sec" style="margin:12px 0 8px">Lesson categories</div><div class="g2" style="gap:10px">{''.join(f'<div class="tile {c}" style="height:88px;font-size:14.5px">{ic(i,26,"#fff")}{t}<small>{n} words</small></div>' for t,i,c,n in les[:6])}</div>''', 'learn')
# 06 lesson details
fam = [mother, father, brother, sister]
S['06-lesson-details'] = scr(hd('Family', left='arrow-l') + f'''<div class="m" style="margin:-2px 0 8px 50px">14 words · draft, not reviewed by native speakers</div><div class="row" style="gap:8px">{chip('Flashcards',True,i='learn')}{chip('Quiz',i='chat')}</div><div class="bar o" style="margin:12px 0"><i style="width:21%"></i></div>
<div class="card gold col" style="height:168px;align-items:center;justify-content:center;gap:6px;background:linear-gradient(180deg,#1b2f66,#0f1a33)"><span class="m">English</span><b style="font-size:38px">{mother['e']}</b><span class="m">Tap to reveal</span></div>
<div class="m" style="margin:8px 0">English – Afaa Xonso – Amharic School Dictionary (2022), p. {mother['p']}</div><div class="row" style="gap:10px"><div style="flex:1">{btn('Previous','o','chev-l')}</div><div style="flex:1">{btn('Next','p','chev-r')}</div></div>
<div class="sec" style="margin:14px 0 6px">Words in this lesson</div><div class="card list" style="padding:4px 12px">{''.join(f'<div class="it" style="height:46px"><span style="flex:1">{w["x"]}</span><span class="m">{w["e"]}</span></div>' for w in fam)}</div>''', 'learn')
# 07 quiz
S['07-quiz'] = scr(hd('Family quiz', left='arrow-l') + f'''<div class="row m" style="justify-content:space-between"><span>Question 1 of 14</span><span class="gold">Score 0</span></div><div class="bar o" style="margin:8px 0 14px"><i style="width:7%"></i></div>
<div class="card gold col" style="height:120px;justify-content:center;gap:4px;background:linear-gradient(180deg,#1b2f66,#0f1a33)"><span class="m">Afaa Xonso for</span><b style="font-size:34px">{mother['e']}</b></div>
<div class="col" style="gap:10px;margin-top:14px">
<div class="row card" style="height:54px;padding:0 16px;border:1.5px solid #7FE0B0;background:#12342B"><b style="flex:1;font-size:18px;color:#7FE0B0">{mother['x']}</b><span style="color:#7FE0B0">{ic('check',22,sw=2.5)}</span></div>
<div class="row card" style="height:54px;padding:0 16px;opacity:.55"><b style="flex:1;font-size:18px">{father['x']}</b></div>
<div class="row card" style="height:54px;padding:0 16px;border:1.5px solid #F6AFA0;background:#3B1F25"><b style="flex:1;font-size:18px;color:#F6AFA0">{brother['x']}</b><span style="color:#F6AFA0">{ic('x',22,sw=2.5)}</span></div>
<div class="row card" style="height:54px;padding:0 16px;opacity:.55"><b style="flex:1;font-size:18px">{sister['x']}</b></div></div>
<div style="margin-top:12px;font-weight:700;color:#7FE0B0;font-size:16px">Correct!</div><div class="row" style="gap:6px;margin:4px 0 12px">{NR}<span class="m">Source: page {mother['p']}</span></div>{btn('Next','p','arrow-r')}''', 'learn')
# 08 chat
S['08-ai-chat'] = scr(hd('AI Chat', icon='bot', right=[('trash','')]) + f'''<div class="col" style="gap:12px;margin-top:2px">
<div class="row" style="align-items:flex-start"><div class="bot">{ic('bot',20)}</div><div class="bub ai">I’m here to help you learn Afaa Xonso! Ask me about a word in English, Afaa Xonso or Amharic.</div></div>
<div class="bub me">What is “name” in Afaa Xonso?</div>
<div class="row" style="align-items:flex-start"><div class="bot">{ic('bot',20)}</div><div class="bub ai" style="max-width:82%"><div>{name['e']} ({name['pos']}) = <b>{name['x']}</b> | {name['a']}</div><div class="row" style="gap:6px;margin:8px 0">{NR}</div><div class="m" style="font-size:11.5px">Dictionary p. {name['p']}</div>
<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="btn o sm">{ic('copy',14)}Copy</span><span class="btn o sm">{ic('speaker',14)}Listen</span><span class="btn o sm">{ic('refresh',14)}Regenerate</span></div></div></div>
<div class="bub me">Thank you</div>
<div class="row" style="align-items:flex-start"><div class="bot">{ic('bot',20)}</div><div class="bub ai" style="max-width:82%"><div>{thanks['e']} = <b>{thanks['x']}</b> | {thanks['a']}</div><div class="row" style="gap:6px;margin-top:8px">{NR}</div></div></div></div>
<div style="position:absolute;left:16px;right:16px;bottom:8px"><div class="row" style="gap:8px;margin-bottom:8px">{chip('Hello')}{chip('Thank you')}{chip('Good morning')}</div><div class="row" style="height:52px;border-radius:26px;border:1.5px solid var(--or);background:#16233F;padding:0 6px 0 18px"><span style="flex:1;color:var(--mute)">Type your message...</span><div class="ib" style="background:linear-gradient(180deg,#FFA02E,#F27608);color:#2A1400;width:42px;height:42px;border-radius:21px">{ic('send',20)}</div></div></div>''', 'chat')
# 09 translate
S['09-translate'] = scr(hd('Translate', icon='translate') + f'''<div class="row" style="gap:8px"><div class="field" style="flex:1;height:54px;padding:0 12px"><span style="font-size:20px;font-family:'DejaVu Sans',sans-serif">🇬🇧</span><div class="col"><span class="m" style="font-size:10.5px">From</span><b style="color:var(--ink);font-size:15px">English</b></div>{ic('chev-d',16)}</div><div class="ib">{ic('translate',22)}</div><div class="field" style="flex:1;height:54px;padding:0 12px"><span style="font-size:20px;font-family:'DejaVu Sans',sans-serif">🇪🇹</span><div class="col"><span class="m" style="font-size:10.5px">To</span><b style="color:var(--ink);font-size:14px;white-space:nowrap">Afaa Xonso</b></div>{ic('chev-d',16)}</div></div>
<div class="row" style="gap:8px;margin-top:10px">{chip('Karatte',True)}{chip('Faasha',off=True)}{chip('Tuuro',off=True)}{chip('Xolme',off=True)}</div>
<div class="card" style="margin-top:10px;height:112px;position:relative"><div style="font-size:24px">{cap(morning['e'])}</div><div class="ib" style="position:absolute;right:10px;top:8px;width:30px;height:30px;background:transparent;color:var(--mute)">{ic('x',18)}</div><div class="ib" style="position:absolute;right:10px;bottom:8px">{ic('mic',20)}</div></div>
<div style="margin-top:10px">{btn('Translate','p','translate')}</div>
<div class="card gold" style="margin-top:12px"><div class="row" style="gap:8px"><div class="ib">{ic('speaker',20)}</div><span class="m" style="font-weight:700;letter-spacing:.5px">AFAA XONSO</span></div><div style="font-size:28px;font-weight:700;margin-top:4px">{cap(morning['x'])}</div><div class="m">{cap(morning['e'])}</div><div class="row" style="gap:6px;margin-top:8px">{NR}{st('Karatte','pl')}</div><div class="m" style="margin-top:6px;font-size:11.5px">Dictionary p. {morning['p']}</div></div>
<div class="row" style="gap:10px;margin-top:12px">{''.join(f'<div class="card col" style="flex:1;align-items:center;gap:4px;padding:11px 0;color:var(--gold)">{ic(i,21)}<span style="color:var(--ink);font-size:12px;font-weight:600">{l}</span></div>' for i,l in [('copy','Copy'),('speaker','Listen'),('share','Share')])}</div>''', 'translate')
# 10 dictionary
def entry_card(w, fav=True):
    return f'''<div class="card"><div class="row"><b style="font-size:23px;flex:1">{w['x']}</b><div class="ib sm">{ic('speaker',17)}</div><div class="ib sm plain {'gold' if fav else ''}" style="{'color:var(--gold)' if fav else ''}">{ic('star',20)}</div></div><div style="font-size:15px;margin-top:2px"><span class="m">English: </span>{w['e']} · {w['pos']}</div><div style="font-size:15px"><span class="m">Amharic: </span>{w['a']}</div><div class="row" style="gap:6px;margin:8px 0">{NR}{st('Karatte','pl')}<span class="m">p. {w['p']}</span></div><span class="btn {'s' if fav else 'o'} sm" style="width:fit-content">{ic('star',14)}{'Saved to favourites' if fav else 'Add to Favorite'}</span></div>'''
S['10-dictionary'] = scr(hd('Dictionary', icon='book') + f'''<div class="search">{ic('search',19)}<span style="flex:1;color:var(--ink)">name</span><div class="ib sm plain" style="color:var(--mute)">{ic('x',17)}</div><div class="ib sm plain" style="color:var(--mute)">{ic('mic',18)}</div></div>
<div class="row" style="gap:8px;margin-top:10px">{chip('All',True)}{chip('Xonso')}{chip('English')}{chip('Amharic')}</div><div class="row" style="gap:8px;margin-top:8px">{chip('Karatte',True)}{chip('Faasha',off=True)}{chip('Tuuro',off=True)}</div>
<div class="m" style="margin:10px 0 6px">3 results</div><div class="col" style="gap:10px">{entry_card(name)}{entry_card(thanks, False)}</div>''', 'more', fab=f'<div class="fab">{ic("plus",26,sw=2.6)}</div>')
# 11 word details
S['11-word-details'] = scr(hd('Dictionary', icon='book') + f'''<div class="search">{ic('search',19)}<span style="flex:1;color:var(--ink)">name</span></div><div class="card" style="margin-top:12px"><b style="font-size:23px">{name['x']}</b></div>''', 'more', extra=f'''<div class="dim"></div><div class="sheet"><div class="grab"></div><div style="font-size:15px;font-weight:700;margin-bottom:8px">Word details</div>
<div class="row"><div class="col" style="flex:1"><b class="gold" style="font-size:38px;line-height:1.05">{cap(name['x'])}</b><span style="font-size:22px">{name['a']}</span><span class="m" style="font-size:14px">{name['e']} · {name['pos']}</span></div><div class="ib">{ic('speaker',22)}</div></div>
<div class="row" style="gap:6px;margin:10px 0">{NR}{st('Karatte','pl')}</div>
<div class="card" style="padding:10px 12px;background:#16233F"><div class="row" style="justify-content:space-between"><span class="m">Dialect</span><span>Karatte</span></div><div class="row" style="justify-content:space-between;margin-top:6px"><span class="m">Source</span><span style="font-size:12px">School Dictionary (2022)</span></div><div class="row" style="justify-content:space-between;margin-top:6px"><span class="m">Printed page</span><span>{name['p']}</span></div><div class="row" style="justify-content:space-between;margin-top:6px"><span class="m">Pronunciation</span><span class="or" style="font-size:13px">Not recorded yet · Record</span></div></div>
<div class="m" style="margin:8px 0 4px">Examples: none verified yet. Related: first name → maxxa inna</div>
<div class="row" style="gap:8px;margin-top:8px"><div style="flex:1">{btn('Copy entry','o','copy','sm')}</div><div style="flex:1">{btn('Favourite','s','star','sm')}</div></div><div style="margin-top:8px">{btn('Suggest correction','o','edit','sm')}</div></div>''')
# 12 voice
bars = ''.join(f'<i style="width:5px;border-radius:3px;background:linear-gradient(180deg,#FFD25C,#FF8A1F);height:{h}px"></i>' for h in [14,26,40,22,54,34,70,44,86,50,64,30,78,36,58,24,46,18,32,14])
S['12-voice'] = scr(hd('Voice', left='arrow-l', icon='mic') + f'''<div class="col" style="align-items:center;margin-top:18px"><div style="width:178px;height:178px;border-radius:89px;background:radial-gradient(circle,rgba(37,99,235,.35),rgba(37,99,235,0) 70%);display:flex;align-items:center;justify-content:center"><div style="width:128px;height:128px;border-radius:64px;border:3px solid var(--gold);background:linear-gradient(180deg,#16233F,#0F1A33);display:flex;align-items:center;justify-content:center;color:var(--gold);box-shadow:0 0 36px rgba(246,196,83,.45)">{ic('mic',58,sw=1.8)}</div></div>
<div style="font-size:22px;font-weight:700;margin-top:10px">Recording…  0:04</div><div class="m">Say the word clearly, then tap Stop</div><div class="row" style="gap:4px;height:92px;margin-top:6px">{bars}</div></div>
<div class="row" style="gap:8px;justify-content:center;margin:6px 0">{chip('Karatte',True)}{chip('Faasha')}{chip('Tuuro')}{chip('Xolme')}</div>
<div class="card" style="padding:10px 12px"><div class="row" style="gap:8px"><span style="width:20px;height:20px;border-radius:6px;background:var(--or);color:#2A1400;display:flex;align-items:center;justify-content:center">{ic('check',14,sw=3)}</span><span style="font-size:12.5px">I agree to store this recording for the Konso-GPT pronunciation dataset. Reviewers approve it before anything is shared.</span></div></div>
<div class="row" style="gap:10px;margin-top:10px"><div style="flex:1">{btn('Stop','d','stop')}</div><div style="flex:1">{btn('Play','o','play')}</div></div>
<div class="m" style="text-align:center;margin-top:8px;font-size:11.5px">Speech recognition for Afaa Xonso is not available yet. Recordings are saved for community review.</div>''', 'more')
# 13 culture
S['13-culture'] = scr(hd('Konso Culture', left='arrow-l', icon='culture') + f'''<div class="photo" style="height:158px;background-image:url({PH['huts-group']})"><div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(7,13,31,.92))"></div><div style="position:absolute;left:14px;bottom:10px"><b style="font-size:19px">Konso Cultural Landscape</b><div class="gold" style="font-size:12px;font-weight:600">UNESCO World Heritage · inscribed 2011</div></div></div>
<div class="col" style="gap:9px;margin-top:10px">{''.join(f'<div class="card row" style="padding:10px 12px;align-items:flex-start"><div class="ib" style="width:34px;height:34px;flex:none">{ic(i,18)}</div><div><b style="font-size:14px">{t}</b><div class="m" style="font-size:12px;line-height:1.35">{d}</div></div></div>' for i,t,d in [('culture','Stone-walled terraces','Dry-stone terraces, in places up to 5 m high, hold soil and water for farming.'),('globe','Walled towns and moras','Fortified settlements (paletas) have communal spaces called moras.'),('medal','Generation stones','Daga-hela stones mark the handover between generations of leaders.'),('user','Wooden statues','Carved statues honour respected people and heroic events.')])}</div>
<div class="m" style="margin-top:8px;font-size:11.5px">Source: UNESCO World Heritage Centre, “Konso Cultural Landscape” (whc.unesco.org/en/list/1333), paraphrased. Community review welcome.</div>''', 'more')
# 14 favourites
S['14-favorites'] = scr(hd('Favourites', left='arrow-l', icon='star') + f'''<div class="m" style="margin:-4px 0 8px 50px">3 saved words</div><div class="col" style="gap:10px">{entry_card(name)}{entry_card(thanks)}{entry_card(morning)}</div>''', 'more')
# 15 progress
badges = [('footsteps','First steps',1),('check','Ten correct',1),('flame','Three-day streak',1),('trophy','Lesson master',0)]
IC['footsteps'] = '<path d="M8 3c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4zM7 13h2v2a1 1 0 0 1-2 0zM16 11c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4zM15 21h2v-1h-2z"/>'; IC['check2'] = IC['check']
WK = ''.join('<div class="col" style="align-items:center;gap:3px"><div style="width:30px;height:30px;border-radius:15px;background:' + ('var(--or)' if o else '#16233F') + ';display:flex;align-items:center;justify-content:center;color:#2A1400">' + (ic('flame', 16) if o else '') + '</div><span class="m" style="font-size:10.5px">' + d + '</span></div>' for d, o in zip('SMTWTFS', [0, 0, 1, 1, 1, 1, 0]))
BG = ''.join('<div class="card row" style="padding:9px 11px;gap:9px;' + ('' if on else 'opacity:.55') + '"><div class="ib sm" style="' + ('color:var(--gold);background:rgba(246,196,83,.15)' if on else '') + '">' + ic(i if on else 'lock', 17) + '</div><b style="font-size:12.5px">' + t + '</b></div>' for i, t, on in badges)
S['15-progress'] = scr(hd('My Progress', left='arrow-l', icon='trophy') + f'''<div class="col" style="align-items:center;margin-top:2px">{ring(72,150,'72%','Overall')}</div>
<div class="row" style="gap:8px;margin-top:10px"><div class="stat" style="flex:1"><span class="gold">{ic('medal',24)}</span><b>3</b><small>Badges</small></div><div class="stat" style="flex:1"><span class="gold">{ic('learn',24)}</span><b>2</b><small>Lessons</small></div><div class="stat" style="flex:1"><span class="or">{ic('flame',24)}</span><b>4</b><small>Day streak</small></div></div>
<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><div><b class="gold" style="font-size:20px">Silver</b> <span class="m">· 340 points</span></div><span class="m">260 to Gold</span></div><div class="bar o" style="margin:8px 0"><i style="width:35%"></i></div><div class="row" style="justify-content:space-between">{WK}</div></div>
<div class="sec" style="margin:12px 0 8px">Achievements<a>3 / 11</a></div><div class="g2" style="gap:9px">{BG}</div>''', 'more')
# 16 profile
S['16-profile'] = scr(hd('My Profile', left='arrow-l', icon='user', right=[('gear','gold')]) + f'''<div class="card gold col" style="align-items:center;gap:4px;margin-top:2px"><div class="ava" style="width:88px;height:88px;border-radius:44px;font-size:36px;box-shadow:0 0 28px rgba(246,196,83,.4)">C</div><b style="font-size:22px;margin-top:4px">Chare Chanako</b><span class="m">Konso Learner · not signed in</span>
<div class="row" style="justify-content:space-around;align-self:stretch;margin-top:10px"><div class="col" style="align-items:center"><span class="m">Level</span><b class="gold" style="font-size:20px">Silver</b></div><div class="col" style="align-items:center"><span class="m">Streak</span><b style="font-size:20px">4 days</b></div><div class="col" style="align-items:center"><span class="m">Points</span><b style="font-size:20px">340</b></div></div></div>
<div class="card list" style="margin-top:10px;padding:4px 12px">{''.join(f'<div class="it"><div class="ic">{ic(i,19)}</div>{t}<span class="go">{ic("chev-r",18)}</span></div>' for i,t in [('trophy','Achievements'),('star','My Favourites'),('gear','Settings'),('info','About Konso-GPT'),('help','Help & Support')])}</div>
<div style="margin-top:12px">{btn('Edit Profile','p','edit')}</div>''', 'more')
# 17 settings
S['17-settings'] = scr(hd('Settings', left='arrow-l', icon='gear') + f'''<div class="card list" style="padding:4px 12px"><div class="it"><div class="ic">{ic('globe',19)}</div>Dialect<span class="val">Karatte {ic('chev-d',15)}</span></div><div class="it"><div class="ic">{ic('moon',19)}</div>Dark mode<span class="sw"></span></div><div class="it"><div class="ic">{ic('textsize',19)}</div>Text size<span class="val">Medium {ic('chev-d',15)}</span></div><div class="it"><div class="ic">{ic('download',19)}</div>Offline dictionary<span class="val">Always on</span></div><div class="it"><div class="ic">{ic('bell',19)}</div>Notifications<span class="val" style="opacity:.7">Coming soon</span></div><div class="it"><div class="ic">{ic('mic',19)}</div>Voice and recordings<span class="go">{ic('chev-r',18)}</span></div><div class="it"><div class="ic">{ic('user',19)}</div>Account (server)<span class="go">{ic('chev-r',18)}</span></div><div class="it"><div class="ic">{ic('info',19)}</div>About and support<span class="go">{ic('chev-r',18)}</span></div></div>
<div class="col" style="gap:10px;margin-top:14px">{btn('Reset All Settings','o','refresh')}{btn('Delete my local data','d','trash')}</div><div class="m" style="margin-top:8px;font-size:11.5px">Resetting keeps your progress. Deleting removes it from this device. Destructive actions ask for confirmation.</div>''', 'more')
# 18 more
S['18-more'] = scr(hd('More', icon='more') + f'''<div class="card gold row" style="padding:10px 13px"><div class="col" style="flex:1"><b class="gold">Premium · coming soon</b><div class="m" style="font-size:11.5px">Nothing can be bought yet. All current features stay free.</div></div>{btn('Soon','dis',cls='sm')}</div>
<div class="card list" style="margin-top:10px;padding:2px 12px">{''.join(f'<div class="it" style="height:45px;font-size:14.5px"><div class="ic" style="width:30px;height:30px">{ic(i,18)}</div>{t}<span class="go">{ic("chev-r",17)}</span></div>' for i,t in [('book','Dictionary'),('mic','Voice'),('culture','Culture'),('bars','Progress'),('star','Favourites'),('user','Profile'),('wave','Community'),('bell','Notifications'),('gear','Settings'),('info','About and support')])}</div>''', 'more')
# 19 notifications
S['19-notifications'] = scr(hd('Notifications', left='arrow-l', icon='bell') + f'''<div class="sec" style="margin:2px 0 8px;font-size:13px;color:var(--mute)">TODAY</div><div class="col" style="gap:9px">
<div class="card row" style="align-items:flex-start"><div class="ib gold" style="background:rgba(246,196,83,.15);flex:none">{ic('trophy',20)}</div><div><b style="font-size:14.5px">Achievement unlocked: Ten correct</b><div class="m" style="font-size:12px">You answered 10 quiz questions correctly.</div></div></div>
<div class="card row" style="align-items:flex-start"><div class="ib" style="flex:none">{ic('flame',20)}</div><div><b style="font-size:14.5px">4-day streak</b><div class="m" style="font-size:12px">Learn something today to keep it going.</div></div></div>
<div class="card row" style="align-items:flex-start"><div class="ib" style="flex:none;background:rgba(37,99,235,.18);color:#6EA2FF">{ic('wave',20)}</div><div><b style="font-size:14.5px">Suggestion saved</b><div class="m" style="font-size:12px">“maxxa inna” is in your community queue.</div></div></div></div>
<div class="card" style="margin-top:14px;text-align:center;padding:16px"><div class="ib" style="margin:0 auto 6px;width:46px;height:46px;border-radius:23px">{ic('bell',22)}</div><b>Daily word reminders</b><div class="m" style="font-size:12.5px;margin-top:2px">Push reminders are not available yet. The items above come from your own activity in the app.</div></div>''', 'more')
# 20 about
S['20-about-support'] = scr(hd('About Konso-GPT', left='arrow-l', icon='info') + f'''<div class="col" style="align-items:center;margin-top:0"><img src="{LOGO}" style="width:104px;height:102px;object-fit:contain"><div style="font-size:28px;font-weight:700">Konso<span class="gold">-GPT</span></div><div class="gold" style="font-weight:600;font-size:14px">Learn • Speak • Preserve</div><div class="m" style="font-size:13px">Our Language, Our Heritage, Our Pride.</div></div>
<div class="card" style="margin-top:10px;font-size:13px;line-height:1.4">Preserve, teach, understand, document and promote Afaa Xonso with the Konso community. Every word shows its dictionary page and review status.</div>
<div class="card" style="margin-top:8px"><b style="font-size:13px" class="gold">Works today</b><div style="font-size:12px;line-height:1.5;margin-top:3px">Offline dictionary · search and translation · AI chat from the dictionary · lessons and quizzes · favourites and progress · community suggestions · consented recording</div><b style="font-size:13px;color:#F6D37A;display:block;margin-top:6px">Not built yet</b><div style="font-size:12px;line-height:1.5;margin-top:3px">Text-to-speech and voice recognition for Konso · notifications · cloud sync · premium plans</div></div>
<div class="m" style="margin-top:8px;font-size:11.5px">Source: English – Afaa Xonso – Amharic School Dictionary (2022), Borale Matewos. Version 0.6.0 · by Chare Tech</div><div style="margin-top:10px">{btn('Contact Us','g','mail')}</div>''', 'more')

def main():
    only = sys.argv[1:]
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 780}, device_scale_factor=3)
        for k, body in S.items():
            if only and not any(o in k for o in only): continue
            pg.set_content(f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'); pg.wait_for_timeout(120)
            pg.screenshot(path=f'{OUT}/{k}.png'); print(k)
        b.close()
if __name__ == '__main__': main()
