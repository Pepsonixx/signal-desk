import re,json
src=open('/home/claude/eskira3/gen.py').read();ns={};exec(src.split("rail=''")[0].replace("open('site/favicon.svg','w').write(fav)",""),ns)
fc,WK,SV,CL=ns['fc'],ns['W'],ns['SV'],ns['CL']
z=lambda s:re.sub(r'(?<![\wÀ-ž])([kvszouaiKVSZOUAI]) ',lambda m:m[1]+'\u00a0',s).replace('&','&amp;')
L='ESKIRA'
t=lambda i:'#0B1D3A' if i<2 else '#fff'
logo='<svg viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" style="--i:{i-2.5}"/>' for i,c in enumerate(fc))+'</svg>'
# menu name, headline, id, word on the card of the letter (Marie, 1 Jan 2027)
TABS=[('Portfolio','Estetika s jasným cílem','prace','Estetika'),('Služby','S nápadem od začátku až do konce.','sluzby','Služby'),('Kreativita','Kreativita, která dostává podobu.','onas','Kreativita'),('Idea','Idea, čtyři kroky, hotovo.','pristup','Idea'),('Realizace','Radost pracovat pro takové firmy.','reference','Realizace'),('Kontakt','A společně dáme vašim nápadům podobu.','kontakt','Ateliér')]
EST='Tvoříme vizuální řešení, která spojují kreativitu s funkčností. Prohlédněte si ukázky projektů…'
ch=lambda w,k=0:''.join(f'<span class="ch" style="--k:{(k+j)%6}">{c}</span>' for j,c in enumerate(w))
hw=lambda s,tag='h2',cls='':f'<{tag} class="hw {cls}" aria-label="{s}">'+' '.join(f'<span aria-hidden="true"><i style="--i:{i}">{ch(x,i)}</i></span>' for i,x in enumerate(z(s).replace('&amp;','&').split(' ')))+f'</{tag}>'
bm=lambda k,tag='p':f'<{tag} class="bm" style="--c:{fc[k]};--t:{t(k)}"><b aria-hidden="true"><i></i><u><em>{L[k]}</em></u></b><span>{TABS[k][3]}</span></{tag}>'
sec=lambda k,cls='':bm(k)+hw(TABS[k][1],'h2',cls)
tab=lambda w:''.join(f'<a href="#{x[2]}" data-k="{k}" data-n="{x[3]}"{" hidden" if w==0 and k==3 else ""} style="--c:{fc[k]};--t:{t(k)}"><b aria-hidden="true">{L[k]}</b><span>{x[w]}</span></a>' for k,x in enumerate(TABS))
tabs=tab(0)
roll=lambda n:''.join(f'<i style="--d:{c};--i:{j}"><s>{c}</s><b>0 1 2 3 4 5 6 7 8 9</b></i>' if c.isdigit() else f'<u>{c}</u>' for j,c in enumerate(n))
stat=lambda n,d:f'<div><dt>{d}</dt><dd aria-label="{n}">{roll(n)}</dd></div>'
import os
LY={**json.load(open('layers.json')),**json.load(open('fruit.json'))}
face=lambda i,k:f'<span class="f {k}"><img alt="" width="1400" height="980" {'src="img/h1.webp" srcset="img/m/h1.webp 1000w, img/h1.webp 1400w" sizes="(max-width:760px) 410px, 1400px"' if k=="fa" else ""}><b>{L[i]}</b></span>'
strips=''.join(f'<span class="s" style="--i:{i-2.5};--n:{i};--c:{fc[i]};--t:{t(i)}"><span class="fl">{face(i,"fa")}{face(i,"fb")}</span></span>' for i in range(6))
# one layer: file, x depth, y drift, turn. Place comes from the photo itself, so the photo is whole when the slide is centred
def ly(n,d,dy=0,r=0,box=None):
    x,y,w,h=box or LY[n];return f'<img class="ly" src="img/l/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x/11.2:.2f}%;top:{y/10:.2f}%;width:{w/11.2:.2f}%" data-m="{d},{dy},{r}">'
