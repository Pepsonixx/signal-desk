from s import *;import subprocess
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    for w,h in((390,664),(430,800),(360,560),(740,360)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1500)
        def sh(n):f=f'sh/r{w}{n}.png';g.screenshot(path=f);F.append(f)
        sh('h');g.evaluate("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(300);g.tap('.mpz')
        for i in(1,4,5):
            while g.evaluate("[...document.querySelectorAll('.mc')].findIndex(c=>c.classList.contains('on'))")!=i:g.evaluate("document.querySelector('.mnext').click()")
            g.wait_for_timeout(900);sh(i)
        g.evaluate("document.querySelector('.con').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(1000)
        g.tap('.ck label:nth-of-type(2)');g.wait_for_timeout(300);sh('c');print(w,g.evaluate('document.documentElement.scrollWidth'),er)
    subprocess.run(['montage',*F,'-tile','5x','-geometry','390x560>+4+4','H.png']);b.close()
