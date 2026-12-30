exec(open('wkb.py').read())
try:
    F=[]
    d=drv(400,760)
    def s(n,w=.9):time.sleep(w);d.save_screenshot(f'sh/W{n}.png');F.append(f'sh/W{n}.png')
    s(0,.2);d.execute_script("document.querySelector('.fan').click()");s(1,.45);s(2,1.3)
    d.execute_script("document.querySelector('.mw').scrollIntoView({behavior:'instant'})");s(3);C="document.querySelectorAll('.mc')[%d].click()"
    for k in(1,5,6):d.execute_script(C%k);s(3+k,.9)
    d.execute_script(C%6);s('s',.6);d.execute_script("document.querySelector('.sx').click()");time.sleep(.5);d.execute_script("document.querySelector('.cli').scrollIntoView({block:'center',behavior:'instant'})");s('t');a=d.execute_script("return getComputedStyle(document.querySelector('.tr')).transform");time.sleep(.5);print(a,d.execute_script("return [getComputedStyle(document.querySelector('.tr')).transform,document.body.style.backgroundColor,document.title]"));d.quit()
    subprocess.run(['montage',*F,'-tile','10x','-geometry','250x+4+4','W.png'])
finally:xv.terminate()
