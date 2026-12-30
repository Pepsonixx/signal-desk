import sys;exec(open('t.py').read().split('with sync_playwright')[0])
def shoot(name,w,h,mob,ys,dpr=1,**k):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=dpr,**k);g=c.new_page();er=[]
        g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:er.append(r.url) if r.status>399 else 0);g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(3300)
        M=g.evaluate("({H:document.body.scrollHeight,s:document.querySelector('.show').offsetHeight,v:document.querySelector('.serv').offsetHeight,h:innerHeight,sw:document.documentElement.scrollWidth})");print(name,M,er)
        out=[]
        for i,y in enumerate(ys(M)):
            g.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})");g.wait_for_timeout(700);f=f'sh/{name}_{i:02d}.png';g.screenshot(path=f);out.append(f)
        b.close();return out
