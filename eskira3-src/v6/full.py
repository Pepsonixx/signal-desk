from s import *
PF="(px)=>new Promise(r=>{let n=0,m=0,t0=performance.now(),l=t0,b=0;const y0=scrollY;const k=t=>{n++;const d=t-l;m=Math.max(m,d);if(d>25)b++;l=t;scrollTo({top:y0+(t-t0)*px,behavior:'instant'});scrollY+innerHeight>=document.body.scrollHeight-4||t-t0>9000?r([Math.round(n/(t-t0)*1000),Math.round(m),b]):requestAnimationFrame(k)};requestAnimationFrame(k)})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def new(w,h,mob,dpr=1,**k):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=dpr,**k);c.grant_permissions(['clipboard-read','clipboard-write']);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('response',lambda r:e.append(r.url) if r.status>399 else 0);sz=[0];g.on('response',lambda r:sz.__setitem__(0,sz[0]+int(r.headers.get('content-length',0) or 0)));g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(3000);return c,g,e,sz
    for w,h,mob,d,thr in((1440,860,False,1,1),(1920,1080,False,1,1),(1366,680,False,1,4),(390,844,True,3,1),(390,844,True,3,4),(360,640,True,2,4),(320,568,True,2,1),(820,1180,True,2,1),(844,390,True,2,1),(1180,820,True,2,1)):
        c,g,e,sz=new(w,h,mob,d);first=sz[0];cd=c.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':thr});r=g.evaluate(PF,1.9);cd.send('Emulation.setCPUThrottlingRate',{'rate':1})
        g.wait_for_timeout(500);print(w,h,'cpu/',thr,'fps,max ms,slow',r,'MB',round(first/1e6,2),round(sz[0]/1e6,2),'sw',g.evaluate('document.documentElement.scrollWidth'),e)
        if (w,h) in((360,640),(320,568),(820,1180),(844,390),(1366,680),(1920,1080),(1180,820)):
            M=g.evaluate("({s:document.querySelector('.show').offsetHeight,v:document.querySelector('.serv').offsetHeight,h:innerHeight,H:document.body.scrollHeight})");T=M['s']-M['h'];dk=w>=900
            for i,y in enumerate([0,(980+780) if dk else M['h']*(.95+.62),(980+780*4) if dk else M['h']*(.95+.62*8),M['s']+(430*3 if dk else M['h']*.48*3),M['H']]):
                g.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})");g.wait_for_timeout(600);g.screenshot(path=f'sh/x{w}_{i}.png')
        c.close()
    # desktop input
    c,g,e,_=new(1440,860,False)
    for i in range(16):g.mouse.move(700,400);g.mouse.wheel(0,120);g.wait_for_timeout(60)
    g.wait_for_timeout(1200);cur=lambda:g.evaluate("[...document.querySelectorAll('.chips button')].findIndex(b=>b.getAttribute('aria-current'))");print('wheel ->',cur(),g.evaluate('scrollY'))
    g.click('.chips button:nth-child(6)');g.wait_for_timeout(1900);print('chip 6 ->',cur());g.keyboard.press('ArrowRight');g.wait_for_timeout(1700);print('arrow ->',cur())
    g.mouse.move(900,300);g.mouse.down();g.mouse.move(300,300,steps=14);g.mouse.up();g.wait_for_timeout(1700);print('drag left ->',cur())
    g.click('.chips button:nth-child(1)');g.wait_for_timeout(2000);t0=g.evaluate("document.querySelector('.cube').style.transform");y=g.evaluate('scrollY');g.mouse.move(700,430);g.mouse.down();g.mouse.move(860,430,steps=8);g.mouse.up();g.wait_for_timeout(700);print('cube',t0,'->',g.evaluate("document.querySelector('.cube').style.transform"),'page moved',g.evaluate('scrollY')-y)
    g.evaluate("document.querySelector('header .ln').click()");g.wait_for_timeout(2200);print('kontakt ->',g.evaluate("Math.round(document.querySelector('.con').getBoundingClientRect().top)"));g.click('.mail');g.wait_for_timeout(300);print('copy',g.evaluate("document.querySelector('.mail').classList.contains('ok')"))
    g.set_viewport_size({'width':800,'height':1000});g.wait_for_timeout(500);g.set_viewport_size({'width':1300,'height':760});g.evaluate("scrollTo(0,3320)");g.wait_for_timeout(900);g.screenshot(path='sh/resize.png');print(e);c.close()
    # phone touch
    c,g,e,_=new(390,664,True,2);cd=c.new_cdp_session(g)
    st=lambda:g.evaluate("({y:Math.round(scrollY),card:[...document.querySelectorAll('.chips button')].findIndex(b=>b.getAttribute('aria-current')),page:document.body.style.backgroundColor,dock:document.querySelector('.dock').classList.contains('on')})")
    def sw(x0,y0,x1,y1,n=8,w=900,mid=None):
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
        for i in range(1,n+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/n,'y':y0+(y1-y0)*i/n}]});g.wait_for_timeout(14)
        if mid:g.screenshot(path=mid)
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(w)
    print('start',st());g.touchscreen.tap(200,330);g.wait_for_timeout(1500);print('tap fan',st());g.screenshot(path='sh/k0.png')
    for i in range(3):sw(200,560,200,300);print('swipe up',st())
    sw(330,300,90,306,mid='sh/k1.png');print('swipe left',st());sw(330,300,90,306);print('swipe left',st());sw(60,300,300,306);print('swipe right',st())
    g.touchscreen.tap(195,260);g.wait_for_timeout(130);g.screenshot(path='sh/k2.png');g.wait_for_timeout(800);print('tap card',st())
    g.touchscreen.tap(360,75);g.wait_for_timeout(1500);print('tap last strip',st())
    g.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})");g.wait_for_timeout(700);print('end',st());y=g.evaluate("document.querySelector('.con .tel').getBoundingClientRect().top");g.evaluate("scrollBy(0,-900)");g.wait_for_timeout(700);g.screenshot(path='sh/k3.png');print(e);c.close()
    c,g,e,_=new(1440,860,False);g.mouse.move(700,300);g.wait_for_timeout(500);g.screenshot(path='sh/k4.png');g.mouse.move(690,810);g.wait_for_timeout(260);g.screenshot(path='sh/k5.png');g.keyboard.press('ArrowRight');g.wait_for_timeout(1800);g.mouse.move(300,300);g.wait_for_timeout(500);g.screenshot(path='sh/k6.png');print('tag',g.evaluate("document.querySelector('.tag').textContent"));g.mouse.move(700,430);g.wait_for_timeout(300);print('tag',g.evaluate("document.querySelector('.tag').textContent"),e);c.close()
    c,g,e,_=new(390,844,False,1,reduced_motion='reduce');g.screenshot(path='sh/calm.png',full_page=True);print('calm',g.evaluate("[document.body.scrollHeight,document.documentElement.scrollWidth]"),e);c.close()
    c,g,e,_=new(390,844,False,1,java_script_enabled=False) if False else (None,)*4
    b.close()
