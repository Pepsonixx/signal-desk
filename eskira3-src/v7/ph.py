from s import *;import subprocess
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    c=b.new_context(viewport={'width':390,'height':664},has_touch=True,is_mobile=True,device_scale_factor=2);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:er.append(r.url) if r.status>399 else 0);cd=c.new_cdp_session(g)
    def sh(n):g.screenshot(path=f'sh/h{n}.png');F.append(f'sh/h{n}.png')
    def T(t,x=0,y=0):cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
    def sw(x0,y0,x1,y1,n=5,w=700):
        T('touchStart',x0,y0)
        for i in range(1,n+1):T('touchMove',x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);g.wait_for_timeout(16)
        T('touchEnd');g.wait_for_timeout(w)
    st=lambda:g.evaluate("[[...document.querySelectorAll('.mc')].findIndex(c=>c.classList.contains('on')),document.querySelector('.mw').className,Math.round(scrollY),getComputedStyle(document.body).backgroundColor]")
    g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1700);sw(200,430,120,434,w=250);sh('1');g.wait_for_timeout(120);sh('2');g.wait_for_timeout(1300);sh('3');print('hero after swipe',g.evaluate("document.querySelector('.hero').style.background"),st())
    sw(200,500,200,140,w=100);sh('4');g.wait_for_timeout(2500);g.evaluate("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(300);print('start',st());g.wait_for_timeout(3700);print('after 4 s alone',st());g.wait_for_timeout(3600);print('after 7.6 s',st())
    sw(220,300,209,301,3,60);sh('5');g.wait_for_timeout(500);print('11px swipe',st());g.touchscreen.tap(330,300);g.wait_for_timeout(500);print('tap right',st());g.touchscreen.tap(50,300);g.wait_for_timeout(500);print('tap left',st())
    T('touchStart',200,300);g.wait_for_timeout(4500);print('held 4.5 s',st());T('touchEnd');g.wait_for_timeout(200);print('released',st())
    g.tap('.mdet');g.wait_for_timeout(500);sh('6');g.wait_for_timeout(4000);print('sheet open',st());sw(195,560,195,660);print('sheet closed',g.evaluate("!document.querySelector('.sheet').open"),st())
    g.tap('.dock a:nth-child(3)');g.wait_for_timeout(1300);sh('7');print('dock O nas',st(),g.evaluate("[...document.querySelectorAll('.dock a')].map(a=>a.getAttribute('aria-current'))"))
    g.tap('.dock a:nth-child(5)');g.wait_for_timeout(1500);sh('8');print('sw',g.evaluate('document.documentElement.scrollWidth'),er)
    small=g.evaluate("[...document.querySelectorAll('a,button,.ck label')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44)}).map(e=>e.className+e.textContent.slice(0,20)+Math.round(e.getBoundingClientRect().height))");print('small targets',small)
    subprocess.run(['montage',*F,'-tile','8x','-geometry','300x+4+4','H.png']);b.close()
