import re,json
src=open('/home/claude/eskira3/gen.py').read();ns={};exec(src.split("rail=''")[0].replace("open('site/favicon.svg','w').write(fav)",""),ns)
fc,WK,SV,CL=ns['fc'],ns['W'],ns['SV'],ns['CL']
z=lambda s:re.sub(r'(?<![\wÀ-ž])([kvszouaiKVSZOUAI]) ',lambda m:m[1]+'\u00a0',s).replace('&','&amp;')
L='ESKIRA'
t=lambda i:'#0B1D3A' if i<2 else '#fff'
logo='<svg viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" style="--i:{i-2.5}"/>' for i,c in enumerate(fc))+'</svg>'
import os
LY={**json.load(open('layers.json')),**json.load(open('fruit.json'))}
face=lambda i,k:f'<span class="f {k}"><img alt="" width="1400" height="980" {'src="img/a1.webp" srcset="img/m/a1.webp 820w, img/a1.webp 1400w" sizes="(max-width:760px) 390px, 1100px"' if k=="fa" else ""}><b>{L[i]}</b></span>'
strips=''.join(f'<span class="s" style="--i:{i-2.5};--n:{i};--c:{fc[i]};--t:{t(i)}"><span class="fl">{face(i,"fa")}{face(i,"fb")}</span></span>' for i in range(6))
# one layer: file, x depth, y drift, turn. Place comes from the photo itself, so the photo is whole when the slide is centred
def ly(n,d,dy=0,r=0,box=None):
    x,y,w,h=box or LY[n];return f'<img class="ly" src="img/l/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x/11.2:.2f}%;top:{y/10:.2f}%;width:{w/11.2:.2f}%" data-m="{d},{dy},{r}">'
cube=''.join(f'<img src="img/b_{n}.webp" class="c-{n}" alt="" draggable="false">' for n in('front','back','left','right','lid','base'))
tri=''.join(f'<i class="ly tri" style="left:{x}%;top:{y}%;--s:{q}%;background:{c};clip-path:polygon({p})" data-m="{d},{dy},{r}"></i>' for x,y,q,c,p,d,dy,r in((-8,12,17,'#F9A51A','0 0,100% 20%,30% 100%',.5,-.2,80),(88,2,13,'#EC008C','0 40%,100% 0,70% 100%',.75,-.3,-120),(94,60,19,'#00AEEF','20% 0,100% 70%,0 100%',.42,.2,90),(-2,76,13,'#ffffff','0 0,100% 30%,40% 100%',.8,.3,-90),(14,-6,9,'#97C93D','50% 0,100% 90%,0 70%',1,-.3,160),(76,90,10,'#F9A51A','0 10%,100% 0,50% 100%',1.1,.3,-140)))
st=lambda n,x,y,w,d,dy,r:ly('s_'+n,d,dy,r,(x*11.2,y*10,w*11.2,0))
OB=[f'<div class="cw" id="cube">{ly("f_pear",.1,-.12,-16,(700,60,330,0))}{ly("f_half",.12,.05,22,(130,330,330,0))}<div class="cube">{cube}</div>{ly("f_front",.42,.16,-26,(560,560,560,0))}{ly("f_bun",.62,-.2,60,(80,90,190,0))}</div>',
 ly('1jah',.34,-.1)+ly('1bez',.1),
 ''.join(ly(*a) for a in(('0back',.05,-.02),('0med',.1),('0zaz',.16,-.16,3),('0vis',.3,-.3,-7),('0sve',.24,-.12,4),('0rak',.18,.02),('0jah',.36,-.2,-6),('0her',.34,.04),('0bru',.3,.05),('0lip',.5,.08,-3))),
 ''.join(ly(*a) for a in(('2back',.02),('2hyp',.16,-.06,2),('2iso',.3,.05,-3),('2bot',.52,.06,5))),
 ''.join(ly(*a) for a in(('3back',.02,-.04,-2),('3lie',.24,.12),('3tall',.18,-.16,3),('3mid',.34,-.05,7),('3tub',.52,.08,-7))),
 '<div class="mag" data-m=".12,0,0"><img class="pl" src="img/l/4l.webp" alt="" loading="lazy" draggable="false"><img class="pr" src="img/l/4r.webp" alt="" loading="lazy" draggable="false"></div>',
 '<div class="ly fsheet" data-m=".16,0,14"><img src="img/l/5.webp" alt="" loading="lazy" draggable="false"></div>'+tri,
 ly('6book',.22,-.05,11,(150,40,827,0)),
 ly('7',.12,.04,9,(290,60,420,0))+ly('7peg',.4,-.7,-18,(690,90,300,0))+st('seminko',2,62,26,.7,.1,-16),
 st('parket',4,4,34,.2,-.1,-8)+st('ochotnici',68,-2,26,.45,-.2,14)+st('kuks',40,24,30,.12,-.05,5)+st('mia',-6,38,38,.62,.05,-12)+st('super',70,42,34,.28,.05,8)+st('pony',26,56,23,.38,.15,-10)+st('home4',56,74,40,.8,.2,9)+st('fytona',-2,82,34,.34,.15,-6)]
