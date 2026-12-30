import re,json
src=open('/home/claude/eskira3/gen.py').read();ns={};exec(src.split("rail=''")[0].replace("open('site/favicon.svg','w').write(fav)",""),ns)
fc,WK,SV,CL=ns['fc'],ns['W'],ns['SV'],ns['CL']
z=lambda s:re.sub(r'(?<![\wÀ-ž])([kvszouaiKVSZOUAI]) ',lambda m:m[1]+'\u00a0',s).replace('&','&amp;')
L='ESKIRA'
t=lambda i:'#0B1D3A' if i<2 else '#fff'
logo='<svg viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" style="--i:{i-2.5}"/>' for i,c in enumerate(fc))+'</svg>'
import os
LY={**json.load(open('layers.json')),**json.load(open('fruit.json'))}
face=lambda i,k:f'<span class="f {k}"><img alt="" width="1400" height="980" {'src="img/a1.webp" srcset="img/m/a1.webp 820w, img/a1.webp 1400w" sizes="(max-width:760px) 270px, 1100px"' if k=="fa" else ""}><b>{L[i]}</b></span>'
strips=''.join(f'<span class="s" style="--i:{i-2.5};--n:{i};--c:{fc[i]};--t:{t(i)}"><span class="fl">{face(i,"fa")}{face(i,"fb")}</span></span>' for i in range(6))
# one layer: file, x depth, y drift, turn. Place comes from the photo itself, so the photo is whole when the slide is centred
def ly(n,d,dy=0,r=0,box=None):
    x,y,w,h=box or LY[n];return f'<img class="ly" src="img/l/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x/11.2:.2f}%;top:{y/10:.2f}%;width:{w/11.2:.2f}%" data-m="{d},{dy},{r}">'
