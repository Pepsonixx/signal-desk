(function(){
const $=s=>document.querySelector(s),{scene,cl,ss}=Road,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- úvod: zamlžené sklo ---------- */
const hero=$('.hero'),cv=$('#road'),x=cv.getContext('2d'),gl=$('#glass'),q=gl.getContext('2d'),wip=$('.wiper');
let W,H,w,h,scale=1,vis=true,mode='idle',pos=0,last=0,slow=0;
const STEP=30,sig=()=>{const a=[];for(let n=Math.ceil((pos+2)/STEP);n*STEP<pos+400;n++){const k=((n-1)%13+13)%13+1,l=k==7;a.push({z:n*STEP,kind:l?'low':'week',text:k+'. týden',sub:l?'nejméně na účtu':'',side:n%2?1:-1,off:l?8.4:7.4})}return a};
function paint(){const p=H>W;scene(x,W,H,{pos,camY:p?9:6.5,hor:p?.5:.42,fog:0,f:p?.7:.86,signs:sig(),warm:.35})}
function size(){const r=hero.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*scale;let k=Math.max(.8,Math.min(d,Math.sqrt(2.6e6/(r.width*r.height))));W=cv.width=Math.round(r.width*k);H=cv.height=Math.round(r.height*k);
  const ow=w;w=Math.ceil(r.width/5);h=Math.ceil(r.height/5);if(ow!==w||gl.height!==h){gl.width=w;gl.height=h;fogUp(.93);if(ow||calm)arc(-1.62,1.45)}draw()}
function fogUp(a){q.globalCompositeOperation='source-over';q.fillStyle=`rgba(233,241,237,${a})`;q.fillRect(0,0,w,h)}
const piv=()=>innerWidth<=820?[w*.6,h*1.08,h*.7]:[w*.68,h*1.08,h*.98];
function arc(a,b){const[px,py,r]=piv();q.globalCompositeOperation='destination-out';q.fillStyle='#000';q.beginPath();q.moveTo(px,py);q.arc(px,py,r,a-Math.PI/2,b-Math.PI/2);q.fill()}
let lp=null;hero.addEventListener('pointermove',e=>{if(mode!=='idle')return wake();const r=hero.getBoundingClientRect(),X=(e.clientX-r.left)/5,Y=(e.clientY-r.top)/5;q.globalCompositeOperation='destination-out';q.lineCap='round';q.lineWidth=e.pointerType=='touch'?17:23;q.strokeStyle='#000';q.beginPath();q.moveTo(...(lp||[X,Y]));q.lineTo(X,Y);q.stroke();lp=[X,Y]});hero.addEventListener('pointerleave',()=>lp=null);
let t0=0,refog=0;function wiper(t){if(calm)return;const s=(t-t0-500)/1000;if(s<0||s>2.7){wip.style.opacity=0;return}
  const lim=innerWidth<=820?.75:.86,e=s<1.3?ss(0,1.3,s):1-ss(1.4,2.6,s),a=1.45-e*(1.45+lim);wip.style.opacity=ss(0,.15,s)*(1-ss(2.45,2.7,s));wip.style.transform=`rotate(${a}rad)`;arc(a-.03,s<1.3?1.5:a+.09)}
/* ---------- film ---------- */
const ctl=$('#ctl'),seek=$('#seek'),end=$('#end'),out=$('#time');let ft=0,run=false,mute=false,ac,buf,src,gain,base=0,t1=0,idleT;
const now=()=>ac&&src?base+(ac.currentTime-t1):base+(performance.now()-t1)/1000;
function stopS(){if(src){try{src.stop()}catch(e){}src=null}}
function go(){run=true;hero.classList.remove('paused');$('#pp').setAttribute('aria-label','Pozastavit');end.hidden=true;stopS();base=ft;
  if(ac&&buf){src=ac.createBufferSource();src.buffer=buf;src.connect(gain);src.start(0,Math.min(ft,buf.duration-.01));t1=ac.currentTime}else t1=performance.now()}
function halt(){run=false;stopS();hero.classList.add('paused');$('#pp').setAttribute('aria-label','Přehrát')}
function open(){hero.scrollIntoView({block:'end',behavior:calm?'auto':'smooth'});mode='film';ft=0;hero.classList.add('playing');ctl.hidden=false;
  if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)();gain=ac.createGain();gain.gain.value=.9;gain.connect(ac.destination);Film.sound().then(b=>{buf=b;if(run&&mode=='film'){ft=now();go()}}).catch(()=>{})}catch(e){}
  if(ac&&ac.state=='suspended')ac.resume();go();wake();$('#pp').focus({preventScroll:true})}
