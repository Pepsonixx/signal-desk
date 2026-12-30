import subprocess,time,json,sys,os,http.server,threading,functools,socketserver,base64
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(socketserver.ThreadingTCPServer):daemon_threads=True
sv=T(('127.0.0.1',0),functools.partial(Q,directory='site'));threading.Thread(target=sv.serve_forever,daemon=True).start();port=sv.server_address[1]
xv=subprocess.Popen(['Xvfb',':77','-screen','0','1600x1100x24'],stderr=subprocess.DEVNULL);time.sleep(1.5);os.environ.update(DISPLAY=':77',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1')
def drv(w,h):
    o=Options();o.binary_location='/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation');d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'));d.set_window_rect(0,0,w,h);d.get(f'http://127.0.0.1:{port}/');time.sleep(3.5)
    iw,ih=d.execute_script('return [innerWidth,innerHeight]');d.set_window_rect(0,0,w+(w-iw),h+(h-ih));time.sleep(1);return d
try:
    d=drv(390,700);print(d.capabilities.get('browserName'),d.capabilities.get('browserVersion'),d.execute_script('return [innerWidth,innerHeight,document.documentElement.scrollWidth,CSS.supports("scroll-snap-type","y proximity"),CSS.supports("transition-timing-function","linear(0,1)")]'))
    def go(y,n,wait=1.1):
        d.execute_script(f'scrollTo({{top:{y},behavior:"instant"}})');time.sleep(wait);d.save_screenshot(f'sh/{n}.png');return d.execute_script('return [Math.round(scrollY),getComputedStyle(document.body).backgroundColor,getComputedStyle(document.documentElement).backgroundColor,document.querySelector("meta[name=theme-color]").content]')
    M=d.execute_script("return {H:document.body.scrollHeight,s:document.querySelector('.show').offsetHeight,v:document.querySelector('.serv').offsetHeight,h:innerHeight}");h=M['h'];HL=.95*h;t=.62*h;F=[]
    for i,y in enumerate([0,HL,HL+t,HL+t*2,HL+t*5,HL+6*t,HL+9*t,M['s']+h*.48,M['s']+h*.48*2.5,M['s']+M['v']-150,M['H']-h-500,M['H']]):
        print(i,go(y,f'w{i:02d}'));F.append(f'sh/w{i:02d}.png')
    print('fps',d.execute_async_script("const cb=arguments[0];scrollTo({top:0,behavior:'instant'});document.documentElement.classList.remove('deck');let n=0,t0=performance.now(),l=t0,m=0;const k=t=>{n++;m=Math.max(m,t-l);l=t;scrollTo({top:(t-t0)*1.6,behavior:'instant'});t-t0>4000?cb([Math.round(n/(t-t0)*1000),Math.round(m)]):requestAnimationFrame(k)};requestAnimationFrame(k)"))
    subprocess.run(['montage',*F,'-tile','12x','-geometry','210x+4+4','W1.png']);d.quit()
    d=drv(1280,800);M=d.execute_script("return {H:document.body.scrollHeight,s:document.querySelector('.show').offsetHeight,v:document.querySelector('.serv').offsetHeight,h:innerHeight}");F=[]
    for i,y in enumerate([0,330,620,980,980+780*.5,980+780*2,980+780*5,980+780*5.4,M['s']+430*2.4,M['H']-1500]):
        print(i,go(y,f'v{i:02d}',1.6));F.append(f'sh/v{i:02d}.png')
    subprocess.run(['montage',*F,'-tile','5x','-geometry','480x+4+4','W2.png']);d.quit()
finally:xv.terminate()
