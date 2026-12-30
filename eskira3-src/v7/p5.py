from s import *;import subprocess,sys
W,HH=int(sys.argv[1]),int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    c=b.new_context(viewport={'width':W,'height':HH},has_touch=True,is_mobile=True,device_scale_factor=2);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:er.append(r.url) if r.status>399 else 0)
    def sh(n):g.screenshot(path=f'sh/q{n}.png');F.append(f'sh/q{n}.png')
    g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1600);sh('h')
    g.evaluate("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");g.tap('.mpz')
    for i in range(10):g.wait_for_timeout(900);sh(i);g.tap('.mnext')
    for i,q in enumerate(('.why','.ms','.how','.cli','.con','.ppl','footer')):g.evaluate(f"document.querySelector('{q}').scrollIntoView({{behavior:'instant'}})");g.wait_for_timeout(1100);sh('s%d'%i)
    print(g.evaluate('document.documentElement.scrollWidth'),er);subprocess.run(['montage',*F,'-tile','9x','-geometry','300x+4+4','H.png']);b.close()
