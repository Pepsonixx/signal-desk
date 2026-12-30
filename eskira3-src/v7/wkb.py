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