function shut(){if(document.fullscreenElement)document.exitFullscreen();mode='idle';run=false;stopS();hero.classList.remove('playing','paused','idle');ctl.hidden=end.hidden=true;$('#play').focus({preventScroll:true});kick()}
function wake(){hero.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>{if(run&&!ctl.matches(':focus-within:has(:focus-visible)'))hero.classList.add('idle')},2200)}
function toggle(){if(run)halt();else{if(ft>=Film.T-.05)ft=0;go()}draw();wake()}
$('#play').onclick=open;$('#replay').onclick=open;$('#pp').onclick=toggle;$('#close').onclick=shut;$('#again').onclick=()=>{ft=0;go();$('#pp').focus({preventScroll:true})};$('#try').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();shut()};
seek.oninput=()=>{ft=+seek.value;end.hidden=true;if(run)go();draw()};
$('#snd').onclick=()=>{mute=!mute;if(gain)gain.gain.value=mute?0:.9;hero.classList.toggle('muted',mute);$('#snd').setAttribute('aria-label',mute?'Zapnout zvuk':'Vypnout zvuk')};
$('#full').hidden=!hero.requestFullscreen;$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():hero.requestFullscreen();
cv.onclick=gl.onclick=()=>{if(mode=='film')toggle()};
addEventListener('keydown',e=>{if(mode!=='film'||e.ctrlKey||e.metaKey)return;const i=e.target.tagName;if(e.key==' '&&i!='BUTTON'&&i!='A'){e.preventDefault();toggle()}else if(i!='INPUT'&&/^Arrow(Left|Right)$/.test(e.key)){ft=cl(ft+(e.key=='ArrowRight'?3:-3),0,Film.T);if(run)go();draw()}else if(e.key=='Escape'&&!document.fullscreenElement)shut();wake()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)halt()});
function draw(){if(!W)return;if(mode=='film'){Film.draw(x,W,H,ft);seek.value=ft;out.textContent='0:'+String(Math.floor(ft)).padStart(2,'0')}else paint()}
let on=false;function kick(){if(!on&&vis){on=true;last=0;requestAnimationFrame(loop)}}
function loop(t){if(!vis&&mode!='film'||calm&&mode=='idle'){on=false;if(calm)draw();return}
  const dt=last?Math.min(t-last,80):16;last=t;if(!t0)t0=t;
  if(dt>30)slow++;else slow=Math.max(0,slow-.5);if(slow>24&&scale>.5){scale*=.8;slow=0;size()}
  if(mode=='film'){if(run){ft=now();if(ft>=Film.T){ft=Film.T;halt();hero.classList.remove('idle');end.hidden=false;$('#try').focus({preventScroll:true})}draw()}}
  else{pos+=dt*.0085;wiper(t);if(t-refog>120&&t-t0>6000){refog=t;fogUp(.0085)}draw()}
  requestAnimationFrame(loop)}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis&&run)halt();kick()},{threshold:.02}).observe(hero);