#      title lines            background  ink      title    pale   text index
SL=[(('Vůně','zimy'),'#8C2F14','#ffffff','#F7B733','#F3DDD2',None),(('Ledové','čaje'),'#BDE5F7','#0B1D3A','#0077B8','#E2F3FB',1),(('Ovocné','čaje'),'#1F6B4A','#ffffff','#F7D774','#D5E8DD',0),(('AquaMare',),'#6FD6F6','#0B1D3A','#15268A','#D9F4FD',2),(('Bepella',),'#F8BDD4','#4A0E33','#B62F8F','#FCE4EE',3),(('…a voní','zdravím'),'#F28C28','#16202B','#16202B','#FCE0C5',4),(('Flema','2019'),'#532380','#ffffff','#A5D43F','#E4D8EF',5),(('Romština',),'#14204A','#ffffff','#FF4B3E','#D9DDEB',6),(('Zasaď','semínko'),'#FFE14D','#14351F','#1E7A36','#FFF6C9',7),(('Loga',),'#0062AE','#ffffff','#7FD0F7','#D3E6F5',8)]
def slide(i,s):
    ti,bg,ink,tc,pale,k=s;who,txt=(WK[k][2],WK[k][3]) if k is not None else ('Megafyt Pharma','Krabička vánočního čaje. Chyťte ji a otočte.')
    n=max(len(x) for x in ti);fs=min(92/(n*.66),21 if len(ti)>1 else 26)
    return f'<article class="sl sl{i}" style="--bg:{bg};--fg:{ink};--tc:{tc};--fs:{fs:.1f};--vf:{36 if len(ti)>1 else 52}" data-ink="{ink}" data-pale="{pale}"><div class="gr"><h3>{"".join(f"<span>{z(x)}</span> " for x in ti)}</h3></div><div class="ob">{OB[i]}</div><p class="cap"><strong><span class="nm">{z(" ".join(ti))}, </span>{z(who)}</strong> <span>{z(txt)}</span></p></article>'
slides=''.join(slide(i,s) for i,s in enumerate(SL))
chips=''.join(f'<button type="button" style="--c:{s[1]}" aria-label="{" ".join(s[0])}"></button>' for s in SL)
subj=['Logo nebo grafika','Digitální tisk','Ofsetový tisk','Obal nebo potisk','Časopis nebo kniha','Obraz']
sv=''.join(f'''<li class="sw" style="--c:{fc[i]};--t:{t(i)}"><b aria-hidden="true">{L[i]}</b><h3>{z(s[0])}</h3><p>{z(s[2])}</p><a class="ln" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat o tom</a><i class="hole" aria-hidden="true"></i></li>''' for i,s in enumerate(SV))
cl=' '.join(f'<li>{z(c)}{"," if i<len(CL)-1 else ""}</li>' for i,c in enumerate(CL))
def mf(n,x,y,w,dx=0,dy=0,q=0,p='l'):return f'<img class="mf" src="img/{p}/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x}%;top:{y}%;width:{w}%;--dx:{dx}px;--dy:{dy}px;--q:{q}deg">'
exec(open('mcards.py').read())
def mcard(i,s):
    ti,bg,ink,tc,pale,k=s;who,txt=(WK[k][2],WK[k][3]) if k is not None else ('Megafyt Pharma','Krabička vánočního čaje. Od návrhu po výsek, který jde rovnou do tiskárny.')
    n=max(len(x) for x in ti);fs=min(92/(n*.66),21 if len(ti)>1 else 26);nm=' '.join(ti)
    return f'<li class="mc mc{i}" style="--bg:{bg};--tc:{tc};--fs:{fs:.1f}" data-pale="{pale}" data-n="{nm}" data-w="{who}" data-t="{txt}"><h3>{"".join(f"<span>{z(x)}</span> " for x in ti)}</h3><div class="ma">{MC[i]}</div><button class="ml" type="button" aria-haspopup="dialog"><span><strong>{z(who)}</strong>{nm}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.500 12 8.500l6 6"/></svg></button></li>'
