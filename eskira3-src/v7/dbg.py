from s import *
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);g=c.new_page();g.goto(f'http://127.0.0.1:{port}/');g.wait_for_timeout(1500);g.tap('.mpz')
    J="[...document.querySelectorAll('.mc')].map((c,k)=>k+':'+c.className+c.style.transform+Math.round(c.getBoundingClientRect().left)+'/'+Math.round(c.getBoundingClientRect().width)).filter(x=>/ v/.test(x))"
    for i in range(9):g.tap('.mnext');g.wait_for_timeout(700)
    print(g.evaluate(J),g.evaluate("document.querySelectorAll('.mc').length"));g.screenshot(path='sh/dbg.png');b.close()
