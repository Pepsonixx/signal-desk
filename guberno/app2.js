(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,NS='http://www.w3.org/2000/svg';
const el=(p,n,a,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;p.append(e);return e};
const O='#f08523',R='#e8603c',G='#5cb08d';
/* obrazovka, stav z ukázky, barva, čas ve videu, otázka */
const CH=[['Přehled','5 úkolů',O,168,'Na co se podívat jako první?'],['Cash cockpit','nad rezervou',G,185,'Kam nám odchází peníze?'],['Prognóza 13T','nejméně 12. týden',G,217,'Jak vypadá dalších 13 týdnů?'],['Sklady','k vysvětlení',O,232,'Kde zásoby vážou peníze?'],['Lidé','ke sledování',O,247,'Kolik stojí lidé?'],['Finanční přehledy','kritické',R,262,'Proč klesla marže, když tržby rostou?'],['Obchod','kritické',R,301,'Mění se příležitosti v objednávky?'],['Finanční plány','plán schválen',G,337,'Plníme plán?'],['Měsíční kontrola','kritické',R,351,'Kde se měsíc odchýlil?'],['Uzávěrka','1 blokátor',O,368,'Stihneme uzávěrku včas?'],['Týdenní výsledky','varování',O,384,'Kam firma míří?'],['Inkaso','vysoká priorita',R,402,'Komu se ozvat první?'],['Investice','k posouzení','#4c6b5d',415,'Vyplatí se investice?']];
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
$('#mods').innerHTML=CH.map((c,i)=>`<li><button data-i="${i}" title="${c[4]}" style="--c:${c[2]}"><i></i><span>${c[0]}</span><span>${c[1]}</span></button></li>`).join('');
$('#qs').innerHTML=CH.map((c,i)=>`<li><button data-i="${i}"><span>${c[4]}</span><i class="mono">${mmss(c[3])}</i></button></li>`).join('');
/* video se načte z guberno.eu až po kliknutí */
const v=$('#v'),SRC='https://guberno.eu/assets/video/guberno-navigator-v6.mp4',pl=$('#player'),qb=$$('#qs button');let want=null;v.removeAttribute('controls');
function play(t){pl.classList.add('playing');v.controls=true;if(!v.src){want=t;v.src=SRC+(t?'#t='+t:'');v.load()}else if(v.readyState)v.currentTime=t;else want=t;const p=v.play();if(p)p.catch(()=>{})}
v.addEventListener('loadedmetadata',()=>{if(want!=null&&Math.abs(v.currentTime-want)>.5)v.currentTime=want;want=null});
v.addEventListener('error',()=>{const n=$('#nowq');n.textContent='Video se nepodařilo načíst. Otevřete ho na guberno.eu.';n.classList.add('err')});
v.addEventListener('timeupdate',()=>{const t=v.currentTime+.3;let k=-1;CH.forEach((c,i)=>{if(t>=c[3])k=i});if(t>430)k=-1;qb.forEach((b,i)=>b.setAttribute('aria-current',i===k));$('#nowq').textContent=k<0?'Aplikace guberno, testovací data':'Obrazovka '+CH[k][0]+', testovací data'});
const pick=i=>{const c=CH[i];$('#orig').href=SRC+'#t='+c[3];play(c[3]);qb.forEach((b,j)=>b.setAttribute('aria-current',i==j))};
$('#qs').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
$('#mods').onclick=e=>{const b=e.target.closest('button');if(b){pick(+b.dataset.i);(innerWidth>860?$('.v-grid'):$('#video .v-grid')).scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}};
$('#bigplay').onclick=()=>play(0);
/* úvod: 13 týdnů, hodnoty odečtené z ukázky v aplikaci */
const P=[19.4,18.4,17.8,17.4,16.9,17.1,16.2,15.9,15.8,15.9,15.7,15.6,15.7],fm=x=>x.toFixed(1).replace('.',',').replace('-','−'),wk=$('#weeks'),mi=$('#mini');
wk.innerHTML=P.map((p,i)=>`<span class="mono${i==11?' low':''}"><b>${i==11?'nejméně ':''}${fm(p)}</b>${i+1}</span>`).join('');
const mx=i=>i*30,my=x=>90-(x-14.4)*15,ln=P.map((p,i)=>(i?'L':'M')+mx(i)+' '+my(p)).join('');
el(mi,'path',{d:P.map((p,i)=>(i?'L':'M')+mx(i)+' '+my(p*1.04)).join('')+[...P].reverse().map((p,i)=>'L'+mx(12-i)+' '+my(p*.96)).join('')+'Z',fill:'#1d5b45',opacity:.55});el(mi,'path',{d:ln,fill:'none',stroke:'#e6ece8','stroke-width':1.6,'vector-effect':'non-scaling-stroke'});
const mk=el(mi,'line',{x1:mx(11),x2:mx(11),y1:0,y2:96,stroke:O,'stroke-width':2,'vector-effect':'non-scaling-stroke'}),ws=$$('#weeks span'),mark=i=>{ws.forEach((s,j)=>s.classList.toggle('on',j==i&&i!=11));mk.setAttribute('x1',mx(i));mk.setAttribute('x2',mx(i));$('#pv').textContent=(i+1)+'. týden, '+fm(P[i])+' mil. Kč'};mark(11);
const ph=$('.h-photo');ph.onpointermove=e=>{const r=ph.getBoundingClientRect();mark(Math.min(12,Math.floor((e.clientX-r.left)/r.width*13)))};ph.onpointerleave=()=>mark(11);mi.parentNode.onpointermove=e=>{const r=mi.getBoundingClientRect();mark(cl(Math.round((e.clientX-r.left)/r.width*12),0,12))};mi.parentNode.onpointerleave=()=>mark(11);
/* menu */
const bg=$('.burger'),nav=$('#menu'),men=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.textContent=o?'Zavřít':'Menu'};bg.onclick=()=>men(!nav.classList.contains('open'));nav.onclick=e=>{if(e.target.tagName=='A')men(false)};addEventListener('keydown',e=>{if(e.key=='Escape')men(false)});
/* kód, AI, člověk podle posunu */
const tr=$('.trio'),tl=$$('.t-text li'),sq=[$('.s1'),$('.s2'),$('.s3')];let cur=-1;function trio(){const r=tr.getBoundingClientRect(),k=cl(Math.floor((64-r.top)/(r.height-innerHeight+64)*3),0,2);if(k==cur)return;cur=k;tl.forEach((l,i)=>l.classList.toggle('on',i==k));sq.forEach((s,i)=>s.classList.toggle('on',i==k))}addEventListener('scroll',trio,{passive:true});addEventListener('resize',trio);trio();
/* výhled */
const flow=[-.35,-.45,-.3,.5,-.55,-.7,-.45,.6,.35,.3,.25,.45,.4],sv=$('#chart'),RES=2,big=innerWidth>860,L=big?0:0,X=i=>(big?118:150)+i*(big?71:67),Y=x=>352-(x+.1)*56;
for(const g of[0,2,4,6]){el(sv,'line',{x1:0,x2:1000,y1:Y(g),y2:Y(g),stroke:g==2?'#b04f0a':'#0e1f18','stroke-width':g==2?2:g?.6:1.6,'stroke-dasharray':g==2?'8 7':''});el(sv,'text',{x:0,y:Y(g)-9,style:g==2?'fill:#8f3f06':''},g==2?(big?'rezerva 2':'min. 2'):g?g+' mil.':'0')}
for(let i=0;i<13;i++)if(big||i%3==0)el(sv,'text',{x:X(i),y:390,'text-anchor':'middle'},i+1);
const bars=flow.map((_,i)=>el(sv,'rect',{x:X(i)-25,width:50,rx:3})),gh=flow.map((_,i)=>el(sv,'line',{x1:X(i)-25,x2:X(i)+25,stroke:'#0e1f18','stroke-width':1.6,'stroke-dasharray':'3 4',opacity:0}));
const calc=s=>{let q=5.2;return flow.map((f,i)=>{q+=f;if(s.clovek&&i>=2)q-=.025;if(s.stroj&&i==4)q-=1.4;if(s.pozde){if(i==3)q-=1.1;if(i==7)q+=1.1}return q})},B0=calc({});let now=B0.map(()=>0),an=0;gh.forEach((g,i)=>{g.setAttribute('y1',Y(B0[i]));g.setAttribute('y2',Y(B0[i]))});
const weeks=n=>n+(n<5?' týdny':' týdnů');
function show(a){const m=a.indexOf(Math.min(...a));bars.forEach((b,i)=>{const t=Math.min(Y(a[i]),Y(0));b.setAttribute('y',t);b.setAttribute('height',Math.max(1,Math.abs(Y(a[i])-Y(0))));b.setAttribute('fill',a[i]<RES-.04?'#f08523':i==m?'#0e1f18':'#1d5b45')})}
function sim(){const s={};$$('.opts input').forEach(i=>s[i.value]=i.checked);const any=Object.values(s).some(Boolean),to=calc(s),fr=now.slice(),m=to.indexOf(Math.min(...to)),d=to[m]-RES,w=$('#verdict');gh.forEach(g=>g.setAttribute('opacity',any?.8:0));
 w.innerHTML=`<strong>${fm(to[m])}</strong><b>mil. Kč v ${m+1}. týdnu</b><p>${to[m]<0?'Peníze by došly. Víte to '+weeks(m+1)+' předem.':d<-.04?'Pod rezervou o '+fm(-d)+' mil. Kč. Víte to '+weeks(m+1)+' předem.':'Rezerva drží, zbývá nad ní '+fm(d)+' mil. Kč.'}</p>`;w.classList.toggle('bad',d<-.04);
 cancelAnimationFrame(an);const st=performance.now();(function f(n){const k=calm?1:1-Math.pow(1-cl((n-st)/500),3);now=to.map((x,i)=>fr[i]+(x-fr[i])*k);show(now);if(k<1)an=requestAnimationFrame(f)})(st)}
