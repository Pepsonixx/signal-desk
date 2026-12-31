/* Kreslí silnici, krajinu, zrcátko a kabinu. Stejný kód používá úvod i film. */
(function(){
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const C=(a,b,t)=>`rgb(${mix(a[0],b[0],t)|0},${mix(a[1],b[1],t)|0},${mix(a[2],b[2],t)|0})`;
const FOG=[229,238,233];
const cx=z=>15*Math.sin(z/118)+7*Math.sin(z/57+1.3), hy=z=>4.2*Math.sin(z/121+.7)+1.5*Math.sin(z/49);
const dcx=z=>(cx(z+.5)-cx(z-.5)), dhy=z=>(hy(z+.5)-hy(z-.5));
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const D=[];for(let d=1.1;d<1000;d=d*1.065+.22)D.push(d);
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function sign(c,s,x,y,k,a){
  const p=s.pop==null?1:s.pop;if(p<=0)return;const low=s.kind=='low',ok=s.kind=='ok',mon=s.kind=='month';
  const w=(low||ok?6.4:mon?4.4:4.1)*k,h=(low||ok?2.7:1.75)*k,post=(low||ok?2.1:1.5)*k,H=(post+h)*p;
  c.globalAlpha=a;c.fillStyle='#4d625a';const pw=Math.max(.16*k,.7);
  c.fillRect(x-w*.32,y-H,pw,H);c.fillRect(x+w*.32-pw,y-H,pw,H);
  c.fillStyle=low?'#b85410':ok?'#1d5b45':'#fff';rr(c,x-w/2,y-H,w,h,.28*k);c.fill();
  if(k>3){c.lineWidth=.1*k;c.strokeStyle=low||ok?'rgba(255,255,255,.75)':'#1d5b45';rr(c,x-w/2+.16*k,y-H+.16*k,w-.32*k,h-.32*k,.18*k);c.stroke()}
  if(h>9){c.fillStyle=low||ok?'#fff':'#123d2e';c.textAlign='center';c.textBaseline='middle';
    if(s.sub){c.font=`700 ${h*.36}px Inter`;c.fillText(s.text,x,y-H+h*.34);c.font=`500 ${h*.235}px Inter`;c.fillText(s.sub,x,y-H+h*.68)}
    else{c.font=`650 ${h*(mon?.46:.42)}px Inter`;c.fillText(s.text,x,y-H+h*.52)}}
  c.globalAlpha=1}
function tree(c,x,y,k,n,f){
  const v=hash(n+.3),t=hash(n+.7),H=(4.5+v*5)*k,base=[[63,112,84],[84,132,92],[46,94,74],[112,148,98]][(t*4)|0];
  c.fillStyle=C([60,100,78],FOG,cl(f+.35));c.beginPath();c.ellipse(x+H*.16,y,H*.34,H*.05,0,0,7);c.fill();
  c.fillStyle=C([82,78,62],FOG,f);c.fillRect(x-H*.02,y-H*.3,Math.max(H*.04,.6),H*.3);
  const slim=t>.55,w=H*(slim?.17:.34),h=H*(slim?.43:.33);
  c.fillStyle=C(base,FOG,f);c.beginPath();c.ellipse(x,y-H*.2-h,w,h,0,0,7);c.fill();
  c.fillStyle=C(base.map(q=>q+24),FOG,f);c.beginPath();c.ellipse(x-w*.24,y-H*.24-h*1.08,w*.62,h*.72,0,0,7);c.fill()}
/* S: pos, dir, fog(0-1), camY, hor, signs, warm, roll */
function scene(c,W,H,S){
  const dir=S.dir||1,p=S.pos,F=(S.f||.86)*Math.max(W,H*1.05),hor=H*(S.hor||.45),cy=S.camY||1.5,head=dcx(p),pit=dir*dhy(p)*.8,den=mix(.0011,.052,Math.pow(S.fog||0,1.7)),warm=S.warm||0;
  const fogA=d=>1-Math.exp(-d*den),c0=cx(p),h0=hy(p);
  const P=(d,X,Y)=>{const w=p+dir*d,k=F/d;return[W/2+(cx(w)-c0-dir*head*d+X)*k,hor-(hy(w)-h0-pit*d-cy+(Y||0))*k,k]};
  const sf=ss(.15,.9,S.fog||0);
  let g=c.createLinearGradient(0,0,0,hor*1.08);
  g.addColorStop(0,C([170,205,208],FOG,sf));g.addColorStop(.62,C([214,230,226],FOG,sf));g.addColorStop(1,C(warm?[mix(236,252,warm),mix(242,228,warm),mix(234,194,warm)]:[236,242,234],FOG,sf));
  c.fillStyle=g;c.fillRect(0,0,W,H);
  if(sf<.98){const sx=W*.72-dir*head*F*.5,sy=hor*.62,R=H*.5;g=c.createRadialGradient(sx,sy,0,sx,sy,R);const a=(1-sf)*(.5+.4*warm);g.addColorStop(0,`rgba(255,249,226,${a})`);g.addColorStop(.1,`rgba(255,246,220,${a*.75})`);g.addColorStop(1,'rgba(255,246,220,0)');c.fillStyle=g;c.fillRect(0,0,W,hor*1.1);
    for(let l=0;l<3;l++){const off=-dir*head*F*(.72+l*.1)+dir*p*.02*l,A=H*(.13-l*.032),col=[[176,205,196],[142,180,162],[108,154,130]][l];
      c.fillStyle=C(col,FOG,cl(sf+.12*(2-l)));c.beginPath();c.moveTo(0,hor+H*.2);
      for(let x=0;x<=W+12;x+=12){const u=(x-off)/H*2.1+l*7.7;c.lineTo(x,hor+H*.022*l-A*(.52+.3*Math.sin(u*.9)+.18*Math.sin(u*2.3+l)))}
      c.lineTo(W,hor+H*.2);c.fill()}}
  // věci u cesty
  const ob=[],far=S.fog>.5?160:760;
  for(let n=Math.ceil((dir>0?p:p-far)/9),e=(dir>0?p+Math.min(far,330):p);n*9<e;n++)ob.push({d:dir*(n*9-p),t:0});
  for(let n=Math.floor((dir>0?p:p-far)/14),e=(dir>0?p+far:p);n*14<e;n++)for(const sd of[-1,1]){const q=n*2+(sd>0?1:0);if(hash(q)>.42)ob.push({d:dir*(n*14+hash(q+.1)*9-p),t:1,x:sd*(13+Math.pow(hash(q+.2),1.6)*62),n:q})}
  for(let n=Math.floor((dir>0?p:p-200)/24),e=(dir>0?p+200:p);n*24<e;n++)ob.push({d:dir*(n*24-p),t:2});
  for(const s of S.signs||[])ob.push({d:dir*(s.z-p),t:3,s});
  const o=ob.filter(a=>a.d>1.6).sort((a,b)=>b.d-a.d);let oi=0;
  const quad=(a,b,x0,x1,ka,kb,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(b[0]+x0*b[2],b[1]);c.lineTo(b[0]+x1*b[2],b[1]);c.lineTo(a[0]+x1*a[2],a[1]);c.lineTo(a[0]+x0*a[2],a[1]);c.fill()};
  const PI=(d)=>{const a=P(d,0);a[1]=Math.round(a[1]);return a};let B=PI(D[D.length-1]);
  c.fillStyle=C([140,178,146],FOG,cl(fogA(700)));c.fillRect(0,B[1],W,2);
  for(let i=D.length-2;i>=0;i--){
    const A=PI(D[i]),f=fogA(D[i]),near=cl(1-D[i]/240);
    if(A[1]>B[1]&&B[1]<H+4){
      const gr=[mix(140,126,near),mix(178,168,near),mix(146,130,near)];
      c.fillStyle=C(gr,FOG,f);c.fillRect(0,B[1],W,A[1]-B[1]);
      const st=C([gr[0]-13,gr[1]-10,gr[2]-12],FOG,f),yl=C([194,200,142],FOG,f);
      quad(A,B,-46,-26,0,0,yl);quad(A,B,-22,-14,0,0,st);quad(A,B,18,30,0,0,st);quad(A,B,44,80,0,0,st);quad(A,B,-120,-76,0,0,st);
      quad(A,B,-5.4,5.4,0,0,C([176,196,170],FOG,f));
      quad(A,B,-4,4,0,0,C([104,118,114],FOG,f));
      if(D[i]<420){const e=C([238,242,238],FOG,f);quad(A,B,-3.72,-3.55,0,0,e);quad(A,B,3.55,3.72,0,0,e)}
    }
    while(oi<o.length&&o[oi].d>=D[i]){const q=o[oi++],f=fogA(q.d);if(f>.985)continue;
      if(q.t==0){const a=P(q.d,0),b=P(q.d+4.2,0);if(a[1]>b[1])quad(a,b,-.1,.1,0,0,C([246,248,245],FOG,f))}
      else if(q.t==1){const a=P(q.d,q.x);if(a[0]>-200&&a[0]<W+200)tree(c,a[0],a[1],a[2],q.n,f)}
      else if(q.t==2){for(const x of[-5,5]){const a=P(q.d,x),k=a[2];if(k>2){c.fillStyle=C([244,246,243],FOG,f);c.fillRect(a[0]-.07*k,a[1]-k,.14*k,k);c.fillStyle=C(x>0?[184,84,16]:[40,60,52],FOG,f);c.fillRect(a[0]-.07*k,a[1]-.86*k,.14*k,.2*k)}}}
      else{const a=P(q.d,(q.s.side||1)*(q.s.off||7.6));sign(c,q.s,a[0],a[1],a[2],Math.pow(1-f,q.s.vis||.8)*ss(1.6,5,q.d))}}
    if(A[1]!==B[1]||B[1]>H)B=A;}
  if(S.fog>.02){g=c.createLinearGradient(0,hor-H*.16,0,hor+H*.3);const a=ss(0,1,S.fog)*.9;g.addColorStop(0,`rgba(229,238,233,0)`);g.addColorStop(.45,`rgba(229,238,233,${a})`);g.addColorStop(1,`rgba(229,238,233,0)`);c.fillStyle=g;c.fillRect(0,hor-H*.16,W,H*.46)}
}
function mirrorBox(W,H){const port=H>W;const w=port?W*.62:Math.min(W*.33,H*.62),h=w*.36;return{x:port?W*.5:W*.725,y:(port?H*.13:H*.2),w,h}}
/* kabina: v 0 = pryč, 1 = na místě */
function cabin(c,W,H,S){
  const v=S.cabin;if(v<=0)return;const o=1-v,port=H>W;
  c.save();c.translate(0,-o*H*.55);
  const m=mirrorBox(W,H);
  c.fillStyle='#17221e';c.beginPath();c.moveTo(-5,-H);c.lineTo(W+5,-H);c.lineTo(W+5,H*.05);c.quadraticCurveTo(W/2,H*.085,-5,H*.05);c.fill();
  c.fillStyle='#22302b';c.beginPath();c.moveTo(m.x-m.w*.035,H*.05);c.lineTo(m.x+m.w*.035,H*.05);c.lineTo(m.x+m.w*.022,m.y-m.h*.4);c.lineTo(m.x-m.w*.022,m.y-m.h*.4);c.fill();
  c.fillStyle='rgba(16,38,30,.16)';rr(c,m.x-m.w/2+m.w*.01,m.y-m.h/2+m.h*.12,m.w,m.h,m.h*.36);c.fill();
  c.fillStyle='#1b2723';rr(c,m.x-m.w/2,m.y-m.h/2,m.w,m.h,m.h*.36);c.fill();
  const b=m.h*.08,iw=m.w-2*b,ih=m.h-2*b;c.save();rr(c,m.x-iw/2,m.y-ih/2,iw,ih,ih*.33);c.clip();c.translate(Math.round(m.x-iw/2),Math.round(m.y-ih/2));
  scene(c,iw,ih,{pos:S.pos,dir:-1,fog:.06,camY:1.9,hor:.4,f:.8,signs:S.months||[]});
  let g=c.createLinearGradient(0,0,iw,ih);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.3,'rgba(255,255,255,.02)');g.addColorStop(1,'rgba(18,61,46,.2)');c.fillStyle=g;c.fillRect(0,0,iw,ih);c.restore();c.restore();
  c.save();c.translate(0,o*H*.6);
  const top=H*(port?.83:.8);
  g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,'#2a3a34');g.addColorStop(.25,'#1b2723');g.addColorStop(1,'#111a17');
  c.fillStyle=g;c.beginPath();c.moveTo(-5,top+H*.055);c.quadraticCurveTo(W*.28,top-H*.045,W*.55,top+H*.01);c.quadraticCurveTo(W*.85,top+H*.03,W+5,top+H*.05);c.lineTo(W+5,H*2);c.lineTo(-5,H*2);c.fill();
  const R=port?W*.36:H*.36,wx=W*(port?.5:.31),wy=H*(port?1.02:1.06);
  c.save();c.translate(wx,wy);c.rotate(S.steer||0);c.lineCap='round';
  c.strokeStyle='#0d1512';c.lineWidth=R*.15;c.beginPath();c.arc(0,0,R,0,7);c.stroke();
  c.strokeStyle='#33463f';c.lineWidth=R*.03;c.beginPath();c.arc(0,-R*.01,R*1.035,Math.PI*1.08,Math.PI*1.92);c.stroke();
  c.strokeStyle='#131d19';c.lineWidth=R*.17;c.beginPath();c.moveTo(-R*.95,0);c.lineTo(R*.95,0);c.stroke();
  c.fillStyle='#1a2622';rr(c,-R*.36,-R*.27,R*.72,R*.54,R*.17);c.fill();logo(c,-R*.13,-R*.13,R*.26);c.restore();
  c.restore();
  c.fillStyle='#17221e';c.beginPath();c.moveTo(-5-o*W*.2,0);c.lineTo(W*.022-o*W*.2,0);c.lineTo(-5-o*W*.2,H*.62);c.fill();
  c.beginPath();c.moveTo(W+5+o*W*.2,0);c.lineTo(W*.978+o*W*.2,0);c.lineTo(W+5+o*W*.2,H*.62);c.fill();
}
function logo(c,x,y,s,a=[1,1,1,1]){const g=s*.1,q=(s-g)/2,co=['#2b7a5d','#c65d14','#3f8d6e','#84b89f'];
  [[0,0],[1,0],[0,1],[1,1]].forEach((p,i)=>{if(a[i]<=0)return;const k=a[i],px=x+p[0]*(q+g)+q/2,py=y+p[1]*(q+g)+q/2;c.fillStyle=co[i];rr(c,px-q/2*k,py-q/2*k,q*k,q*k,q*.16);c.fill();
    if(i==1){c.strokeStyle='#fff';c.lineWidth=q*.12*k;c.lineCap=c.lineJoin='round';const u=q*.22*k;c.beginPath();c.moveTo(px-u,py+u);c.lineTo(px+u,py-u);c.moveTo(px-u*.35,py-u);c.lineTo(px+u,py-u);c.lineTo(px+u,py+u*.35);c.stroke()}})}
window.Road={scene,cabin,logo,mirrorBox,rr,cl,mix,ss,dcx,cx};
})();