mcards=''.join(mcard(i,s) for i,s in enumerate(SL))
macc=''.join(f'''<li style="--c:{fc[i]};--t:{t(i)}"><h3><button type="button" aria-expanded="{'true' if i==0 else 'false'}" aria-controls="ma{i}"><b aria-hidden="true">{L[i]}</b><span>{z(s[0])}</span><i aria-hidden="true"></i></button></h3><div class="mp" id="ma{i}"><div><p>{z(s[2])}</p><a class="mb" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat o tom</a></div></div></li>''' for i,s in enumerate(SV))
hv=len(CL)//2;tp=lambda c:''.join(f'<li>{z(x)}</li>' for x in c)
tape=lambda c,k:f'<div class="tape {k}"><div class="tr"><ul>{tp(c)}</ul><ul aria-hidden="true">{tp(c)}</ul></div></div>'
ico=lambda d:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
hw=lambda s:'<h2 class="hw">'+' '.join(f'<span><i style="--i:{i}">{x}</i></span>' for i,x in enumerate(s.split()))+'</h2>'
ppl=''.join(f'<li><strong>{n}</strong><span>{r}</span><a class="ln" href="mailto:{m}">{m}</a></li>' for n,r,m in(('Marie Kolářová','Grafický ateliér','marie@eskira.cz'),('Alena Horáková','Grafický ateliér','horakova@eskira.cz'),('Pavel Chovanec','Výroba','pavel@eskira.cz'),('Karel Chovanec','Výroba','karel@eskira.cz')))
ld={"@context":"https://schema.org","@type":"LocalBusiness","name":"ESKIRA s.r.o.","telephone":"+420284681628","email":"marie@eskira.cz","foundingDate":"2004","address":{"@type":"PostalAddress","streetAddress":"Mirovická 1712/5","postalCode":"182 00","addressLocality":"Praha 8","addressCountry":"CZ"}}
open('site/index.html','w').write(f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ESKIRA</title>
<meta name="description" content="Rodinný grafický ateliér z Prahy. Obaly, knihy, časopisy a loga od návrhu až po tisk.">
<meta property="og:title" content="ESKIRA, od návrhu až po tisk"><meta property="og:type" content="website"><meta property="og:image" content="https://pepsonixxx.neocities.org/eskira3/img/og.jpg">
<meta name="theme-color" content="#F2AE2E">
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-title" content="Eskira"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="img/icon-180.png"><link rel="manifest" href="site.webmanifest">
<link rel="icon" href="favicon.svg" type="image/svg+xml" id="fav"><link rel="icon" href="img/icon-t.png" type="image/png" sizes="96x96">
<link rel="preload" href="fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/out.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" as="image" href="img/a1.webp" imagesrcset="img/m/a1.webp 820w, img/a1.webp 1400w" imagesizes="(max-width:760px) 390px, 1100px" fetchpriority="high">
<script>document.documentElement.classList.add(matchMedia("(prefers-reduced-motion:reduce)").matches?"calm":"js")</script>
<link rel="stylesheet" href="style.css?11">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body style="background-color:#F2AE2E">
<main>
<section class="show" id="top"><div class="pin">
<header><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><a class="ln" href="#kontakt">Kontakt</a></header>
<div class="hero"><div class="ground" aria-hidden="true"></div>
<div class="wheel"><button class="fan" type="button" aria-label="Vzorník ESKIRA, klepnutím ho přetisknete">{strips}<span class="riv" aria-hidden="true"></span></button></div>
<h1><span>Od návrhu</span> <span>až po tisk</span></h1>
<p class="un lead">{z('Rodinný grafický ateliér z Prahy. Kreslíme obaly, knihy, časopisy a loga.')}</p>
<div class="un go"><a class="btn" href="#kontakt"><span>Napsat nám</span></a></div></div>
<h2 class="sr">Práce</h2>
<div class="slides">{slides}</div>
<nav class="chips" aria-label="Práce">{chips}</nav>
</div></section>
<section class="mw" id="prace" aria-label="Práce"><h2 class="hw2">Práce</h2><ul class="mt">{mcards}</ul><p class="mn" aria-live="polite"><span>1</span> z {len(SL)}</p></section>
<section class="ms" id="sluz"><h2 class="hw2">Co umíme</h2><ul class="macc">{macc}</ul></section>
<section class="serv" id="sluzby"><div class="pin2">{hw("Co umíme")}<ul>{sv}</ul></div></section>
<section class="cli">{hw("Pracujeme pro")}{tape(CL[:hv],"ta")}{tape(CL[hv:],"tb")}</section>
<section class="con" id="kontakt"><div class="cg" aria-hidden="true"></div>{hw("Co tiskneme příště?")}
<div class="cta"><button class="btn mail" type="button" data-m="marie@eskira.cz"><span>marie@eskira.cz</span><span aria-hidden="true">Zkopírováno</span></button><a class="btn out" href="mailto:marie@eskira.cz?subject=Poptávka"><span>Otevřít e-mail</span></a><a class="btn out tel" href="tel:+420284681628"><span>+420 284 681 628</span></a></div>
<p class="more"><a class="ln" href="eskira.vcf">Uložit do kontaktů</a><a class="ln" id="map" href="https://www.google.com/maps/search/?api=1&amp;query=Mirovick%C3%A1%201712%2F5%2C%20Praha%208">Ukázat na mapě</a></p>
<ul class="ppl">{ppl}</ul>
<footer><p>ESKIRA s.r.o., Mirovická 1712/5, 182 00 Praha 8<br>IČ 27115682, DIČ CZ27115682, C 97410 Městský soud v Praze</p><p>Foto produktů Vít Mádr</p></footer>
<div class="end" aria-hidden="true">{''.join(f'<span style="--i:{i-2.5};--c:{c};--t:{t(i)}">{L[i]}</span>' for i,c in enumerate(fc))}</div></section>
</main>
<div class="bar" aria-hidden="true"><i></i></div>
<div class="mh"><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a></div>
<nav class="dock" aria-label="Rychlý kontakt"><button type="button" id="mm" aria-haspopup="dialog">{ico("M4 8h16M4 16h16")}Menu</button><a href="tel:+420284681628">{ico("M6.600 3.500 9.800 3l1.700 4.400-2 1.700a13 13 0 0 0 5.400 5.400l1.700-2 4.400 1.700-.5 3.200c-.2 1.400-1.400 2.300-2.800 2.200C10 19.100 4.900 14 4.400 6.300c-.1-1.400.8-2.600 2.200-2.800Z")}Zavolat</a><a class="pr" href="mailto:marie@eskira.cz?subject=Poptávka">{ico("M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500")}Napsat</a></nav>
<dialog class="sheet" aria-label="Nabídka"><div class="sb"><div class="sg"><i></i><button type="button" class="sx" aria-label="Zavřít">{ico("M6 6l12 12M18 6 6 18")}</button></div>
<div class="s-menu"><a href="#prace">Práce</a><a href="#sluz">Co umíme</a><a href="#kontakt">Kontakt</a><div class="sq"><a href="tel:+420284681628">Zavolat</a><a href="mailto:marie@eskira.cz?subject=Poptávka">Napsat</a><a href="#" class="mapl">Mapa</a><a href="eskira.vcf">Uložit kontakt</a></div></div>
<div class="s-work" hidden><h3></h3><p class="who"></p><p class="tx"></p><a class="btn" href="#"><span>Chci něco podobného</span></a></div></div></dialog>
<p class="tag" aria-hidden="true"></p>
<p class="sr" role="status" id="say"></p>
<script src="app.js?11" defer></script>
</body>
</html>''')
open('site/m/index.html','w').write('<!doctype html><html lang="cs"><meta charset="utf-8"><title>ESKIRA</title><script>location.replace("../"+location.hash)</script><meta http-equiv="refresh" content="0;url=../"><a href="../">ESKIRA</a></html>')
