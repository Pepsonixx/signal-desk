from s import *;import subprocess
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:er.append(r.url) if r.status>399 else 0);cd=c.new_cdp_session(g)
    def sh(n):g.screenshot(path=f'sh/h{n}.png');F.append(f'sh/h{n}.png')
    def sw(x0,y0,x1,y1,n=5,w=700):
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
        for i in range(1,n+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/n,'y':y0+(y1-y0)*i/n}]});g.wait_for_timeout(16)
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(w)
    st=lambda:g.evaluate("[document.querySelector('.mn span').textContent,Math.round(scrollY),document.body.style.backgroundColor]")
    g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1600);sh('0');sw(200,430,120,434,w=430);sh('1');g.wait_for_timeout(1300);print('fan swipe',st())
    sw(200,650,200,80);sw(200,650,200,250);g.evaluate("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(800);sh('2')
    sw(220,400,208,401,3);print('12px swipe',st());sh('3')
    for i in range(8):
        sw(260,400,180,402);sh(str(4+i))
    print('after 8',st());sw(180,400,200,401);print('back',st());g.touchscreen.tap(195,600);g.wait_for_timeout(600);sh('a');sw(195,560,195,740);print('sheet closed',g.evaluate("!document.querySelector('.sheet').open"))
    g.evaluate("document.querySelector('.ms').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(500);g.touchscreen.tap(195,330);g.wait_for_timeout(500);sh('b');g.tap('#mm');g.wait_for_timeout(500);sh('c');g.tap('.s-menu a:nth-child(3)');g.wait_for_timeout(1600);sh('d')
    g.evaluate("document.querySelector('.cli').scrollIntoView({block:'center',behavior:'instant'})");g.wait_for_timeout(700);sh('e');sw(200,300,200,420,w=600);sh('f');g.evaluate("scrollTo({top:1e6,behavior:'instant'})");g.wait_for_timeout(1300);sh('g')
    print('sw',g.evaluate('document.documentElement.scrollWidth'),er);subprocess.run(['montage',*F,'-tile','9x','-geometry','280x+4+4','H.png']);b.close()