$$('.opts input').forEach(i=>i.onchange=sim);sim();
/* čárové diagramy */
const D=n=>$('#d'+n);
{const s=D(1);for(let y=0;y<13;y++)for(let x=0;x<13;x++){const r=Math.sin(x*12.9+y*78.2)*43758.5,h=r-Math.floor(r);if(h<.12+y/12)el(s,'circle',{class:'f',cx:16+x*14,cy:16+y*14,r:1.1+y*.13})}}
{const s=D(2);for(let i=0;i<9;i++)el(s,'ellipse',{cx:100,cy:36+i*16,rx:84-Math.abs(4-i)*3,ry:20})}
{const s=el(D(3),'g',{class:'sp'}),p=(r,k)=>[100+r*Math.cos(k*Math.PI/3-Math.PI/2),100+r*Math.sin(k*Math.PI/3-Math.PI/2)];for(const r of[34,62,88])el(s,'path',{d:[0,1,2,3,4,5].map((k,i)=>(i?'L':'M')+p(r,k)).join('')+'Z'});for(let k=0;k<6;k++){const a=p(88,k);el(s,'line',{x1:100,y1:100,x2:a[0],y2:a[1]});el(s,'circle',{class:'f',cx:a[0],cy:a[1],r:4})}el(s,'circle',{class:'f',cx:100,cy:100,r:7})}
{const s=D(4);for(let y=0;y<7;y++)for(let x=0;x<7;x++){const c=16+x*28,d=16+y*28,k=x==3&&y==3?20:5;el(s,'path',{d:`M${c-k} ${d}H${c+k}M${c} ${d-k}V${d+k}`,'stroke-width':k>5?2.4:1.1})}}
{const s=D(5);for(let i=0;i<9;i++)el(s,'rect',{x:12+i*9,y:92-i*9,width:96,height:96,rx:7});el(s,'path',{d:'M110 66l17 17 34-36','stroke-width':3.4})}
/* 298 hodin */
const cv=$('#dots'),cx=cv.getContext('2d'),N=298;let lit=0,lit2=0,tgt=[0,0],S=0,ra=0;const pts=Array.from({length:N},(_,i)=>{const r=Math.sqrt((i+.5)/N),a=i*2.39996;return[r*Math.cos(a),r*Math.sin(a)]});
function dots(){const c=S/2,R0=S*.475;cx.clearRect(0,0,S,S);pts.forEach((p,i)=>{const a=cl(lit-i),b=cl(lit2-i);cx.beginPath();cx.arc(c+p[0]*R0,c+p[1]*R0,S*(.0075+.0085*Math.max(a,b)),0,7);cx.fillStyle=a>0?'#ffb469':b>0?'#c99a63':'rgba(255,255,255,.42)';cx.fill()})}
function rs(){const d=Math.min(devicePixelRatio||1,2);S=cv.width=cv.height=Math.round(cv.clientWidth*d);dots()}
function hrs(a,b){tgt=[a,b];$('#hnum').textContent=a+' až '+b;cancelAnimationFrame(ra);const f=[lit,lit2],st=performance.now();(function g(n){const k=calm?1:1-Math.pow(1-cl((n-st)/900),3);lit=f[0]+(a-f[0])*k;lit2=f[1]+(b-f[1])*k;dots();if(k<1)ra=requestAnimationFrame(g)})(st)}
new ResizeObserver(rs).observe(cv);$$('[name=h]').forEach(r=>r.onchange=()=>hrs(...r.value.split(',').map(Number)));new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();hrs(...$('[name=h]:checked').value.split(',').map(Number))}},{threshold:.35}).observe(cv);
})();
