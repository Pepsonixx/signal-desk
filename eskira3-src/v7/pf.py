from s import *;import subprocess
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,mob,d,thr in((390,760,True,3,6),(360,640,True,3,6),(820,1180,True,2,4),(1440,860,False,1,1)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=d);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));sz=[0];g.on('response',lambda r:sz.__setitem__(0,sz[0]+int(r.headers.get('content-length',0) or 0)));g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(2500);mb=sz[0];cd=c.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':thr});cd.send('Performance.enable');m0={x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']}
        r=g.evaluate("()=>new Promise(r=>{let n=0,m=0,t0=performance.now(),l=t0,b=0;const k=t=>{n++;const d=t-l;m=Math.max(m,d);if(d>25)b++;l=t;scrollTo({top:(t-t0)*1.6,behavior:'instant'});t-t0>4000?r([Math.round(n/(t-t0)*1000),Math.round(m),b]):requestAnimationFrame(k)};requestAnimationFrame(k)})")
        m1={x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']};print(w,h,'cpu/',thr,'scroll',r,'script ms/s',round((m1['ScriptDuration']-m0['ScriptDuration'])*250),'layout',round((m1['LayoutDuration']+m1['RecalcStyleDuration']-m0['LayoutDuration']-m0['RecalcStyleDuration'])*250),'first MB',round(mb/1e6,2),'sw',g.evaluate('document.documentElement.scrollWidth'),er)
        if w<1000:
            g.evaluate("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");g.wait_for_timeout(400)
            print('   swipe',g.evaluate("()=>new Promise(r=>{let n=0,m=0,t0=performance.now(),l=t0;const C=document.querySelectorAll('.mc');let q=0;const iv=setInterval(()=>{q++;const e=C[0];document.querySelector('.mnext').click()},450);const k=t=>{n++;m=Math.max(m,t-l);l=t;t-t0>4000?(clearInterval(iv),r([Math.round(n/(t-t0)*1000),Math.round(m)])):requestAnimationFrame(k)};requestAnimationFrame(k)})"));g.wait_for_timeout(500);g.screenshot(path=f'sh/i{w}.png')
        c.close()
    b.close()
