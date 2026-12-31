/* Film: každý snímek je funkcí času, takže jde přetáčet i vyrenderovat do MP4. */
(function(){
const {scene,cabin,logo,mirrorBox,rr,cl,mix,ss,dcx}=Road,T=34;
// rychlost v čase -> poloha
const K=[[0,15],[7,17],[9,22],[11.9,29],[12.75,0],[14.1,0],[14.6,-70],[16,-150],[16.75,0],[17,0],[19,8],[21,14],[24,17],[27,30],[29.5,30],[34,15]];
const vel=t=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return mix(a[1],b[1],ss(a[0],b[0],t))}return K[K.length-1][1]};
const N=T*60,PT=[0];for(let i=1;i<=N;i++)PT.push(PT[i-1]+vel((i-.5)/60)/60);
const raw=t=>{const x=cl(t*60,0,N),i=Math.min(x|0,N-1);return mix(PT[i],PT[i+1],x-i)};
// přetočení skončí přesně na začátku
const back=raw(17),stop=raw(13),k2=stop/(stop-back);
const pos=t=>t<13?raw(t):t<17?stop-(stop-raw(t))*k2:raw(t)-back;
const Z=stop+(17),STEP=Z/7;
const months=['srpen','září','říjen','listopad'];
const CAP=[
 [.35,3.9,['Řídili byste auto','jen podle zrcátka?']],
 [4.7,8.1,['Účetnictví ukazuje,','kde jste byli.']],
 [8.7,11.5,['Jenže firma','jede dopředu.']],
 [12.75,14.15,['Pozdě.']],
 [16.9,21.2,['guberno ukáže','13 týdnů dopředu.']],
 [21.6,23.3,['Čísla spočte kód.']],
 [23.5,25.3,['Vysvětlí AI.']],
 [25.5,27.7,['Rozhodne člověk.']],
 [28.1,30.6,['A jedete dál.']]];
