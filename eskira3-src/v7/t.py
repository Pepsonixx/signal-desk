import http.server,threading,functools,socketserver
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s_=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory='site'));threading.Thread(target=s_.serve_forever,daemon=True).start();port=s_.server_address[1]
OV="(()=>{const W=innerWidth,b=[];document.querySelectorAll('h1,h2,p,a,button,summary,li,figcaption').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>W+1))b.push(e.tagName+e.className+Math.round(r.right))});return [document.documentElement.scrollWidth,b]})()"
FPS="()=>new Promise(r=>{let n=0,t0=performance.now(),m=0,l=t0;const y=scrollY;const k=(t)=>{n++;m=Math.max(m,t-l);l=t;scrollTo({top:y+(t-t0)*1.4,behavior:'instant'});t-t0>3000?r([Math.round(n/(t-t0)*1000),Math.round(m)]):requestAnimationFrame(k)};requestAnimationFrame(k)})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,mob in((1440,860,0),(1366,700,0),(820,1180,1),(390,844,1),(360,640,1),(320,568,1),(844,390,1)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(mob),is_mobile=bool(mob),device_scale_factor=2 if mob else 1);c.grant_permissions(['clipboard-read','clipboard-write']);g=c.new_page();er=[];sz=[0]
        g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:(sz.__setitem__(0,sz[0]+int(r.headers.get('content-length',0) or 0)),er.append(r.url) if r.status>399 else 0))
        g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1500);n=f'{w}x{h}';g.screenshot(path=f'sh/{n}_1.png');g.wait_for_timeout(1700);g.screenshot(path=f'sh/{n}_2.png');first=sz[0]
        bb=g.evaluate("(()=>{const r=document.querySelector('.fan').getBoundingClientRect();return [r.x+r.width*.62,r.y+r.height*.3]})()")
        (g.touchscreen.tap if mob else g.mouse.click)(*bb);g.wait_for_timeout(1500 if w!=390 else 330);g.screenshot(path=f'sh/{n}_3.png');g.wait_for_timeout(1300)
        fps=g.evaluate(FPS);g.evaluate("scrollTo({top:0,behavior:'instant'})")
        g.evaluate("(async()=>{for(let y=0;y<document.body.scrollHeight;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}})()");g.wait_for_timeout(1500)
        g.evaluate("document.querySelector('details:nth-child(4) summary').click()");g.wait_for_timeout(700)
        cb=g.evaluate("(()=>{const e=document.querySelector('#cube');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");a=g.evaluate("document.querySelector('.cube').style.transform")
        if not mob:
            g.mouse.move(*cb);g.mouse.down();g.mouse.move(cb[0]+120,cb[1],steps=6);g.mouse.up()
        else:
            cd=c.new_cdp_session(g);cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cb[0],'y':cb[1]}]})
            for i in range(6):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cb[0]+15*i,'y':cb[1]}]});g.wait_for_timeout(16)
            cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        g.wait_for_timeout(1200);tr=g.evaluate("document.querySelector('.cube').style.transform")
        g.evaluate("document.querySelector('.mail').scrollIntoView({block:'center',behavior:'instant'})");g.click('.mail');g.wait_for_timeout(500);ok=g.evaluate("document.querySelector('.mail').classList.contains('ok')")
        print(n,'fps',fps,'prvni MB',round(first/1e6,2),'krabicka',tr[-18:],'kopie',ok,'pretok',g.evaluate(OV),er);g.wait_for_timeout(1700);g.evaluate("scrollTo({top:0,behavior:'instant'})");g.screenshot(path=f'sh/{n}_full.png',full_page=True);c.close()
    b.close()