cube=''.join(f'<img loading="lazy" src="img/b_{n}.webp" class="c-{n}" alt="" draggable="false">' for n in('front','back','left','right','lid','base'))
L3=json.load(open('layers3.json'))
def pic(n,x,y,w,d,dy=0,r=0,cls='ly',fl=0):return f'<img class="{cls}" src="img/p/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x/11.2:.2f}%;top:{y/10:.2f}%;width:{w/11.2:.2f}%{";scale:-1 1" if fl else ""}" data-m="{d},{dy},{r}">'
pr=lambda n,d,dy=0,r=0:pic(n,L3[n][0],L3[n][1],L3[n][2],d,dy,r)
PH='org ani mint mint2 str blu lem che che2 tom tomh cuc leaf sd1 sd2 ice star shl snl'.split()
fn=lambda n:('f_' if n in PH else 'o_')+n
ob=lambda n,x,y,w,d,dy=0,r=0:pic(fn(n),x,y,w,d,dy,r)
st=lambda n,x,y,w,d,dy,r:f'<img class="ly" src="img/l/s_{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x}%;top:{y}%;width:{w}%" data-m="{d},{dy},{r}">'
ob2=lambda n,x,y,w,d,dy=0,r=0:pic('vz_'+n,x,y,w,d,dy,r)
ld=lambda n,x,y,w,d,dy=0,r=0:pic('led_'+n,x,y,w,d,dy,r)
OB=[ob2('org',820,50,190,.14,-.2,16)+ob2('ani',135,50,205,.1,-.16,-14)+pic('vz',185,165,760,.05,-.02)+ob2('sko',790,545,290,.42,.16,-10)+ob2('org',40,640,205,.62,.24,-22)+ob2('ani',1000,330,150,.7,-.1,20),
 ld('k3',-112,112,158,.12,-.2,-30)+ld('l2',74,146,116,.3,-.16,-16)+ld('j5',392,112,222,.1,-.14,-12)+ld('l3',1020,300,192,.16,-.12,16)+ld('jah',605,102,420,.3,-.08,3)+ld('mat',90,280,440,.12,.04,-3)+ld('k2',-74,600,172,.8,.12,-40)+ld('k1',950,700,192,.7,.16,40)+ld('j3',585,798,186,.95,.2,16),
 ob('pom1',-150,60,250,.1,-.1,-20)+ob('che2',1090,120,200,.16,-.16,12)+pr('teaR',.2,-.03,2)+pr('teaL',.34,.04,-2)+ob('pom2',1060,640,220,.62,.14,40)+ob('che',470,20,170,.5,-.24,-12)+ob('blu',-190,650,330,.7,.1,-8)+ob('lem',540,850,180,.95,.2,30),
 ob('shl',-120,150,200,.08,-.1,-30)+pr('aqA',.18,-.02,-2)+pic('aqC',545,222,540,.42,.05,3)+ob('star',470,40,190,.6,-.22,24)+ob('snl',1070,140,130,.7,-.12,30)+ob('star',-150,650,290,.8,.14,-16)+ob('shl',470,870,130,.95,.12,40)+ob('snl',1085,880,90,1.1,.1,-70),
 ob('ring',-120,60,190,.08,-.12,40)+pr('beB',.04,0,-2)+pr('beA',.2,-.03,2)+pr('beC',.42,.06,-5)+ob('bb',400,110,110,.6,-.2)+ob('bw',1070,520,190,.65,.08,60)+ob('bp',-60,760,130,.8,.12)+ob('bw',480,900,90,1,.14,-50)+ob('bb',1130,220,70,1.05,-.1),
 ob('tom',-130,20,250,.1,-.14,-12)+ob('mint',1050,110,200,.14,-.16,18)+'<div class="mag" data-m=".12,0,0"><img class="pl" src="img/p/magL.webp" alt="" loading="lazy" draggable="false"><img class="pr" src="img/p/magR.webp" alt="" loading="lazy" draggable="false"></div>'+ob('cuc',1000,690,230,.6,.14,20)+ob('mint2',-40,600,110,.75,.12,-24)+ob('tomh',290,-10,130,.6,-.22,24)+ob('tomh',540,850,170,.95,.14,-30),
 '<div class="ly fsheet" data-m=".16,0,14"><img src="img/p/flema.webp" alt="" loading="lazy" draggable="false"></div>'+ob('t1',-90,120,200,.45,-.2,80)+ob('t2',960,70,170,.7,-.26,-110)+ob('t3',1000,620,210,.42,.18,90)+ob('t4',0,740,150,.8,.24,-90)+ob('t5',160,20,110,1,-.24,140)+ob('t1',840,900,110,1.1,.2,-130),
 ob('wheel',-130,90,270,.1,-.1,-120)+pic('book',150,40,827,.22,-.04,10)+ob('dn',1010,120,150,.6,-.18,60)+ob('dr',-40,730,170,.7,.12,-60)+ob('dr',1040,760,100,.95,.12,50)+ob('dn',420,-10,80,.8,-.2,40),
 pic('hands',30,120,330,.05,-.05,-12)+pic('let',400,50,410,.16,.03,6)+pic('f_peg',860,110,232,.4,-.7,-16)+ob('leaf',-100,40,130,.5,-.2,-22)+ob('sd1',330,850,64,.8,.2,40)+ob('leaf',1090,520,150,.7,.12,26)+ob('sd2',770,30,80,.7,-.2,-40)+ob('sd2',-20,820,90,.95,.14,40)+ob('sd1',880,880,58,1,.14,-50),
 st('parket',4,4,34,.2,-.1,-8)+st('ochotnici',68,4,26,.45,-.2,14)+st('kuks',40,24,30,.12,-.05,5)+st('mia',-6,38,38,.62,.05,-12)+st('super',70,42,34,.28,.05,8)+st('pony',26,56,23,.38,.15,-10)+st('home4',56,74,40,.8,.2,9)+st('fytona',4,72,30,.34,.15,-6),
 ob2('ani',475,46,140,.12,-.16,20)+'<img class="grp" src="img/p/vc.webp" alt="Pět krabiček z limitované edice vánočních čajů" loading="lazy" decoding="async" draggable="false">'+ob2('org',20,214,205,.3,-.14,-20)+ob2('ani',912,210,180,.36,-.12,16)+pic('vz_sko',-190,565,265,.5,.14,10,fl=1)+ob2('org',1045,605,205,.6,.16,20)]
