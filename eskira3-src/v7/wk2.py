exec(open('wkb.py').read())
try:
    F=[];d=drv(400,700)
    def s(n,w=.9):time.sleep(w);d.save_screenshot(f'sh/W{n}.png');F.append(f'sh/W{n}.png')
    J=d.execute_script;cur="return [...document.querySelectorAll('.mc')].findIndex(c=>c.classList.contains('on'))"
    s(0,.2);J("document.querySelector('.riv').click()");s(1,.55);s(2,1.3);J("document.querySelector('.dock a:nth-child(2)').click()");s('c',.3);s('c2',.55);s('c3',1.5);J("document.querySelector('.dnext').click()");s('c4',.25);s('c5',.8);J("scrollTo({top:0,behavior:'instant'})")
    J("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");s(3,1);a=J(cur);time.sleep(4);print('auto',a,J(cur));J("document.querySelector('.mpz').click()")
    for k in(1,4,5,9):
        while J(cur)!=k:J("document.querySelector('.mnext').click()")
        s(10+k,1.1)
    J("document.querySelector('.mdet').click()");s('s',.7);J("document.querySelector('.sx').click()");time.sleep(.5)
    for q in('.why','.how','.cli','.con'):J(f"document.querySelector('{q}').scrollIntoView({{behavior:'instant'}})");s(q[1:],1.1)
    print(J("return [document.documentElement.scrollWidth,innerWidth]"));d.quit()
    subprocess.run(['montage',*F,'-tile','7x','-geometry','330x+4+4','W.png'])
finally:xv.terminate()
