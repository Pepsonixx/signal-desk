import re,json
src=open('/home/claude/eskira3/gen.py').read();ns={};exec(src.split("rail=''")[0].replace("open('site/favicon.svg','w').write(fav)",""),ns)
fc,WK,SV,CL=ns['fc'],ns['W'],ns['SV'],ns['CL']
z=lambda s:re.sub(r'(?<![\wÀ-ž])([kvszouaiKVSZOUAI]) ',lambda m:m[1]+'\u00a0',s).replace('&','&amp;')
L='ESKIRA'
t=lambda i:'#0B1D3A' if i<2 else '#fff'
logo='<svg viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" style="--i:{i-2.5}"/>' for i,c in enumerate(fc))+'</svg>'
face=lambda i,k:f'<span class="f {k}"><img alt="" width="1400" height="980"><b>{L[i]}</b></span>'
strips=''.join(f'<span class="s" style="--i:{i-2.5};--n:{i};--c:{fc[i]};--t:{t(i)}"><span class="fl">{face(i,"fa")}{face(i,"fb")}</span></span>' for i in range(6))
bars='<span class="bars" aria-hidden="true">'+'<i></i>'*6+'</span>'
marks='<span class="mk" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
work=''.join(f'''<li class="w{' big' if i==2 else ''}"><figure><div class="im">{marks}<div class="ph"><img src="img/w{i}.webp" srcset="img/w{i}s.webp 720w, img/w{i}.webp 1120w" sizes="(max-width:760px) 46vw, 46vw" width="1120" height="1000" loading="lazy" decoding="async" alt="{z(w[0])}, {z(w[2])}">{bars}</div></div><figcaption><strong>{z(w[0])}</strong><span>{z(w[2])}</span></figcaption></figure></li>''' for i,w in enumerate(WK))
cube=''.join(f'<img src="img/b_{n}.webp" class="c-{n}" alt="" draggable="false" loading="lazy">' for n in('front','back','left','right','lid','base'))
box=f'''<li class="w big"><figure><div class="im">{marks}<div class="ph cubewrap" id="cube" tabindex="0" role="img" aria-label="Krabička čaje Vůně zimy, dá se otáčet tažením nebo šipkami"><div class="sh"></div><div class="cube">{cube}</div>{bars}</div></div><figcaption><strong>Vůně zimy</strong><span>Megafyt Pharma. Otočte si ji.</span></figcaption></figure></li>'''
subj=['Logo nebo grafika','Digitální tisk','Ofsetový tisk','Obal nebo potisk','Časopis nebo kniha','Obraz']
sv=''.join(f'''<details name="sv" style="--c:{fc[i]};--t:{t(i)}"><summary><b aria-hidden="true">{L[i]}</b><span>{z(s[0])}</span></summary><div><p>{z(s[2])}</p><a class="ln" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat o tom</a></div></details>''' for i,s in enumerate(SV))
cl=''.join(f'<li>{z(c)}</li>' for c in CL)
ppl=''.join(f'<li><strong>{n}</strong><span>{r}</span><a class="ln" href="mailto:{m}">{m}</a></li>' for n,r,m in(('Marie Kolářová','Grafický ateliér','marie@eskira.cz'),('Alena Horáková','Grafický ateliér','horakova@eskira.cz'),('Pavel Chovanec','Výroba','pavel@eskira.cz'),('Karel Chovanec','Výroba','karel@eskira.cz')))
ld={"@context":"https://schema.org","@type":"LocalBusiness","name":"ESKIRA s.r.o.","telephone":"+420284681628","email":"marie@eskira.cz","foundingDate":"2004","address":{"@type":"PostalAddress","streetAddress":"Mirovická 1712/5","postalCode":"182 00","addressLocality":"Praha 8","addressCountry":"CZ"}}
open('site/index.html','w').write(f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ESKIRA, grafický ateliér a tisk v Praze</title>
<meta name="description" content="Rodinný grafický ateliér z Prahy. Obaly, knihy, časopisy a loga od návrhu až po tisk.">
<meta property="og:title" content="ESKIRA, od návrhu až po tisk"><meta property="og:type" content="website"><meta property="og:image" content="https://pepsonixxx.neocities.org/eskira3/img/og.jpg">
<meta name="theme-color" content="#EDF1F4">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/out.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="img/a1.webp" as="image">
<link rel="stylesheet" href="style.css?5">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<header><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><a class="ln" href="#kontakt">Kontakt</a></header>
<main>
<section class="hero" id="top"><div class="ground" aria-hidden="true"></div>
<button class="fan" type="button" aria-label="Vzorník ESKIRA, klepnutím ho přetisknete">{strips}<span class="riv" aria-hidden="true"></span></button>
<h1>Od návrhu <span>až po tisk</span></h1>
<p>{z('Rodinný grafický ateliér z Prahy. Kreslíme obaly, knihy, časopisy a loga.')}</p>
<a class="btn" href="#kontakt"><span>Napsat nám</span></a></section>
<section class="work" id="prace"><h2>Práce</h2><ul>{box}{work}</ul></section>
<section class="serv" id="sluzby"><h2>Co umíme</h2><div>{sv}</div></section>
<section class="cli"><h2>Pracujeme pro</h2><ul>{cl}</ul></section>
<section class="con" id="kontakt"><h2>Co tiskneme příště?</h2>
<div class="cta"><button class="btn mail" type="button" data-m="marie@eskira.cz"><span>marie@eskira.cz</span><span aria-hidden="true">Zkopírováno</span></button><a class="btn out" href="mailto:marie@eskira.cz?subject=Poptávka"><span>Otevřít e-mail</span></a><a class="btn out" href="tel:+420284681628"><span>+420 284 681 628</span></a></div>
<ul class="ppl">{ppl}</ul></section>
</main>
<footer><p>ESKIRA s.r.o., Mirovická 1712/5, 182 00 Praha 8<br>IČ 27115682, DIČ CZ27115682, C 97410 Městský soud v Praze</p><p>Foto produktů Vít Mádr</p></footer>
<p class="sr" role="status" id="say"></p>
<script src="app.js?5" defer></script>
</body>
</html>''')
open('site/m/index.html','w').write('<!doctype html><html lang="cs"><meta charset="utf-8"><title>ESKIRA</title><script>location.replace("../"+location.hash)</script><meta http-equiv="refresh" content="0;url=../"><a href="../">ESKIRA</a></html>')
