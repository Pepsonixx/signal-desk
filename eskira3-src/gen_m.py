src=open('gen.py').read(); exec(src)   # same content as the desktop page
RED_PC='''<script>(function(){var c=matchMedia('(pointer: coarse)').matches,s=Math.min(screen.width,screen.height);if(c&&s<700&&!/pc/.test(location.search))location.replace('m/'+location.hash)})()</script>'''
RED_M='''<script>(function(){if(!matchMedia('(pointer: coarse)').matches&&innerWidth>900&&!/m/.test(location.search))location.replace('../'+location.hash)})()</script>'''
LOGO2=('<p class="stl" data-en="Logos from our workshop. Throw them around.">Loga z naší dílny. Klidně s nimi házejte.</p>')
d=html.replace('<title>',RED_PC+'\n<title>',1).replace('<footer class="front">',f'<div class="stk front" aria-hidden="true">{LOGO2}</div>\n<footer class="front">')
open('site/index.html','w').write(d)
def lg(cls=''): return f'<svg class="{cls}" viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" style="--i:{i-2.5}"/>' for i,c in enumerate(fc))+'</svg>'
mw=''.join(f'''<article class="wk{' on' if i==0 else ''}" data-bg="{w[5]}"><h3 data-en="{esc(w[1])}">{esc(w[0])}</h3><p class="cl">{w[2]}</p>{t('p',w[3],w[4])}<img class="fb" src="img/w{i}.webp" alt="{esc(w[0])}" loading="lazy" width="784" height="700"></article>''' for i,w in enumerate(W))
seg=''.join(f'<button type="button" aria-label="{esc(w[0])}"></button>' for w in W)
col=lambda i:f"--c:{fc[i]};--t:{'#0B1D3A' if i<2 else '#fff'};--i:{i}"
ms=''.join(f'''<article class="sm{' on' if i==0 else ''}">{t('h3',s[0],s[1])}{t('p',s[2],s[3])}</article>''' for i,s in enumerate(SV))
lt=''.join(f'''<button type="button" style="{col(i)}" aria-label="{esc(s[0])}"{' class="on"' if i==0 else ''}>{'ESKIRA'[i]}</button>''' for i,s in enumerate(SV))
fan=''.join(f'''<a href="#{s[0]}" style="{col(i)}"><i aria-hidden="true">{'ESKIRA'[i]}</i>{t('span',s[1],s[2])}</a>''' for i,s in enumerate(SEC))
tel='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h3l2 5-2.500 1.800a12 12 0 0 0 5.700 5.700L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
form=html[html.index('<form id="form"'):html.index('</aside>')+8]
six=html[html.index('<h2 class="front six">'):html.index('</h2>',html.index('<h2 class="front six">'))+5]
web=html[html.index('<div class="back web">'):html.index('</section>',html.index('<div class="back web">'))]
mob=f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{RED_M}
<title>ESKIRA, grafický ateliér a tisk v Praze</title>
<meta name="description" content="Rodinný grafický ateliér z Prahy. Obaly, knihy, časopisy a loga od návrhu až po tisk.">
<link rel="canonical" href="https://pepsonixxx.neocities.org/eskira3/">
<meta property="og:title" content="ESKIRA, od návrhu až po tisk"><meta property="og:image" content="https://pepsonixxx.neocities.org/eskira3/img/og.jpg">
<meta name="theme-color" content="#F3F5F4">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="preload" href="../fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../fonts/any-x.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
</head>
<body>
<canvas id="bg" aria-hidden="true"></canvas>
<canvas id="gl" aria-hidden="true"></canvas>
<div id="load" aria-hidden="true">{lg('ld')}</div>
<div id="prog" aria-hidden="true"><i></i></div>
<a class="logo" href="#uvod" aria-label="ESKIRA, na začátek">{lg()}<span>ESKIRA</span></a>
<main>
<section id="uvod" data-bg="#F3F5F4"><div class="pin dial"><p id="hint" aria-hidden="true"><svg viewBox="0 0 60 26"><path d="M4 20C14 4 46 4 56 20M4 20l1-9M4 20l9-2M56 20l-1-9M56 20l-9-2"/></svg><span data-en="Spin the deck">Zatočte balíčkem</span></p>
<div class="hc"><h1><span class="l"><span class="w" data-en="From design">Od návrhu</span></span> <span class="l"><span class="w" data-en="to print">až po tisk</span></span></h1>{t('p',*VAL)}<a class="btn" href="#kontakt" data-en="Get a quote">Chci nabídku</a></div></div></section>
<section id="atelier" data-bg="#0B1D3A"><h2 class="sr" data-en="The studio">Ateliér</h2>{web}</section>
<section id="prace" data-bg="{W[0][5]}"><div class="pin swipe"><h2 class="sr" data-en="Our work">Práce</h2><div class="wks">{mw}</div><div class="seg" role="group" aria-label="Projekty">{seg}</div><p class="cr">Foto: Vít Mádr</p></div></section>
<section id="obal" data-bg="#FF6B4A"><div class="pin">{six}<div class="bx">{t('p','Skutečná tisková data čaje Vůně zimy. Posouváním arch vytisknete a složíte. Hotovou krabičkou zatočte prstem.','The real print file of the Vůně zimy tea. Scroll to print and fold it, then spin the box with your finger.')}<img class="fb" src="../img/box.webp" alt="Krabička čaje Vůně zimy" loading="lazy" width="900" height="782"></div></div></section>
<section id="sluzby" data-bg="#F3F5F4"><div class="pin swipe"><h2 class="sr" data-en="What we do">Co umíme</h2><div class="svw"><div class="lt" role="group" aria-label="Služby">{lt}</div><div class="sms">{ms}</div></div></div></section>
<section id="klienti" data-bg="#FFE14D"><div class="pin"><h2 class="ch"><span data-en="Who we work for">Pro koho pracujeme</span></h2><ul class="sr">{''.join(f'<li>{esc(c)}</li>' for c in CL)}</ul></div></section>
<section id="kontakt" data-bg="#F3F5F4"><div class="kt"><h2 class="rv"><span data-en="What shall we print next?">Co tiskneme příště?</span></h2>
{form}</div>
<div class="stk" aria-hidden="true">{LOGO2}</div>
<footer><p>ESKIRA s.r.o.<br>IČ 27115682, DIČ CZ27115682<br>C 97410, Městský soud v Praze</p></footer></section>
</main>
<div id="bar"><a class="btn" href="#kontakt" data-en="Get a quote">Chci nabídku</a><a class="call" href="tel:+420284681628" aria-label="Zavolat +420 284 681 628">{tel}</a></div>
<div id="fan" hidden><div class="ops"><button type="button" id="snd" aria-pressed="false" data-en="Sound">Zvuk</button><button type="button" id="tilt" aria-pressed="false" data-en="Tilt" hidden>Náklon</button><button type="button" id="lang" aria-label="Switch to English">EN</button></div><nav aria-label="Sekce">{fan}</nav></div>
<button type="button" id="fab" aria-expanded="false" aria-controls="fan" aria-label="Menu">{lg()}</button>
<div id="turn"><span data-en="Turn your phone upright">Otočte telefon na výšku</span></div>
<script>window.CHIPS={json.dumps([[w[0],w[2]] for w in W[:8]],ensure_ascii=False)};window.ROWS={json.dumps(rows,ensure_ascii=False)}</script>
<script src="app.js" defer></script>
</body>
</html>'''
open('site/m/index.html','w').write(mob)
