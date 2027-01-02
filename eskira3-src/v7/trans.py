# every change between two works, frame by frame
from s import *;import subprocess,sys
TAG=sys.argv[1];KS=[int(x) for x in sys.argv[2].split(',')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);F=[]
    g=b.new_context(viewport={'width':1440,'height':860}).new_page();g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1500);Y=[]
    for k in(0,1):g.evaluate(f"document.querySelectorAll('.chips button')[{k}].click()");g.wait_for_timeout(3000);Y.append(g.evaluate('scrollY'))
    st=Y[1]-Y[0]
    for k in KS:
        for f in(.2,.35,.5,.65,.8):
            g.evaluate(f"scrollTo({{top:{Y[0]+st*(k+f)},behavior:'instant'}})");g.wait_for_timeout(380);n=f'sh/tr{TAG}{k}_{f}.png';g.screenshot(path=n);F.append(n)
    print('T',Y);b.close()
subprocess.run(['montage',*F,'-tile','5x','-geometry','500x+4+4',f'TR{TAG}.png'])
