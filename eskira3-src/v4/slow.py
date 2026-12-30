exec(open('t.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for root,name in (('','nova'),):
        for k in (4,6):
            c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=3);g=c.new_page();cd=c.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':k})
            g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(4000)
            g.touchscreen.tap(195,300)
            idle=g.evaluate("()=>new Promise(r=>{let n=0,t0=performance.now(),m=0,l=t0;const k=t=>{n++;m=Math.max(m,t-l);l=t;t-t0>1200?r([Math.round(n/(t-t0)*1000),Math.round(m)]):requestAnimationFrame(k)};requestAnimationFrame(k)})")
            print(name,'cpu/',k,'pretisk',idle,'scroll',g.evaluate(FPS));c.close()
    c=b.new_context(viewport={'width':1200,'height':630});g=c.new_page();g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(4200);g.screenshot(path='site/img/og.jpg',type='jpeg',quality=86)
    c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');g=c.new_page();g.goto(f'http://127.0.0.1:{port}/m/#kontakt');g.wait_for_timeout(1500);print(g.url, g.evaluate('scrollY'));b.close()
