import json
fc=['#7AD3F7','#00B5F0','#0089D0','#0062AE','#14489C','#0B1D3A']
logo='<svg viewBox="0 0 100 64" aria-hidden="true">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" transform="rotate({-55+22*i} 50 74)"/>' for i,c in enumerate(fc))+'</svg>'
fav=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#fff"/>'+''.join(f'<rect x="43" y="26" width="14" height="50" rx="2.5" fill="{c}" transform="rotate({-55+22*i} 50 76)"/>' for i,c in enumerate(fc))+'</svg>')
open('site/favicon.svg','w').write(fav)
SEC=[('atelier','Ateliér','Studio'),('prace','Práce','Work'),('obal','Obal','Box'),('sluzby','Služby','Services'),('klienti','Klienti','Clients'),('kontakt','Kontakt','Contact')]
W=[('Ovocné čaje','Fruit teas','Megafyt Pharma','Každá příchuť má vlastní vzor z ovoce a listů. V regálu drží řada pohromadě.','Every flavour has its own pattern of fruit and leaves. On the shelf, the range holds together.','#F2C230'),
('Ledové čaje','Iced teas','Megafyt Pharma','Akvarel, led a ručně psané názvy. Hned je jasné, že se zalévají studenou vodou.','Watercolour, ice and hand-lettered names. You see at once that they brew in cold water.','#BDE3F2'),
('AquaMare','AquaMare','Dr. Müller Pharma','Obaly nosních sprejů s mořskou vodou. Dvě varianty, jedna rodina.','Packaging for sea-water nasal sprays. Two versions, one family.','#19B4E8'),
('Bepella','Bepella','Dr. Müller Pharma','Krabičky a tuby dětské masti, které si na polici nespletete.','Boxes and tubes for a baby ointment you will not mix up on the shelf.','#F0A3BE'),
('…a voní zdravím','…a voní zdravím','Časopis','Grafická úprava a zlom časopisu, od obálky po poslední dvoustranu.','Magazine design and layout, from the cover to the last spread.','#E9E4DC'),
('Flema 2019','Flema 2019','Flemedia','Trojúhelníková síť drží pohromadě ročenku i program konference.','A triangle grid ties together the yearbook and the conference programme.','#8FCB3B'),
('Romština','Romština','Lucie Gramelová','Knižní obálka učebnice. Kolo z romské vlajky přes puntíky a volány.','Cover of a Romani textbook. The wheel from the Romani flag over dots and frills.','#E8453C'),
('Zasaď semínko','Zasaď semínko','Hamerník','Skládaný leták a logo k sázecímu kolíku, který učí děti sázet stromy.','Folded leaflet and logo for a planting peg that teaches children to plant trees.','#6DB33F'),
('Loga','Logos','Firmy, spolky i muzeum','HT Parket, Ochotníci Zdiby, České farmaceutické muzeum Kuks, Fytona a další.','HT Parket, Ochotníci Zdiby, the Czech Pharmaceutical Museum in Kuks, Fytona and more.','#F3F5F4')]
SV=[('Grafický ateliér','Graphic studio','Loga, obaly, časopisy, knihy, katalogy, plakáty, webové bannery. Data připravíme tak, aby v tiskárně nic nepřekvapilo.','Logos, packaging, magazines, books, catalogues, posters, web banners. We prepare files so nothing surprises the press.'),
('Digitální tisk','Digital printing','Menší náklady a rychlé termíny, expresně i do druhého dne. Papír do 300 g/m², formát až A3+.','Short runs and quick deadlines, express even by the next day. Paper up to 300 g/m², size up to A3+.'),
('Ofsetový tisk','Offset printing','Vyšší náklady, přímé barvy, lak, lamino, výsek, šitá i vázaná vazba.','Longer runs, spot colours, varnish, lamination, die-cutting, sewn and bound books.'),
('Obaly a potisk','Packaging and merch','Krabičky, tašky, potisk předmětů, reklamní rolety a stojany do obchodů. I s odesláním.','Boxes, bags, printed items, roll-up banners and shop displays. Shipping included.'),
('Vydavatelství','Publishing','Časopisy, publikace a výroční zprávy. Připravíme, vytiskneme a dostaneme ke čtenářům.','Magazines, publications and annual reports. We prepare, print and get them to readers.'),
('Umělecká tvorba','Fine art','Malba, pastel a malba jehlou od tří výtvarníků. Díla na dotaz.','Painting, pastel and needle painting by three artists. Works on request.')]
CL="AIG Europe Limited|Anenské slatinné lázně|B.I.G. Prague|Nakladatelství C. H. Beck|Creditreform|Datacentrum|Ekopress|Flemedia|IKAS|Informatorium|Mediatel|Dr. Müller Pharma|Muzeum Kuks|Moravské vinařské závody|OC Futurum|OC Varyáda|OK System|On the Green|Pražský podzim|Puro-klima|R & B Mědílek|Schering Bayer Pharma|Společnost Vlasty Buriana|SPS|Tree of Life Resort|Tanabyt|Twint|TTC Marconi|Vinium|VŠFS|Volvo Truck Czech|Zdravá lahev".split('|')
rows=[CL[i::6] for i in range(6)]
esc=lambda s:s.replace('&','&amp;').replace('"','&quot;')
t=lambda tag,cs,en,cl='',at='':f'<{tag}{f" class={chr(34)}{cl}{chr(34)}" if cl else ""}{at} data-en="{esc(en)}">{esc(cs)}</{tag}>'
kin=lambda cs,en,cl='',at='':f'<span class="kin {cl}" aria-hidden="true"{at} data-en="{esc(en)}">{esc(cs)}</span>'
works=''.join(f'''<article class="wk{' on' if i==0 else ''}" data-bg="{w[5]}"><h3><span class="sr" data-en="{esc(w[1])}">{esc(w[0])}</span>{kin(w[0],w[1])}</h3><p class="cl">{w[2]}</p>{t('p',w[3],w[4])}<img class="fb" src="img/w{i}.webp" alt="{esc(w[0])}" loading="lazy" width="1120" height="1000"></article>''' for i,w in enumerate(W))
svs=''.join(f'''<li><button type="button" class="sv{' on' if i==0 else ''}" data-i="{i}" aria-expanded="{'true' if i==0 else 'false'}"><b style="background:{fc[i]};color:{'#0B1D3A' if i<2 else '#fff'}" aria-hidden="true">{'ESKIRA'[i]}</b>{t('span',s[0],s[1])}</button><div class="sd"><div>{t('p',s[2],s[3])}</div></div></li>''' for i,s in enumerate(SV))
rail=''.join(f'''<a href="#{s[0]}" style="--c:{fc[i]};--t:{'#0B1D3A' if i<2 else '#fff'}"><i aria-hidden="true">{'ESKIRA'[i]}</i>{t('span',s[1],s[2])}</a>''' for i,s in enumerate(SEC))
people=[('Marie Kolářová','Grafický ateliér','Graphic studio','marie@eskira.cz'),('Alena Horáková','Grafický ateliér','Graphic studio','horakova@eskira.cz'),('Pavel Chovanec','Produkce a výroba','Production','pavel@eskira.cz'),('Karel Chovanec','Produkce a výroba','Production','karel@eskira.cz')]
ppl=''.join(f'<li><strong>{n}</strong>{t("span",r,e)}<a href="mailto:{m}">{m}</a></li>' for n,r,e,m in people)
opts=[('Obal','Packaging'),('Kniha nebo časopis','Book or magazine'),('Logo a vizitky','Logo and cards'),('Leták nebo katalog','Leaflet or catalogue'),('Jen tisk','Printing only'),('Něco jiného','Something else')]
chips=''.join(f'''<label style="--c:{fc[i]};--t:{'#0B1D3A' if i<2 else '#fff'}"><input type="radio" name="co" value="{o[0]}"{' checked' if i==0 else ''}>{t('span',o[0],o[1])}</label>''' for i,o in enumerate(opts))
ld={"@context":"https://schema.org","@type":"LocalBusiness","name":"ESKIRA s.r.o.","description":"Rodinný grafický ateliér a tisk v Praze","telephone":"+420284681628","email":"marie@eskira.cz","foundingDate":"2004","address":{"@type":"PostalAddress","streetAddress":"Mirovická 1712/5","postalCode":"182 00","addressLocality":"Praha 8","addressCountry":"CZ"}}
VAL=('Rodinný grafický ateliér z Prahy. Navrhneme obal, knihu, časopis nebo logo a dotáhneme je až do tisku.','A family design studio in Prague. We design your packaging, book, magazine or logo and see it all the way through print.')
html=f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ESKIRA, grafický ateliér a tisk v Praze</title>
<meta name="description" content="Rodinný grafický ateliér z Prahy. Obaly, knihy, časopisy a loga od návrhu až po tisk.">
<meta property="og:title" content="ESKIRA, od návrhu až po tisk"><meta property="og:description" content="Šest písmen, šest vzorků, šest stran krabičky."><meta property="og:type" content="website"><meta property="og:image" content="https://pepsonixxx.neocities.org/eskira3/img/og.jpg">
<meta name="theme-color" content="#F3F5F4">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/any.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/any-x.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<a class="skip" href="#atelier">Přejít na obsah</a>
<canvas id="bg" aria-hidden="true"></canvas>
<canvas id="gl" aria-hidden="true"></canvas>
<div id="load" aria-hidden="true"><i></i></div>
<header class="top"><a class="logo" href="#uvod" aria-label="ESKIRA, na začátek">{logo}<span>ESKIRA</span></a>
<div class="tools"><button type="button" id="snd" aria-pressed="false" data-en="Sound">Zvuk</button><button type="button" id="lang" aria-label="Switch to English">EN</button><a class="go" href="#kontakt" data-en="Get a quote">Chci nabídku</a><button type="button" id="mb" aria-expanded="false" aria-controls="menu">Menu</button></div></header>
<nav id="rail" aria-label="Sekce">{rail}</nav>
<div id="menu" hidden>{rail}</div>
<main>
<section id="uvod" data-scene="0" data-bg="#F3F5F4"><h1 class="back"><span class="sr" data-en="From design all the way to print">Od návrhu až po tisk</span>{kin('Od návrhu až po tisk','From design to print','d',' data-max=".27"')}{kin('Od návrhu','From design','m')}{kin('až po tisk','to print','m')}</h1>
<div class="front lead">{t('p',*VAL)}</div><div class="front act"><a class="btn" href="#kontakt" data-en="Get a quote">Chci nabídku</a>{t('p','Přejeďte po vzorcích. Pod barvou je obal, který jsme navrhli.','Run over the swatches. Under the colour is packaging we designed.','hint')}</div></section>
<section id="atelier" data-scene="1" data-bg="#0B1D3A"><h2 class="sr" data-en="The studio">Ateliér</h2><div class="back web">{t('p','Jsme rodina, která od roku 2004 kreslí obaly, knihy, časopisy a loga.','We are a family that has been drawing packaging, books, magazines and logos since 2004.')}{t('p','Mluvíte přímo s grafikem. Žádný prostředník, žádná tichá pošta.','You talk straight to the designer. No middleman, nothing lost on the way.')}{t('p','A když je návrh hotový, dovedeme ho až na papír.','And once the design is done, we take it all the way to paper.')}</div></section>
<section id="prace" data-scene="2" data-bg="{W[0][5]}"><div class="pin"><h2 class="sr" data-en="Our work">Práce</h2><div class="front wks">{works}</div><p class="front cr">Foto: Vít Mádr</p></div></section>
<section id="obal" data-scene="3" data-bg="#FF6B4A"><div class="pin"><h2 class="front six"><span data-en="Six letters.">Šest písmen.</span><span data-en="Six swatches.">Šest vzorků.</span><span data-en="Six sides of a box.">Šest stran krabičky.</span></h2><div class="front bx">{t('p','Tohle jsou skutečná tisková data čaje Vůně zimy pro Megafyt Pharma. Posouváním arch vytisknete a složíte. Krabičkou pak můžete otáčet.','This is the real print file of the Vůně zimy tea for Megafyt Pharma. Scroll to print the sheet and fold it. Then spin the box.')}<img class="fb" src="img/box.webp" alt="Krabička čaje Vůně zimy" loading="lazy" width="900" height="782"></div></div></section>
<section id="sluzby" data-scene="4" data-bg="#F3F5F4"><div class="pin"><div class="front svw">{t('h2','Co umíme','What we do')}<ul>{svs}</ul></div></div></section>
<section id="klienti" data-scene="5" data-bg="#FFE14D"><div class="pin"><h2 class="front ch"><span data-en="Who we work for">Pro koho pracujeme</span></h2><ul class="sr">{''.join(f'<li>{esc(c)}</li>' for c in CL)}</ul></div></section>
<section id="kontakt" data-scene="6" data-bg="#F3F5F4"><div class="front kt"><h2><span class="sr" data-en="What shall we print next?">Co tiskneme příště?</span>{kin('Co tiskneme příště?','What do we print next?','d',' data-max=".3"')}{kin('Co tiskneme','What do we','m')}{kin('příště?','print next?','m')}</h2>
<form id="form" novalidate><fieldset><legend data-en="What do you need?">Co potřebujete?</legend><div class="chips">{chips}</div></fieldset>
<div class="two"><div><label for="jmeno" data-en="Name">Jméno</label><input id="jmeno" name="jmeno" autocomplete="name" required></div><div><label for="mail" data-en="E-mail">E-mail</label><input id="mail" name="mail" type="email" autocomplete="email" required></div></div>
<div><label for="text" data-en="What are you planning?">Co chystáte?</label><textarea id="text" name="text" rows="4" required placeholder="Třeba obal na čaj, 5 000 kusů, na jaro."></textarea></div>
<p id="err" role="alert"></p><button class="btn" type="submit" data-en="Open as an e-mail">Připravit e-mail</button><p class="note" data-en="Opens a ready message in your e-mail app. You send it yourself.">Otevře hotovou zprávu ve vašem e-mailu. Odešlete ji vy.</p></form>
<aside><ul class="ppl">{ppl}</ul><p class="tel"><a href="tel:+420284681628">+420 284 681 628</a><a href="tel:+420724077085">+420 724 077 085</a><a href="tel:+420602303647">+420 602 303 647</a></p><p><a href="https://mapy.cz/zakladni?q=Mirovick%C3%A1%201712%2F5%2C%20Praha%208">Mirovická 1712/5<br>182 00 Praha 8, Kobylisy</a></p></aside></div>
<footer class="front"><p>ESKIRA s.r.o.<br>IČ 27115682, DIČ CZ27115682<br>C 97410, Městský soud v Praze</p><a href="#uvod" data-en="Back to top">Zpět nahoru</a></footer></section>
</main>
<div id="cur" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/><path d="M20 1V39M1 20H39"/></svg></div>
<script>window.ROWS={json.dumps(rows,ensure_ascii=False)}</script>
<script src="app.js" defer></script>
</body>
</html>'''
open('site/index.html','w').write(html)