const LOW=[5.8,5.1,4.6,3.9,3.4,2.6,1.6,2.4,2.9,3.5,3.8,4.4,4.9],FIX=[5.8,5.1,4.6,3.9,3.5,3.1,2.9,2.7,2.6,3.2,3.7,4.3,4.9];
function panel(c,W,H,t){
  const a=ss(21.1,21.7,t)*(1-ss(28,28.5,t));if(a<=0)return;const port=H>W,w=port?W*.88:Math.min(W*.42,H*.8),h=w*.6,x=port?W*.06:W*.93-w,y=(port?H*.93-h:H*.9-h)+(1-a)*H*.06,u=w/100;
  c.save();c.globalAlpha=a;c.shadowColor='rgba(16,48,36,.28)';c.shadowBlur=u*5;c.shadowOffsetY=u*1.6;c.fillStyle='#fff';rr(c,x,y,w,h,u*3);c.fill();c.shadowColor='transparent';
  const fix=ss(26.2,27.1,t),dr=ss(21.4,22.6,t),gx=x+u*6,gy=y+u*10.5,gw=w-u*12,gh=u*24,Y=v=>gy+gh-((v-.9)/5.1)*gh;
  c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#14231d';c.font=`650 ${u*3.5}px Inter`;c.fillText('Peníze na účtu, 13 týdnů',gx,y+u*7);
  c.textAlign='right';c.fillStyle='#5b6f67';c.font=`450 ${u*2.7}px Inter`;c.fillText('ilustrativní data',x+w-u*6,y+u*7);
  c.strokeStyle='#b85410';c.lineWidth=u*.3;c.setLineDash([u*1.1,u*1.1]);c.beginPath();c.moveTo(gx,Y(2));c.lineTo(gx+gw,Y(2));c.stroke();c.setLineDash([]);
  c.fillStyle='#9c450b';c.font=`500 ${u*2.5}px Inter`;c.textAlign='left';c.fillText('rezerva',gx,Y(2)+u*3.1);
  const V=LOW.map((v,i)=>mix(v,FIX[i],fix)),X=i=>gx+gw*(i+.5)/13;
  c.save();c.beginPath();c.rect(gx-u,gy-u*4,(gw+u*2)*dr,gh+u*8);c.clip();c.strokeStyle='#1d5b45';c.lineWidth=u*.95;c.lineJoin=c.lineCap='round';c.beginPath();V.forEach((v,i)=>i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v)));c.stroke();c.restore();
  const m=ss(22.3,22.7,t);if(m>0){const r=u*(1.7+.4*Math.sin(t*6)*(1-fix));c.fillStyle=fix>.5?'#1d5b45':'#b85410';c.beginPath();c.arc(X(6),Y(V[6]),r*m,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=u*.6;c.stroke()}
  const row=(i,t0,tag,txt,on)=>{const q=ss(t0,t0+.45,t);if(q<=0)return;const yy=y+u*(40.5+i*6.6);c.globalAlpha=a*q;c.fillStyle='#e1efe7';rr(c,gx,yy-u*3.2,u*13,u*4.9,u*2.45);c.fill();c.fillStyle='#1d5b45';c.textAlign='center';c.font=`650 ${u*2.7}px Inter`;c.fillText(tag,gx+u*6.5,yy+u*.25);c.textAlign='left';c.fillStyle='#22332c';c.font=`500 ${u*3}px Inter`;c.fillText(txt,gx+u*15.5,yy+u*.35);c.globalAlpha=a};
  row(0,22.4,'Kód','7. týden: '+(fix>.5?'2,9':'1,6')+' mil. Kč');row(1,23.7,'AI','Pod rezervu vás stáhne nákup materiálu.');
  const q=ss(25.4,25.85,t);if(q>0){const press=ss(26,26.1,t)*(1-ss(26.15,26.35,t)),bw=u*46,bh=u*6.6,bx=gx+u*15.5,by=y+u*49.8;c.globalAlpha=a*q;c.fillStyle='#e1efe7';rr(c,gx,by+u*.8,u*13,u*4.9,u*2.45);c.fill();c.fillStyle='#1d5b45';c.textAlign='center';c.font=`650 ${u*2.7}px Inter`;c.fillText('Vy',gx+u*6.5,by+u*4.25);
    c.save();c.translate(bx+bw/2,by+bh/2);c.scale(1-press*.05,1-press*.05);c.fillStyle='#1d5b45';rr(c,-bw/2,-bh/2,bw,bh,bh/2);c.fill();c.fillStyle='#fff';c.font=`600 ${u*3}px Inter`;c.fillText(fix>.4?'Schváleno':'Posunout nákup o 2 týdny',0,u*1.05);c.restore();
    const cm=ss(25.5,26,t),px=mix(x+w*.98,bx+bw*.74,cm),py=mix(y+h*1.12,by+bh*.62,cm);c.fillStyle='#14231d';c.strokeStyle='#fff';c.lineWidth=u*.5;c.beginPath();c.moveTo(px,py);c.lineTo(px,py+u*5.2);c.lineTo(px+u*1.3,py+u*4);c.lineTo(px+u*2.3,py+u*6);c.lineTo(px+u*3.3,py+u*5.5);c.lineTo(px+u*2.4,py+u*3.6);c.lineTo(px+u*3.9,py+u*3.5);c.closePath();c.stroke();c.fill()}
  c.restore()}
function caption(c,W,H,t){
  const port=H>W;for(const[a,b,L]of CAP){if(t<a||t>b)continue;const i=ss(a,a+.35,t),o=ss(b-.25,b,t),late=L[0]=='Pozdě.',s=(port?W*.088:Math.min(W*.056,H*.1))*(late?1.7:1);
    c.save();c.textAlign='left';c.textBaseline='alphabetic';c.font=`650 ${s}px Inter`;if('letterSpacing'in c)c.letterSpacing=(-s*.035)+'px';
    const y0=late?H*(port?.66:.6):a==4.7?H*(port?.72:.76):port?H*(t<14.2?.31:.13):H*(t<14.2?.37:.19);
    L.forEach((l,j)=>{const q=ss(a+j*.14,a+.42+j*.14,t);c.globalAlpha=q*(1-o);c.fillStyle=late?'#a84a0c':'#123d2e';c.fillText(l,W*.065,y0+j*s*1.12+(1-q)*s*.35)});c.restore()}}