cube=''.join(f'<img loading="lazy" src="img/b_{n}.webp" class="c-{n}" alt="" draggable="false">' for n in('front','back','left','right','lid','base'))
L3=json.load(open('layers3.json'))
def pic(n,x,y,w,d,dy=0,r=0,cls='ly',fl=0):return f'<img class="{cls}" src="img/p/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x/11.2:.2f}%;top:{y/10:.2f}%;width:{w/11.2:.2f}%{";scale:-1 1" if fl else ""}" data-m="{d},{dy},{r}">'
pr=lambda n,d,dy=0,r=0:pic(n,L3[n][0],L3[n][1],L3[n][2],d,dy,r)
ob=lambda n,x,y,w,d,dy=0,r=0:pic('o_'+n,x,y,w,d,dy,r)
st=lambda n,x,y,w,d,dy,r:f'<img class="ly" src="img/l/s_{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x}%;top:{y}%;width:{w}%" data-m="{d},{dy},{r}">'
OB=[f'<div class="cw" id="cube">{ob("org",770,40,210,.14,-.2,50)}{ob("leaf1",150,60,120,.1,-.16,-40)}<div class="cube">{cube}</div>{pic("fruit",560,555,560,.42,.16,-20)}{ob("org",30,640,190,.62,.24,-70)}{ob("leaf2",1010,330,110,.7,-.1,60)}</div>',
 pic('jah',610,40,400,.3,-.08,5)+pic('bez',110,330,400,.12,.04,-4)+ob('str',480,60,150,.6,-.22,-40)+ob('cube',930,640,170,.75,.16,50)+ob('mint',60,120,120,.5,-.2,-50)+ob('str',640,730,190,.95,.2,46)+ob('cube2',-60,560,140,.9,.12,-60)+ob('mint',1030,250,95,1.05,-.1,70),
 ob('pom1',-150,60,250,.1,-.1,-20)+ob('leaf2',1120,180,120,.16,-.16,40)+pr('teaR',.2,-.03,2)+pr('teaL',.34,.04,-2)+ob('pom2',1060,640,220,.62,.14,40)+ob('che',480,60,150,.5,-.24,-30)+ob('blu',-90,700,110,.85,.1,0)+ob('lemz',560,860,150,.95,.2,60),
 ob('bub',-90,170,150,.08,-.1)+pr('aqB',.04)+pr('aqA',.18,-.02,-2)+pr('aqC',.42,.05,4)+ob('drop',560,60,110,.6,-.26,-24)+ob('bub',1090,160,90,.7,-.12)+ob('drop',-70,640,130,.8,.14,30)+ob('bub',470,860,120,.95,.12)+ob('bub',1040,800,60,1.1,.1),
 ob('ring',-120,60,190,.08,-.12,40)+pr('beB',.04,0,-2)+pr('beA',.2,-.03,2)+pr('beC',.42,.06,-5)+ob('bb',400,110,110,.6,-.2)+ob('bw',1070,520,190,.65,.08,60)+ob('bp',-60,760,130,.8,.12)+ob('bw',480,900,90,1,.14,-50)+ob('bb',1130,220,70,1.05,-.1),
 ob('tom',-110,40,200,.1,-.14,-30)+ob('leaf1',1090,60,130,.14,-.16,40)+'<div class="mag" data-m=".12,0,0"><img class="pl" src="img/p/magL.webp" alt="" loading="lazy" draggable="false"><img class="pr" src="img/p/magR.webp" alt="" loading="lazy" draggable="false"></div>'+ob('cuc',1030,700,180,.6,.14,50)+ob('car',-120,520,130,.75,.12,-60)+ob('car',620,40,100,.6,-.22,40)+ob('tom',560,870,120,.95,.14,50),
 '<div class="ly fsheet" data-m=".16,0,14"><img src="img/p/flema.webp" alt="" loading="lazy" draggable="false"></div>'+ob('t1',-90,120,200,.45,-.2,80)+ob('t2',960,30,170,.7,-.26,-110)+ob('t3',1000,620,210,.42,.18,90)+ob('t4',0,740,150,.8,.24,-90)+ob('t5',160,-20,110,1,-.24,140)+ob('t1',840,900,110,1.1,.2,-130),
 ob('wheel',-130,90,270,.1,-.1,-120)+pic('book',150,40,827,.22,-.04,10)+ob('dn',1010,120,150,.6,-.18,60)+ob('dr',-40,730,170,.7,.12,-60)+ob('dr',1040,760,100,.95,.12,50)+ob('dn',420,-10,80,.8,-.2,40),
 pic('hands',30,120,330,.05,-.05,-12)+pic('let',400,50,410,.16,.03,6)+pic('peg',860,110,232,.4,-.7,-16)+ob('leaf1',-90,60,150,.5,-.2,-50)+ob('seed',330,850,80,.8,.2,90)+ob('leaf2',1100,560,140,.7,.12,60)+ob('seed',760,20,70,.7,-.2,-80)+ob('leaf1',-60,760,110,.95,.14,70),
 st('parket',4,4,34,.2,-.1,-8)+st('ochotnici',68,-2,26,.45,-.2,14)+st('kuks',40,24,30,.12,-.05,5)+st('mia',-6,38,38,.62,.05,-12)+st('super',70,42,34,.28,.05,8)+st('pony',26,56,23,.38,.15,-10)+st('home4',56,74,40,.8,.2,9)+st('fytona',4,72,30,.34,.15,-6)]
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
def mf(n,x,y,w,dx=0,dy=0,q=0,p='p',f=0):return f'<img class="mf{" pd" if f else ""}" src="img/{p}/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x}%;top:{y}%;width:{w}%;--dx:{dx}px;--dy:{dy}px;--q:{q}deg">'
exec(open('mcards.py').read())
def mcard(i,s):
    ti,bg,ink,tc,pale,k=s;who,txt=(WK[k][2],WK[k][3]) if k is not None else ('Megafyt Pharma','Krabička vánočního čaje. Od návrhu po výsek, který jde rovnou do tiskárny.')
    n=max(len(x) for x in ti);fs=min(92/(n*.66),17.5 if len(ti)>1 else 24);nm=' '.join(ti)
    return f'<li class="mc mc{i}" style="--bg:{bg};--fg:{ink};--tc:{tc};--fs:{fs:.1f};--tl:{len(ti)}" data-n="{nm}" data-w="{who}" data-t="{txt}"><h3>{"".join(f"<span>{z(x)}</span> " for x in ti)}</h3><div class="ma">{MC[i]}</div><p class="mw1"><strong>{z(who)}</strong> {z(txt.split(". ")[0].rstrip("."))}.</p></li>'