# RULES every work follows (look at all of them side by side with all.py before changing one):
#  - title: default size and place, two lines centred on the screen, behind the product; no own rules for one slide
#  - product: in the middle, about half the width, letters show on both sides
#  - 5 to 7 things around: ring round the outline of the product, touching its corners, never over the print or alone in space
#      title lines            background  ink      title    pale   text index
SL=[(('Vůně','zimy'),'#8C2F14','#ffffff','#F7B733','#F3DDD2',None),(('Ledové','čaje'),'#BDE5F7','#0B1D3A','#0077B8','#E2F3FB',1),(('Ovocné','čaje'),'#1F6B4A','#ffffff','#F7D774','#D5E8DD',0),(('AquaMare',),'#6FD6F6','#0B1D3A','#15268A','#D9F4FD',2),(('Bepella',),'#F8BDD4','#4A0E33','#B62F8F','#FCE4EE',3),(('…a voní','zdravím'),'#F28C28','#16202B','#16202B','#FCE0C5',4),(('Flema','2019'),'#532380','#ffffff','#A5D43F','#E4D8EF',5),(('Romština',),'#14204A','#ffffff','#FF4B3E','#D9DDEB',6),(('Zasaď','semínko'),'#FFE14D','#14351F','#1E7A36','#FFF6C9',7),(('Loga',),'#0062AE','#ffffff','#7FD0F7','#D3E6F5',8),(('Vánoční','čaje'),'#B3152B','#ffffff','#FFC9A3','#F7D5D3',None)]
# the whole tea edition comes right after the single box
WK=[list(w) for w in WK];WK[1][3]='Akvarelové ilustrace, font, design obalů.'
ORD=[0,10]+list(range(1,10));SO=[SL[i] for i in ORD];TX={0:('Megafyt Pharma','Design obalu z limitované edice vánočních čajů.'),10:('Megafyt Pharma','Design obalů limitované edice čajů.')}
def slide(i,s):
    ti,bg,ink,tc,pale,k=s;who,txt=(WK[k][2],WK[k][3]) if k is not None else TX[i]
    n=max(len(x) for x in ti);fs=min(92/(n*.66),21 if len(ti)>1 else 26)
    return f'<article class="sl sl{i}" style="--bg:{bg};--fg:{ink};--tc:{tc};--fs:{fs:.1f};--vf:{36 if len(ti)>1 else 52}" data-ink="{ink}" data-pale="{pale}"><div class="gr"><h3 aria-label="{" ".join(ti)}">{"".join(f'<span aria-hidden="true">{ch(x)}</span> ' for x in ti)}</h3></div><div class="ob">{OB[i]}</div><p class="cap"><strong><span class="nm">{z(" ".join(ti))}, </span>{z(who)}</strong> <span>{z(txt)}</span></p></article>'