function draw(c,W,H,t){
  t=cl(t,0,T);const p=pos(t),first=t<16.1;
  const fog=first?1:1-ss(16.9,19.6,t),crane=ss(17,20.2,t),fin=ss(29.4,32,t);
  const z=ss(3.9,5.6,t)*(1-ss(7.9,8.9,t)),m=mirrorBox(W,H);
  const signs=[];
  if(first)signs.push({z:Z,kind:'low',text:'7. týden',sub:'nejméně na účtu',side:-1,vis:.45,off:H>W?1.2:6.4});
  else for(let i=1;i<=17;i++){const pop=ss(0,1,(t-17.5-i*.13)/.4),low=i==7;signs.push({z:STEP*i,kind:low?(t>26.6?'ok':'low'):'week',text:i+'. týden',sub:low?(t>26.6?'rezerva drží':'nejméně na účtu'):'',pop:i>13?0:pop*(low?1+.12*Math.sin(cl((t-26.55)/.4)*Math.PI):1),side:low?-1:i%2?1:-1,off:low?8.6:7.4})}
  const mon=months.map((x,i)=>({z:-6-(3-i)*27+Math.floor((p+20)/108)*0,kind:'month',text:x,side:i%2?1:-1,off:6.4}));
  // v zrcátku měsíce ubíhají pořád dokola
  const M=[];for(let n=Math.floor((p-190)/30);n*30<p-3;n++)M.push({z:n*30,kind:'month',text:months[((n%4)+4)%4],side:n%2?1:-1,off:6.6});
  const br=ss(12,12.3,t)*(1-ss(12.8,13.3,t)),shake=br*Math.sin(t*71)*H*.004;
  c.save();c.fillStyle='#e5eee9';c.fillRect(0,0,W,H);
  if(z>0){const k=1+z*(H>W?.5:.85);c.translate(mix(0,W*.5-m.x*k,z),mix(0,H*(H>W?.45:.42)-m.y*k,z));c.scale(k,k)}
  c.translate(Math.round(shake),Math.round(br*H*.012));
  scene(c,W,H,{pos:p,fog,camY:mix(1.5,mix(8.5,15,fin),crane),hor:mix(.45,.4,crane)-br*.03,signs,warm:ss(26,31,t),f:.86});
  if(t<19.5)cabin(c,W,H,{pos:p,cabin:1-ss(16.9,18.5,t),months:M,steer:dcx(p)*2.2+shake*.01});
  c.restore();
  // rychlé přetočení
  const rw=ss(14.2,14.6,t)*(1-ss(16.2,16.8,t));if(rw>0){c.fillStyle=`rgba(229,238,233,${rw*.55})`;c.fillRect(0,0,W,H);c.strokeStyle=`rgba(29,91,69,${rw*.2})`;c.lineWidth=H*.002;for(let i=0;i<26;i++){const y=H*((i*.618)%1),x=((i*.37-t*2.4)%1+1)%1*W*1.4-W*.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+W*(.1+(i%5)*.05),y);c.stroke()}
    const s=Math.min(W,H)*.2;logo(c,W/2-s/2,H/2-s/2,s,[0,1,2,3].map(i=>rw*ss(14.5+i*.16,14.85+i*.16,t)))}
  panel(c,W,H,t);
  if(fin>0){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(243,248,245,${.96*fin})`);g.addColorStop(.55,`rgba(243,248,245,${.72*fin})`);g.addColorStop(1,`rgba(243,248,245,0)`);c.fillStyle=g;c.fillRect(0,0,W,H);
    const s=Math.min(W*.13,H*.15),f=s*.8,q=ss(30.9,31.5,t);c.font=`300 ${f}px Inter`;if('letterSpacing'in c)c.letterSpacing='-1px';const tw=c.measureText('guberno').width,x=W/2-(s*1.28+tw)/2,y=H*.2;
    logo(c,x,y,s,[0,1,2,3].map(i=>ss(30.2+i*.13,30.6+i*.13,t)));c.globalAlpha=q;c.fillStyle='#14231d';c.textAlign='left';c.textBaseline='middle';c.fillText('guberno',x+s*1.28,y+s*.5);
    if('letterSpacing'in c)c.letterSpacing='0px';c.textAlign='center';c.font=`500 ${Math.min(W*.045,H*.044)}px Inter`;c.fillStyle='#1d5b45';c.globalAlpha=ss(31.4,32,t);c.fillText('Ukáže, kam se vydat.',W/2,y+s*1.62);c.globalAlpha=1}
  else caption(c,W,H,t)}
/* Zvuk se spočítá v prohlížeči, žádný soubor se nestahuje. */
async function sound(rate=32000){
  const A=new OfflineAudioContext(2,T*rate,rate),out=A.createDynamicsCompressor();out.connect(A.destination);
  const G=(v,to=out)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g};
  const nb=A.createBuffer(1,rate*4,rate),nd=nb.getChannelData(0);let sd=7;for(let i=0;i<nd.length;i++){sd=(sd*16807)%2147483647;nd[i]=sd/1073741823-1}
  const noise=(type,f,q,g)=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start();return b};
  const eg=G(0),lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=230;lp.connect(eg);
  const os=[1,1.5,2.01].map((m,i)=>{const o=A.createOscillator();o.type=i?'triangle':'sawtooth';o.connect(G([.5,.4,.2][i],lp));o.start();return[o,m]});
  const wg=G(0),wb=noise('bandpass',420,.6,wg);
  for(let t=0;t<T;t+=.1){const v=Math.abs(vel(t)),x=Math.min(v,40)/40,open=ss(17,19,t),end=1-ss(31,33.6,t);
    os.forEach(([o,m])=>o.frequency.linearRampToValueAtTime((38+x*58)*m,t+.1));eg.gain.linearRampToValueAtTime((v<.5?.05:.2)*(1-open*.72)*end*(t<.4?t*2.5:1),t+.1);
    wg.gain.linearRampToValueAtTime((.015+x*.1)*(1+open*.25)*end,t+.1);wb.frequency.linearRampToValueAtTime(300+x*700+open*400,t+.1)}
  const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const tone=(t,f,p,d,type='sine',a=.008)=>{const g=G(0),o=A.createOscillator();o.type=type;o.frequency.value=f;o.connect(g);env(g,t,a,p,d);o.start(t);o.stop(t+a+d+.05);return o};
  // napětí v mlze
  [0,.72].forEach(k=>{for(let t=.8+k*.25;t<11.8;t+=t>8.6?.72:1.44)tone(t,k?49:55,k?.12:.2,.28)});
  {const g=G(0);noise('bandpass',2100,5,g);env(g,12.05,.08,.13,.75);tone(12.7,46,.5,.6)}
  {const g=G(0),b=noise('bandpass',400,2,g);b.frequency.setValueAtTime(3200,14.2);b.frequency.exponentialRampToValueAtTime(300,16.5);env(g,14.2,.9,.16,1.6)}
  [523.3,659.3,784,1046.5].forEach((f,i)=>tone(14.6+i*.16,f,.09,.5,'triangle'));
  // otevření výhledu
  const pad=(t,d,F,v)=>F.forEach((f,i)=>[-.6,.6].forEach(q=>{const g=G(0),o=A.createOscillator(),l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=900;o.type='sawtooth';o.frequency.value=f+q;o.connect(l);l.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.2);g.gain.setValueAtTime(v,t+d-1);g.gain.linearRampToValueAtTime(0,t+d+.6);o.start(t);o.stop(t+d+.7)}));
  pad(16.9,4.4,[130.8,196,246.9,329.6],.034);pad(21.2,4.3,[110,164.8,261.6,329.6],.032);pad(25.4,3.2,[87.3,174.6,261.6,329.6],.034);pad(28.4,5,[130.8,196,261.6,392],.038);
  [261.6,293.7,329.6,392,440,523.3,370,587.3,659.3,784,880,1046.5,1174.7].forEach((f,i)=>tone(17.72+(i+1)*.13,f,i==6?.1:.055,.9,i==6?'triangle':'sine'));
  tone(22.4,659,.07,.4);tone(23.7,784,.07,.4);tone(26.05,1500,.07,.06,'square');tone(26.3,784,.09,.8);tone(26.45,1046.5,.09,1.1);
  [523.3,784,659.3,1046.5].forEach((f,i)=>tone(30.2+i*.13,f,.08,1.6));
  return A.startRendering()}
window.Film={T,draw,sound,pos,Z,STEP};
})();