mcards=''.join(mcard(i,s) for i,s in enumerate(SL))
macc=''.join(f'''<li style="--c:{fc[i]};--t:{t(i)}"><h3><button type="button" aria-expanded="{'true' if i==0 else 'false'}" aria-controls="ma{i}"><b aria-hidden="true">{L[i]}</b><span>{z(s[0])}</span><i aria-hidden="true"></i></button></h3><div class="mp" id="ma{i}"><div><p>{z(s[2])}</p><a class="mb" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat o tom</a></div></div></li>''' for i,s in enumerate(SV))
hv=len(CL)//2;tp=lambda c:''.join(f'<li>{z(x)}</li>' for x in c)
tape=lambda c,k:f'<div class="tape {k}"><div class="tr"><ul>{tp(c)}</ul><ul aria-hidden="true">{tp(c)}</ul></div></div>'
ico=lambda d:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
WHY=[('Návrh i tisk pod jednou střechou', 'Navrhneme, vysázíme, vytiskneme. Neposíláte soubory mezi třemi firmami.'), ('Mluvíte s tím, kdo to dělá', 'Jsme rodinný ateliér. Marie a Alena navrhují, Pavel a Karel hlídají výrobu.'), ('Data, která tiskárnu nepřekvapí', 'Barvy, spadávky i výsek připravíme tak, aby první výtisk vypadal jako schválený návrh.'), ('Umíme regál v lékárně i knihu', 'Obaly pro Megafyt a Dr. Müller Pharma, časopisy, knihy, letáky i loga.'), ('Když to spěchá', 'Menší náklady tiskneme digitálně, expresně i do druhého dne.')]
HOW=[('Napíšete nám', 'Co to má být, kolik kusů a do kdy to potřebujete.'), ('Dostanete cenu', 'Ozveme se s nabídkou a případně s lepším nápadem na papír nebo formát.'), ('Schválíte návrh', 'Pošleme návrh, zapracujeme připomínky a připravíme tisková data.'), ('Vytiskneme a předáme', 'Pohlídáme barvy i zpracování. Vy dostanete hotovou věc.')]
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
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-title" content="Eskira"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="img/icon-180.png"><link rel="manifest" href="site.webmanifest">
<link rel="icon" href="favicon.svg" type="image/svg+xml" id="fav"><link rel="icon" href="img/icon-t.png" type="image/png" sizes="96x96">
<link rel="preload" href="fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/out.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" as="image" href="img/a1.webp" imagesrcset="img/m/a1.webp 820w, img/a1.webp 1400w" imagesizes="(max-width:760px) 270px, 1100px" fetchpriority="high">
<script>document.documentElement.classList.add(matchMedia("(prefers-reduced-motion:reduce)").matches?"calm":"js")</script>
<link rel="stylesheet" href="style.css?12">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<main>
<section class="show" id="top"><div class="pin">
<header><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><a class="ln" href="#kontakt">Kontakt</a></header>
<div class="hero"><div class="ground" aria-hidden="true"></div>
<div class="wheel"><button class="fan" type="button" aria-label="Vzorník ESKIRA, klepnutím ho přetisknete">{strips}<span class="riv" aria-hidden="true"></span></button></div>
<h1><span>Od návrhu</span> <span>až po tisk</span></h1>
<p class="un lead">{z('Rodinný grafický ateliér z Prahy. Kreslíme obaly, knihy, časopisy a loga.')}</p>
<div class="un go"><a class="btn pc" href="#kontakt"><span>Napsat nám</span></a></div></div>
<h2 class="sr">Práce</h2>
<div class="slides">{slides}</div>
<nav class="chips" aria-label="Práce">{chips}</nav>
</div></section>
<section class="mw" id="prace" aria-roledescription="carousel" aria-label="Práce"><div class="mg" aria-hidden="true">{"<i><b></b></i>"*len(SL)}</div><ul class="mt">{mcards}</ul><button type="button" class="mpz" aria-label="Zastavit posouvání" aria-pressed="false"><i></i></button><div class="mv"><button type="button" class="mprev" aria-label="Předchozí práce">{ico("M15 5l-7 7 7 7")}</button><button type="button" class="mdet" aria-haspopup="dialog">Detail</button><button type="button" class="mnext" aria-label="Další práce">{ico("M9 5l7 7-7 7")}</button></div></section>
<section class="why" id="proc"><div class="wl">{hw("Proč ESKIRA")}<dl><div><dt>rok, kdy jsme začali</dt><dd>2004</dd></div><div><dt>firem, pro které jsme dělali</dt><dd>30+</dd></div><div><dt>lidé, se kterými mluvíte přímo</dt><dd>4</dd></div></dl></div><ul>{"".join(f'<li class="rv" style="--c:{fc[i]}"><h3>{z(a)}</h3><p>{z(b)}</p></li>' for i,(a,b) in enumerate(WHY))}</ul></section>
<section class="ms" id="sluz"><h2 class="hw2">Co umíme</h2><ul class="macc">{macc}</ul></section>
<section class="serv" id="sluzby"><div class="pin2">{hw("Co umíme")}<ul>{sv}</ul></div></section>
<section class="how"><h2 class="sr">Jak to probíhá</h2>{hw("Jak to probíhá").replace("<h2","<p").replace("</h2>","</p>")}<ol>{"".join(f'<li class="rv"><b>{i+1}</b><h3>{z(a)}</h3><p>{z(b)}</p></li>' for i,(a,b) in enumerate(HOW))}</ol></section>
<section class="cli">{hw("Pracujeme pro")}{tape(CL[:hv],"ta")}{tape(CL[hv:],"tb")}</section>
<section class="con" id="kontakt"><div class="cg" aria-hidden="true"></div>{hw("Co tiskneme příště?")}
<form class="ask" novalidate><div class="ck" role="group" aria-labelledby="cok"><p id="cok">Co potřebujete?</p>{"".join(f'<label><input type="checkbox" name="co" value="{v}"><span>{v}</span></label>' for v in("Obal","Logo","Leták","Časopis nebo kniha","Tisk hotových dat","Něco jiného"))}</div><label class="nt"><span>Napište nám pár slov</span><textarea name="t" rows="3" placeholder="Třeba: 500 krabiček na čaj, do konce března"></textarea></label><button class="btn" type="submit"><span>Připravit e-mail</span></button></form>
<div class="cta"><button class="btn mail" type="button" data-m="marie@eskira.cz"><span>marie@eskira.cz</span><span aria-hidden="true">Zkopírováno</span></button><a class="btn out" href="mailto:marie@eskira.cz?subject=Poptávka"><span>Otevřít e-mail</span></a><a class="btn out tel" href="tel:+420284681628"><span>+420 284 681 628</span></a></div>
<p class="more"><a class="ln" href="eskira.vcf">Uložit do kontaktů</a><a class="ln" id="map" href="https://www.google.com/maps/search/?api=1&amp;query=Mirovick%C3%A1%201712%2F5%2C%20Praha%208">Ukázat na mapě</a></p>
<ul class="ppl">{ppl}</ul>
<footer><p>ESKIRA s.r.o., Mirovická 1712/5, 182 00 Praha 8<br>IČ 27115682, DIČ CZ27115682, C 97410 Městský soud v Praze</p><p>Foto produktů Vít Mádr<br>Foto jahody Unsplash</p></footer>
<div class="end" aria-hidden="true">{''.join(f'<span style="--i:{i-2.5};--c:{c};--t:{t(i)}">{L[i]}</span>' for i,c in enumerate(fc))}</div></section>
</main>
<div class="mh"><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><span>Grafika a tisk, Praha</span><i class="bar" aria-hidden="true"></i></div>
<nav class="dock" aria-label="Hlavní"><a href="#prace">{ico("M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4")}Práce</a><a href="#sluz">{ico("M12 3.500 21 8l-9 4.500L3 8zM3 12l9 4.500L21 12M3 16l9 4.500L21 16")}Služby</a><a href="#proc">{ico("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.5-4 3.500-6 7.500-6s7 2 7.500 6")}O nás</a><a href="tel:+420284681628">{ico("M6.600 3.500 9.800 3l1.700 4.400-2 1.700a13 13 0 0 0 5.400 5.400l1.700-2 4.400 1.700-.5 3.200c-.2 1.400-1.400 2.300-2.800 2.200C10 19.100 4.900 14 4.400 6.300c-.1-1.400.8-2.600 2.200-2.800Z")}Zavolat</a><a class="pr" href="#kontakt">{ico("M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500")}Poptat</a></nav>
<dialog class="sheet" aria-label="Detail práce"><div class="sb"><div class="sg"><i></i><button type="button" class="sx" aria-label="Zavřít">{ico("M6 6l12 12M18 6 6 18")}</button></div>
<div class="s-work"><h3></h3><p class="who"></p><p class="tx"></p><a class="btn" href="#"><span>Chci něco podobného</span></a></div></div></dialog>
<p class="tag" aria-hidden="true"></p>
<p class="sr" role="status" id="say"></p>
<script src="app.js?12" defer></script>
</body>
</html>''')
open('site/m/index.html','w').write('<!doctype html><html lang="cs"><meta charset="utf-8"><title>ESKIRA</title><script>location.replace("../"+location.hash)</script><meta http-equiv="refresh" content="0;url=../"><a href="../">ESKIRA</a></html>')