slides=''.join(slide(i,SL[i]) for i in ORD)
chips=''.join(f'<button type="button" style="--c:{s[1]}" aria-label="{" ".join(s[0])}"></button>' for s in SO)
# six cards for six letters: both kinds of printing share one, so that websites get their own
assert SV[1][0]=='Digitální tisk' and SV[2][0]=='Ofsetový tisk'
SV=[SV[0],('Tisk','','Digitální pro menší náklady, expresně i do druhého dne, do 300 g/m² a A3+. Ofsetový pro vyšší, s přímými barvami, lakem, laminem, výsekem a šitou i vázanou vazbou.',''),('Tvorba webů','','Web, který ladí s vaším logem i obaly, na počítači i v mobilu. Jak to může vypadat? Právě na jednom jste.','')]+list(SV[3:])
SV[3]=('Obaly','','Krabičky na míru, od tvaru přes potisk až po hotový kus. Jednu, nebo celou řadu, která v regálu drží pohromadě. I s odesláním.','')
SV[5]=('Akce a reklama','','Navrhneme reklamní rolety, stojany do obchodů, tašky, potisk předmětů, plakáty a letáky. Aby vás bylo vidět na veletrhu i v obchodě.','')
subj=['Logo nebo grafika','Digitální nebo ofsetový tisk','Web','Obal','Časopis nebo kniha','Akce a reklama']
sv=''.join(f'''<li class="sw" data-i="{i}" style="--c:{fc[i]};--t:{t(i)}"><b aria-hidden="true">{L[i]}</b><h3>{z(s[0])}</h3><p>{z(s[2])}</p><span class="lks"><button type="button" class="ln mo">Zjistit více</button><a class="ln" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat o tom</a></span><i class="hole" aria-hidden="true"></i></li>''' for i,s in enumerate(SV))
cl=' '.join(f'<li>{z(c)}{"," if i<len(CL)-1 else ""}</li>' for i,c in enumerate(CL))
def mf(n,x,y,w,dx=0,dy=0,q=0,p='p',f=0):return f'<img class="mf{" pd" if f else ""}" src="img/{p}/{n}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:{x}%;top:{y}%;width:{w}%;--dx:{dx}px;--dy:{dy}px;--q:{q}deg">'
exec(open('mcards.py').read())
def mcard(i,s):
    ti,bg,ink,tc,pale,k=s;who,txt=(WK[k][2],WK[k][3]) if k is not None else TX[i]
    n=max(len(x) for x in ti);fs=min(92/(n*.66),17.5 if len(ti)>1 else 24);nm=' '.join(ti)
    return f'<li class="mc mc{i}" style="--bg:{bg};--fg:{ink};--tc:{tc};--fs:{fs:.1f};--tl:{len(ti)}" data-n="{nm}" data-w="{who}" data-t="{txt}"><h3>{"".join(f"<span>{z(x)}</span> " for x in ti)}</h3><div class="ma">{MC[i]}</div><p class="mw1"><strong>{z(who)}</strong> {z(txt.split(". ")[0].rstrip("."))}.</p></li>'
