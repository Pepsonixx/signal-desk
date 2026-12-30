from s import *;import subprocess
o=shoot('p',320,568,True,lambda M:[M['s'],M['s']+568*.48*1.5],2)+shoot('q',360,640,True,lambda M:[M['s']],2);subprocess.run(['montage',*o,'-tile','4x','-geometry','x600+4+4','P.png'])
o=shoot('l',844,390,True,lambda M:[390*(.95+.62),M['s'],M['s']+390*.48*3]);
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':1200,'height':800},reduced_motion='reduce');g=c.new_page();g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(800);g.evaluate("document.querySelector('.sl0').scrollIntoView()");g.wait_for_timeout(500);g.screenshot(path='sh/calm2.png');b.close()
subprocess.run(['montage',*o,'sh/calm2.png','-tile','4x','-geometry','520x+4+4','Q.png']);subprocess.run(['convert','P.png','Q.png','-append','PQ.png'])
