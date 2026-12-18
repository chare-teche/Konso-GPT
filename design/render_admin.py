"""Renders admin-panel design previews by loading backend/app/admin.html with a mocked API (sample data, no server needed)."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
MOCK = """
const J=(o)=>new Response(JSON.stringify(o),{status:200,headers:{'Content-Type':'application/json'}});
const sig=[1,0,2,1,3,2,4,2,5,3,2,6,4,5].map((c,i)=>({date:'2026-12-'+String(5+i).padStart(2,'0'),count:c}));
const R={'/auth/login':{token:'t',email:'admin@example.org',role:'admin'},
'/admin/stats':{signups_14d:sig,users_total:48,users_active_7d:21,users_new_7d:12,users_suspended:1,ai_requests:{total:310,last_7d:96},translations:{total:520,last_7d:140},dictionary_searches:{total:2210,last_7d:610},pending:{contributions:4,reviews:7,audio:2},dictionary_entries:3411,roles:{user:45,reviewer:2,admin:1},security:{secret_key_from_env:true,admin_token_set:false,login_rate_limit:'10 attempts per 5 minutes per address',https:'terminate TLS in a reverse proxy'},health:{database:'ok',llm_configured:false,audio_dir_writable:true}},
'/admin/audit':[{at:'2026-12-18T09:12:00',actor:'admin@example.org',action:'contribution_approved',target:'contribution:12'},{at:'2026-12-18T08:40:00',actor:'admin@example.org',action:'set_role',target:'user:7=reviewer'},{at:'2026-12-17T17:05:00',actor:'sam@example.org',action:'audio_upload',target:'audio:3'}],
'/admin/users':[{id:1,email:'admin@example.org',role:'admin',active:true,last_login:'2026-12-18T09:00:00'},{id:7,email:'sam@example.org',role:'reviewer',active:true,last_login:'2026-12-17T17:00:00'},{id:9,email:'lea@example.org',role:'user',active:false,last_login:null}],
'/admin/settings':{llm_enabled:true,llm_model:'',llm_system_prompt:'',llm_daily_limit:200,provider_key_configured:true,default_model:'claude-sonnet-5-5',llm_calls_24h:37},
'/admin/dictionary':{total:3411,results:[{id:'a',english:'name',part_of_speech:'m',afaa_xonso:'maxxa',amharic:'ስም',dialect:'Karatte',page:93,verification_status:'NEEDS_REVIEW'},{id:'b',english:'thank you',part_of_speech:'',afaa_xonso:'kalataysatta',amharic:'አመሰግናለሁ',dialect:'Karatte',page:145,verification_status:'NEEDS_REVIEW'}]},
'/contributions':[{id:3,kind:'word',english:'hello',afaa_xonso:'',amharic:'',dialect:'Karatte',note:'Requested from chat',status:'PENDING'}]};
window.fetch=async(u)=>{const k=String(u).split('?')[0];return J(R[k]??[])};
"""
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for name, vp, steps in [('admin-overview', (1440, 900), []), ('admin-ai-configuration', (1440, 900), ['AI configuration']), ('admin-users', (1440, 900), ['Users']), ('admin-mobile', (390, 844), [])]:
        pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=2 if vp[0] > 800 else 3)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.route('**/admin/logo.png', lambda r: r.fulfill(path='backend/app/static/admin-logo.png')); pg.route('**/favicon.ico', lambda r: r.fulfill(path='backend/app/static/favicon.png'))
        pg.add_init_script(MOCK); pg.goto('file://' + str(Path('backend/app/admin.html').resolve()))
        pg.fill('#e', 'admin@example.org'); pg.fill('#p', 'x'); pg.click('#go'); pg.wait_for_selector('#app:not([hidden])')
        for s in steps: pg.click(f'#nav button:text-is("{s}")'); pg.wait_for_timeout(250)
        pg.wait_for_timeout(300); pg.screenshot(path=f'design/admin/{name}.png'); pg.close()
    b.close(); print('JS errors:', [e for e in errs if 'logo.png' not in e and 'favicon' not in e] or 'none')