mcards=''.join(mcard(i,SL[i]) for i in ORD)
deck=''.join(f'''<li style="--c:{fc[i]};--t:{t(i)}"><b aria-hidden="true">{L[i]}</b><h3>{z(s[0])}</h3><p>{z(s[2])}</p><span class="lks"><button type="button" class="mb mo">Zjistit více</button><a class="mb" href="mailto:marie@eskira.cz?subject={subj[i].replace(' ','%20')}">Napsat</a></span><i class="hole" aria-hidden="true"></i></li>''' for i,s in enumerate(SV))
hv=len(CL)//2;tp=lambda c:''.join(f'<li>{z(x)}</li>' for x in c)
tape=lambda c,k:f'<div class="tape {k}"><div class="tr"><ul>{tp(c)}</ul><ul aria-hidden="true">{tp(c)}</ul></div></div>'
ico=lambda d:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
exec(open('detail.py').read())
WHY=[('Od návrhu až po tisk', 'Navrhneme, vysázíme a postaráme se o tisk. Vám stačí přijít s nápadem.'), ('Mluvíte s tím, kdo to dělá', 'Marie a Alena navrhují, Pavel a Karel hlídají výrobu. Píšete přímo jim.'), ('Data, která tiskárnu nepřekvapí', 'Barvy, spadávky i výsek připravíme tak, aby první výtisk vypadal jako schválený návrh.'), ('Umíme regál v lékárně i knihu', 'Obaly pro Megafyt a Dr. Müller Pharma, časopisy, knihy, letáky i loga.'), ('Když to spěchá', 'Menší náklady tiskneme digitálně, expresně i do druhého dne.')]
HOW=[('Napíšete nám', 'Co to má být, kolik kusů a do kdy to potřebujete.'), ('Dostanete cenu', 'Ozveme se s nabídkou a případně s lepším nápadem na papír nebo formát.'), ('Schválíte návrh', 'Pošleme návrh, zapracujeme připomínky a připravíme tisková data.'), ('Vytiskneme a předáme', 'Pohlídáme barvy i zpracování. Vy dostanete hotovou věc.')]
ppl=''.join(f'<li><strong>{n}</strong><span>{r}</span><a class="ln" href="mailto:{m}">{m}</a></li>' for n,r,m in(('Marie Kolářová','Grafický ateliér','marie@eskira.cz'),('Alena Horáková','Grafický ateliér','horakova@eskira.cz'),('Pavel Chovanec','Výroba','pavel@eskira.cz'),('Karel Chovanec','Výroba','karel@eskira.cz')))
ld={"@context":"https://schema.org","@type":"LocalBusiness","name":"ESKIRA s.r.o.","telephone":"+420284681628","email":"marie@eskira.cz","foundingDate":"2004","address":{"@type":"PostalAddress","streetAddress":"Mirovická 1712/5","postalCode":"182 00","addressLocality":"Praha 8","addressCountry":"CZ"}}
open('site/index.html','w').write(f'''<!doctype html>
<html lang="cs" data-l="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ESKIRA</title>
<meta name="description" content="Grafický ateliér z Prahy. Obaly, knihy, časopisy a loga od návrhu až po tisk.">
<meta property="og:title" content="ESKIRA, od návrhu až po tisk"><meta property="og:type" content="website"><meta property="og:image" content="https://pepsonixxx.neocities.org/eskira3/img/og2.jpg">
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-title" content="Eskira"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="img/icon-180.png"><link rel="manifest" href="site.webmanifest">
<link rel="alternate" hreflang="cs" href="./"><link rel="alternate" hreflang="en" href="en.html"><link rel="icon" href="favicon.svg" type="image/svg+xml" id="fav"><link rel="icon" href="img/icon-t.png" type="image/png" sizes="96x96">
<link rel="preload" href="fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/out.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" as="image" href="img/h1.webp" imagesrcset="img/m/h1.webp 1000w, img/h1.webp 1400w" imagesizes="(max-width:760px) 410px, 1400px" fetchpriority="high">
<script>document.documentElement.classList.add(matchMedia("(prefers-reduced-motion:reduce)").matches?"calm":"js")</script>
<link rel="stylesheet" href="style.css?67">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<header><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><nav class="tabs" aria-label="Hlavní">{tabs}</nav></header>
<main>
<section class="show" id="top"><div class="pin">
<div class="hero"><div class="ground" aria-hidden="true"></div>
<div class="wheel"><div class="fan">{strips}<button class="riv" type="button" aria-label="Přetisknout vzorník"></button></div></div>
<h1 aria-label="Od návrhu až po tisk"><span aria-hidden="true">{" ".join(f"<em>{ch(x,i)}</em>" for i,x in enumerate(("Od","návrhu")))}</span> <span aria-hidden="true">{" ".join(f"<em>{ch(x,i+2)}</em>" for i,x in enumerate(("až","po","tisk")))}</span></h1>
<p class="un lead">{z('Grafický design, který posouvá vaše projekty.')}</p>
<p class="pick" aria-hidden="true"><span>Vytáhněte kartu nebo posuňte dolů</span></p><div class="un go"><a class="btn" href="#kontakt" data-k="5"><span>Napište nám</span></a><button class="cue" type="button"><i class="mouse" aria-hidden="true"></i>Posouvejte dolů</button></div></div>
<div class="kin">{hw(TABS[0][1])}<p>{z(EST)}</p></div>
<div class="slides">{slides}</div>
<nav class="chips" aria-label="Práce"><i class="mouse" aria-hidden="true"></i>{chips}</nav>
</div></section>
<section class="mk" id="prace">{hw(TABS[0][1])}<p>{z(EST)}</p></section>
<section class="mw" aria-roledescription="carousel" aria-label="Práce"><div class="mg" aria-hidden="true">{"<i><b></b></i>"*len(SL)}</div><ul class="mt">{mcards}</ul><button type="button" class="mpz" aria-label="Zastavit posouvání" aria-pressed="false"><i></i></button><div class="mv"><button type="button" class="mprev" aria-label="Předchozí práce">{ico("M15 5l-7 7 7 7")}</button><button type="button" class="mdet" aria-haspopup="dialog">Detail</button><button type="button" class="mnext" aria-label="Další práce">{ico("M9 5l7 7-7 7")}</button><p class="mhint" aria-hidden="true">Podržte prst a obrázek se zvětší</p></div></section>
<section class="ms" id="sluz">{sec(1)}<ul class="deck">{deck}</ul><div class="dn"><button type="button" class="dprev" aria-label="Předchozí služba">{ico("M15 5l-7 7 7 7")}</button><p aria-live="polite"><b>1</b> z 6</p><button type="button" class="dnext" aria-label="Další služba">{ico("M9 5l7 7-7 7")}</button></div></section>
<section class="serv" id="sluzby"><div class="pin2">{bm(1)}{hw(TABS[1][1])}<button class="cue" type="button"><i class="mouse" aria-hidden="true"></i><span><b>1</b> z 6, posouvejte dolů</span></button><ul>{sv}</ul></div></section>
<section class="why" id="onas"><div class="wl">{sec(2)}<dl>{stat("2004","rok, kdy jsme začali")}{stat("30+","firem, pro které jsme dělali")}{stat("4","lidé, se kterými mluvíte přímo")}</dl></div><ul>{"".join(f'<li class="rv" style="--c:{fc[(i+1)%6]}"><h3>{z(a)}</h3><p>{z(b)}</p></li>' for i,(a,b) in enumerate(WHY))}</ul></section>
<section class="how" id="pristup">{sec(3)}<ol>{"".join(f'<li class="rv"><b aria-hidden="true">{i+1}</b><h3>{z(a)}</h3><p>{z(b)}</p></li>' for i,(a,b) in enumerate(HOW))}</ol></section>
<section class="cli" id="reference">{sec(4)}{tape(CL[:hv],"ta")}{tape(CL[hv:],"tb")}</section>
<section class="con" id="kontakt"><div class="cg" aria-hidden="true"></div>{sec(5)}
<form class="ask" novalidate><div class="ck" role="group" aria-labelledby="cok"><p id="cok">Co potřebujete?</p>{"".join(f'<label><input type="checkbox" name="co" value="{v}" data-a="{a}"><span>{v}</span></label>' for v,a in(("Obal","obal"),("Logo","logo"),("Web","web"),("Leták","leták"),("Časopis nebo kniha","časopis nebo knihu"),("Tisk hotových dat","tisk hotových dat"),("Něco jiného","něco jiného")))}</div><label class="nt"><span>Napište nám pár slov</span><textarea name="t" rows="3" placeholder="Třeba: 500 krabiček na čaj, do konce března"></textarea></label><button class="btn" type="submit"><span>Odeslat e-mailem</span></button></form>
<div class="ltr" aria-hidden="true"><div class="lp"><div class="l-o">{logo}</div><p class="l-h"><span>Komu</span>marie@eskira.cz</p><p class="l-h"><span>Předmět</span><strong class="l-s">Poptávka</strong></p><div class="l-b"><p>Dobrý den,</p><p class="l-w">{z("klikněte, co potřebujete, a dopis se napíše sám.")}</p><p class="l-t"></p><p>Děkuji</p></div></div></div>
<ul class="way"><li><span>E-mail</span><a class="wy" href="mailto:marie@eskira.cz?subject=Poptávka">marie@eskira.cz</a></li><li><span>Telefon</span><a class="wy" href="tel:+420284681628">+420 284 681 628</a></li><li><span>Ateliér</span><a class="wy" id="map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=Mirovick%C3%A1%201712%2F5%2C%20Praha%208">Mirovická 1712/5, Praha 8</a></li></ul>
<ul class="ppl">{ppl}</ul>
<footer><p>ESKIRA s.r.o., Mirovická 1712/5, 182 00 Praha 8<br>IČ 27115682, DIČ CZ27115682, C 97410 Městský soud v Praze</p><p>Foto produktů Vít Mádr<br>Fotky ovoce a koření Pexels a Unsplash, malované ovoce USDA<br>Web Josef Kolář, © <span class="yr">2026</span></p><nav class="lang" aria-label="Jazyk"><a href="./" hreflang="cs" lang="cs" aria-current="true">Česky</a><a href="en.html" hreflang="en" lang="en">English</a></nav></footer>
<div class="end" aria-hidden="true">{''.join(f'<span data-k="{i}" style="--i:{i-2.5};--c:{c};--t:{t(i)}">{L[i]}</span>' for i,c in enumerate(fc))}</div></section>
</main>
<div class="mh"><a class="logo" href="#top" aria-label="ESKIRA, nahoru">{logo}<span>ESKIRA</span></a><a class="call" href="tel:+420284681628">{ico("M6.600 3.500 9.800 3l1.700 4.400-2 1.700a13 13 0 0 0 5.400 5.400l1.700-2 4.400 1.700-.5 3.200c-.2 1.400-1.400 2.300-2.800 2.200C10 19.100 4.900 14 4.400 6.300c-.1-1.400.8-2.600 2.200-2.800Z")}Zavolat</a><div class="bar" aria-hidden="true"><i></i></div></div>
<nav class="dock" aria-label="Hlavní">{tab(3)}<i class="ds" aria-hidden="true"></i></nav>
<div class="cover" aria-hidden="true"><b></b><span></span></div>
{det}
<div class="cur" aria-hidden="true"><svg class="ca" viewBox="0 0 24 24"><path d="M3.200 2.900 20.600 10.200a1 1 0 0 1-.1 1.900l-6.700 1.900-2 6.700a1 1 0 0 1-1.900.1L2.500 3.600a.6.600 0 0 1 .7-.7Z"/></svg><i class="ct"></i><svg class="cd" viewBox="0 0 44 24"><path d="M12 4 4 12l8 8M32 4l8 8-8 8"/></svg><svg class="cr" viewBox="0 0 32 32"><path d="M27 16a11 5.500 0 1 1-5-4.600M22 6.500v5.200h-5.200"/></svg><b class="co"></b></div>
<dialog class="sheet" aria-label="Detail práce"><div class="sb"><div class="sg"><i></i><button type="button" class="sx" aria-label="Zavřít">{ico("M6 6l12 12M18 6 6 18")}</button></div>
<div class="s-work"><h3></h3><p class="who"></p><p class="tx"></p><a class="btn" href="#"><span>Chci něco podobného</span></a></div></div></dialog>
<p class="tag" aria-hidden="true"></p>
<p class="sr" role="status" id="say"></p>
<script src="app.js?67" defer></script>
</body>
</html>''')
import re as _q
_h=open('site/index.html').read();
# copies of one picture never hang at the same angle: a small tilt each, small enough for gravity
TILT=dict(org=(-6,13),ani=(-8,16),str=(-9,8),ice=(8,-11),shl=(-5,15),star=(9,-9),snl=(-6,16),bw=(-10,14),dn=(9,-14),dr=(-9,13),tomh=(-9,14),leaf=(-6,11),sd1=(9,-12),sd2=(-10,13),t1=(-5,14))
def tilt(card,css):
    seen={}
    def one(k):
        n=k[2]
        if n not in TILT or len(_q.findall(r'img/p/[fo]_'+n+r'(?:-s)?\.webp',card))<2:return k[0]
        i=seen.get(n,0);seen[n]=i+1;return k[1]+css+str(TILT[n][i%2])+'deg;'
    return _q.sub(r'(<img(?=[^>]*src="img/p/[fo]_(\w+?)(?:-s)?\.webp)[^>]*style=")',one,card)
_h=_q.sub(r'<article class="sl .*?</article>',lambda k:tilt(k[0],'rotate:'),_h,flags=_q.S);_h=_q.sub(r'<li class="mc .*?</li>',lambda k:tilt(k[0],'--b:'),_h,flags=_q.S)
_h=_q.sub(r'((?:src|srcset|href)="[^"]*")',lambda k:_q.sub(r'(img/[pl]/[\w.-]+\.webp)(?!\?)',r'\1?15',k[1]),_h);open('site/index.html','w').write(_h)
exec(open('en.py').read());open('site/en.html','w').write(english(_h))
open('site/m/index.html','w').write('<!doctype html><html lang="cs"><meta charset="utf-8"><title>ESKIRA</title><script>location.replace("../"+location.hash)</script><meta http-equiv="refresh" content="0;url=../"><a href="../">ESKIRA</a></html>')
