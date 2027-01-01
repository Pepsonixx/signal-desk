# every portfolio slide at rest, to compare them side by side
from s import *;import subprocess,sys
W,H=int(sys.argv[1]),int(sys.argv[2]);ph=W<900
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    g=b.new_context(viewport={'width':W,'height':H},has_touch=ph,is_mobile=ph,device_scale_factor=2 if ph else 1).new_page();g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1500)
    if ph:g.evaluate("document.querySelector('.mpz').click();scrollTo({top:document.querySelector('.mw').getBoundingClientRect().top+scrollY-54,behavior:'instant'})");g.wait_for_timeout(5500)
    for k in range(11):
        if ph:
            if k:g.evaluate("document.querySelector('.mnext').click()");g.wait_for_timeout(1300)
        else:g.evaluate(f"document.querySelectorAll('.chips button')[{k}].click()");g.wait_for_timeout(3300)
        f=f'sh/al{W}_{k:02}.png';g.screenshot(path=f);F.append(f)
        if not ph:print('T',k,g.evaluate("""(k)=>{const s=document.querySelectorAll('.sl')[k],H=innerHeight,W=innerWidth,r=e=>{const b=e.getBoundingClientRect();return [b.left/W*100,b.top/H*100,b.right/W*100,b.bottom/H*100].map(Math.round)};return [s.querySelector('h3').getAttribute('aria-label'),'title',[...s.querySelectorAll('h3>span')].map(r).join(' | '),'fs',Math.round(parseFloat(getComputedStyle(s.querySelector('h3')).fontSize)/H*100)+'vh']}""",k))
    b.close()
subprocess.run(['montage',*F,'-tile','3x' if not ph else '6x','-geometry','760x+6+6' if not ph else '360x+6+6',f'ALL{W}.png'])