new ResizeObserver(size).observe(hero);(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{size();kick()});
/* ---------- menu ---------- */
const bg=$('.burger'),nav=$('#menu'),men=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};bg.onclick=()=>men(!nav.classList.contains('open'));nav.onclick=e=>{if(e.target.tagName=='A')men(false)};addEventListener('keydown',e=>{if(e.key=='Escape')men(false)});
/* ---------- výhled na 13 týdnů ---------- */
const flow=[-.35,-.45,-.3,.5,-.55,-.7,-.45,.6,.35,.3,.25,.45,.4],svg=$('#chart'),RES=2,X=i=>46+i*56.5,wk=n=>n+(n<5?' týdny':' týdnů'),Y=v=>372-(v+.6)*49,NS='http://www.w3.org/2000/svg';
const mk=(n,a,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;svg.append(e);return e};
for(const v of[0,2,4,6]){if(v!=2)mk('line',{x1:46,x2:724,y1:Y(v),y2:Y(v),stroke:v?'#dbe7e0':'#8fa69b'});mk('text',innerWidth>820?{x:0,y:Y(v)+5}:{x:46,y:Y(v)-9},v?v+' mil.':'0')}
for(let i=0;i<13;i++)if(innerWidth>820||i%2==0)mk('text',{x:X(i),y:408,'text-anchor':'middle'},i+1+'.');
const ar=mk('path',{fill:'#1d5b45',opacity:.1});mk('line',{x1:46,x2:724,y1:Y(RES),y2:Y(RES),stroke:'#b85410','stroke-width':2,'stroke-dasharray':'7 7'});mk('text',{x:724,y:Y(RES)-9,'text-anchor':'end',style:'fill:#9c450b'},'rezerva 2 mil.');
const gh=mk('path',{fill:'none',stroke:'#84a99a','stroke-width':2.5,'stroke-dasharray':'3 7','stroke-linecap':'round'}),ln=mk('path',{fill:'none',stroke:'#1d5b45','stroke-width':6,'stroke-linejoin':'round','stroke-linecap':'round'}),dot=mk('circle',{r:11,stroke:'#fff','stroke-width':4}),lab=mk('text',{'text-anchor':'middle',style:'font-weight:650;font-size:21px;fill:#14231d'});
const calc=s=>{let v=5.2;return flow.map((f,i)=>{v+=f;if(s.clovek&&i>=2)v-=.025;if(s.stroj&&i==4)v-=1.4;if(s.pozde){if(i==3)v-=1.1;if(i==7)v+=1.1}return v})};
const pth=v=>v.map((y,i)=>(i?'L':'M')+X(i)+' '+Y(y).toFixed(1)).join('');const B0=calc({});let cur=B0.slice(),an=0;gh.setAttribute('d',pth(B0));const cz=v=>v.toFixed(1).replace('.',',').replace('-','−');
function show(v){ln.setAttribute('d',pth(v));ar.setAttribute('d',pth(v)+`L${X(12)} ${Y(0)}L${X(0)} ${Y(0)}Z`);const m=v.indexOf(Math.min(...v));dot.setAttribute('cx',X(m));dot.setAttribute('cy',Y(v[m]));dot.setAttribute('fill',v[m]<RES?'#b85410':'#1d5b45');lab.setAttribute('x',X(m));lab.setAttribute('y',Y(v[m])+(v[m]<.4?-20:36));lab.textContent=cz(v[m])+' mil.'}
function sim(){const s={};document.querySelectorAll('.opts input').forEach(i=>s[i.value]=i.checked);const to=calc(s),fr=cur.slice(),m=to.indexOf(Math.min(...to)),d=to[m]-RES,ver=$('#verdict');
  ver.innerHTML=`Nejméně bude na účtu v ${m+1}. týdnu: ${cz(to[m])} mil. Kč.<span>${to[m]<0?'Peníze by došly. Víte to '+wk(m+1)+' předem.':d<-.04?'Pod rezervou o '+cz(-d)+' mil. Kč. Víte to '+wk(m+1)+' předem.':'Rezerva drží, zbývá nad ní '+cz(d)+' mil. Kč.'}</span>`;ver.classList.toggle('bad',d<-.04);
  cancelAnimationFrame(an);const st=performance.now();(function f(n){const k=calm?1:ss(0,450,n-st);cur=to.map((v,i)=>fr[i]+(v-fr[i])*k);show(cur);if(k<1)an=requestAnimationFrame(f)})(st)}
document.querySelectorAll('.opts input').forEach(i=>i.onchange=sim);sim();
/* ---------- AI vypínač, hodiny, dotazník ---------- */
$('#ai').onchange=e=>{const o=e.target.checked;$('#report').classList.toggle('off',!o);$('#report .ai dd').setAttribute('aria-hidden',!o);$('#aitx').textContent=o?'AI je zapnutá. Zkuste ji vypnout.':'AI je vypnutá. Čísla zůstala stejná.'};
const ce=$('#cells');ce.innerHTML=Array.from({length:298},(_,i)=>`<i style="--n:${i}"></i>`).join('');const hrs=(a,b)=>{[...ce.children].forEach((c,i)=>c.className=i<a?'a':i<b?'b':'');$('#hnum').textContent=a+' až '+b};
document.querySelectorAll('[name=h]').forEach(r=>r.onchange=()=>hrs(...r.value.split(',').map(Number)));
if(calm)hrs(94,97);else new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();hrs(...$('[name=h]:checked').value.split(',').map(Number))}},{threshold:.3}).observe(ce);
$('#fit').onchange=e=>{const s=[...document.querySelectorAll('[name=s]:checked')].map(i=>i.value),a=$('[name=a]:checked'),T={ano:'To je ideální výchozí stav. Proveditelnost guberno i tak ověří předem.',ne:'Guberno prověří, jestli jde data přenášet jinou automatickou cestou.',nevim:'Nevadí, vyjasní se to při posouzení. Stačí znát název a verzi systému.'};
  $('#fitout').textContent=!s.length&&!a?'Vyberte systémy a přístup k datům.':(s.length?'K napojení: '+s.join(', ')+'. ':'')+(a?T[a.value]:'Ještě vyberte, jestli mají přístup k datům.')};
$('#fit').onsubmit=e=>e.preventDefault();
})();
