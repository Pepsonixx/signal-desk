import cv2,numpy as np
from PIL import Image
from cut import spl,save
P='/home/claude/e4/site/img/p/'
def spread(rgb,ok):
    f=rgb.astype(np.float32)*ok[...,None];W=ok.astype(np.float32)[...,None];o=f.copy();w=W.copy()
    for r in(3,5,9,17,33,65,129):
        b=cv2.blur(o,(r,r));bw=cv2.blur(w,(r,r))[...,None];m=(w<1e-3)&(bw>1e-3);o=np.where(m,b/np.maximum(bw,1e-6),o);w=np.where(m,1,w)
    return np.where(ok[...,None]>0,rgb,o)
def out(bgra,n,small=.5):
    im=Image.fromarray(cv2.cvtColor(bgra.clip(0,255).astype(np.uint8),cv2.COLOR_BGRA2RGBA));im.save(P+n+'.webp',quality=88,method=6);im.resize((round(im.width*small),round(im.height*small)),3).save(P+n+'-s.webp',quality=84,method=6);print(n,im.size);return im
A=lambda m,er=2,b=.8:cv2.GaussianBlur(np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)-er+.5,0,1),(0,0),b)
# ---- book: straight edges, no holes
g=cv2.imread('../L/6book.png',-1);b0=cv2.cvtColor(np.array(Image.open('/home/claude/p.v6/book.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA)
arc=lambda p,q,c,n=24:[tuple((1-t)**2*np.array(p)+2*t*(1-t)*np.array(c)+t*t*np.array(q)) for t in np.linspace(0,1,n)]
poly=arc((3,89),(88,3),(56,68))+[(97,5)]+arc((318,100),(410,10),(352,34))+[(1036,297),(1051,311),(1332,1373)]+arc((1310,1371),(1200,1426),(1262,1390))+[(470,1326),(162,1277)]
M=np.zeros(b0.shape[:2],np.uint8);cv2.fillPoly(M,[np.array(poly).round().astype(np.int32)],1)
rgb=b0[...,:3].copy();ok=(b0[...,3]>40).astype(np.uint8);hole=((1-ok)&M).astype(np.uint8);inner=cv2.erode(M,np.ones((15,15)))
rgb=cv2.inpaint(rgb,cv2.dilate(hole&inner,np.ones((3,3))),5,cv2.INPAINT_TELEA);ok2=cv2.erode(((b0[...,3]>250)|(inner>0)).astype(np.uint8),np.ones((3,3)));rgb=spread(rgb,ok2)
# torn edge of the back cover: fabric from right beside it, cut along the cover's straight edge
rgb=rgb.astype(np.float32);yy,xx=np.mgrid[:rgb.shape[0],:rgb.shape[1]].astype(np.float32);el=160+(yy-480)*.1438;side=np.clip(xx-el,0,1)
def clone(p,dx,dy,b=5):
    global rgb
    m=np.zeros(rgb.shape[:2],np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],1);m=cv2.GaussianBlur(m.astype(np.float32),(0,0),b)*side;src=np.roll(rgb,(-dy,-dx),(0,1));rgb=rgb*(1-m[...,None])+src*m[...,None]
clone([(140,690),(262,700),(236,800),(215,850),(140,850)],55,95);clone([(140,525),(196,525),(246,600),(262,690),(225,712),(140,725)],72,-62,3)
out(np.dstack([rgb,A(M,2)*255]),'book')
# ---- peg: ends rounded square to its own axis
g=cv2.imread('peg0.png',-1);g=cv2.copyMakeBorder(g,12,12,12,12,cv2.BORDER_CONSTANT);al=g[...,3]>127;h,w=al.shape;Y=np.arange(h);L=np.array([np.argmax(r) if r.any() else -1 for r in al]);R=np.array([w-1-np.argmax(r[::-1]) if r.any() else -1 for r in al]);v=(Y>90)&(Y<h-80)
def fit(e,sg):
    k=v.copy()
    for _ in range(12):
        c=np.polyfit(Y[k],e[k],2);d=(e-np.polyval(c,Y))*sg;k=v&(d<1.5)&(d>-6)
    return c
cl,cr=fit(L,-1),fit(R,1);yy,xx=np.mgrid[:h,:w].astype(float);mid=(cl+cr)/2;hw=(cr-cl)/2;sl=np.polyval(np.polyder(mid),h/2);n=np.hypot(1,sl)
s=(yy+sl*(xx-np.polyval(mid,yy)))/n # rough distance along the axis
s=s-s[al].min();E=s[al].max();half=np.polyval(hw,yy)/n;t=np.abs(xx-np.polyval(mid,yy))/n
top=np.clip((s-2)/30,0,1);bot=np.clip((E-2-s)/20,0,1);k=np.sqrt(1-(1-top)**2.4)*np.sqrt(1-(1-bot)**2.4)
a=np.clip(half*k-t-1,0,1);a[(s<2)|(s>E-2)]=0;ok=cv2.erode((g[...,3]>250).astype(np.uint8),np.ones((9,9)));c=spread(g[...,:3],ok);B=np.dstack([c,cv2.GaussianBlur(a,(0,0),.7)*255]);ys,xs=np.where(a>.02);out(B[ys.min()-2:ys.max()+3,xs.min()-2:xs.max()+3],'f_peg')
# ---- one clean bottle, used twice, standing on a sharp lying box
F=cv2.imread('../F2a.png')[100:,780:].copy()
prof=[(541,241,287),(546,235,292),(560,232,296),(600,226,304),(650,220,312),(700,216,317),(750,213,321),(783,212,323),(789,196,340),(795,182,356),(803,179,360),(811,184,355),(818,201,340),(870,201,341),(878,192,349),(886,191,351),(948,188,354),(952,174,364),(958,173,376),(1000,170,377),(1040,168,377),(1044,172,375),(1047,198,346),(1062,198,347),(1080,190,362),(1100,172,381),(1120,152,396),(1140,141,404),(1160,137,406),(1180,136,406),(1395,136,405),(1410,137,404),(1422,142,399),(1430,150,391),(1436,163,378)]
yv=np.arange(F.shape[0]);py=[p[0] for p in prof];lx=np.interp(yv,py,[p[1] for p in prof]);rx=np.interp(yv,py,[p[2] for p in prof]);X=np.arange(F.shape[1])[None]
a=np.clip(X-lx[:,None],0,1)*np.clip(rx[:,None]-X,0,1);cx=270;bow=((X-cx)/136.)**2
a[(yv<541)]=0;yb=1438-16*(1-np.sqrt(np.clip(1-bow[0],0,1)));a*=np.clip(yb[None]-yv[:,None],0,1);a=cv2.GaussianBlur(a,(0,0),1.1)
lab=(yv[:,None]>1166)&(yv[:,None]<1402+0*X);hsv=cv2.cvtColor(F,cv2.COLOR_BGR2HSV);gr=cv2.cvtColor(F,cv2.COLOR_BGR2GRAY).astype(np.float32)
np.save('/tmp/F.npy',F);white=(hsv[...,1]<70)|(yv[:,None]<1164);# plastic: no blue studio light
S=(hsv[...,1]>110);cols=np.arange(228,400);tp=np.array([1150+np.argmax(S[1150:1200,c]) for c in cols]);bo=np.array([1425-np.argmax(S[1360:1425,c][::-1]) for c in cols])
def par(e):
    k=np.ones(len(cols),bool)
    for _ in range(8):
        q=np.polyfit((cols[k]-cx)**2,e[k],1);d=np.abs(e-np.polyval(q,(cols-cx)**2));k=d<max(1.5,np.median(d)*2)
    print('label',q);return np.polyval(q,(X[0]-cx)**2)
yl=yv[:,None];label=np.clip(yl-par(tp)[None],0,1)*np.clip(par(bo)[None]-yl,0,1);label=cv2.GaussianBlur(label.astype(np.float32),(0,0),.8)[...,None]
# blue rim: grey is taken from a little further inside
core=((X>lx[:,None]+9)&(X<rx[:,None]-5)).astype(np.uint8);sp=spread(np.repeat(gr[...,None],3,2),core);pl=(255*(sp/255)**.8)*np.array([1.0,.99,.975])
F2=F*label+pl*(1-label);y0,y1,x0,x1=536,1444,130,412;bt=np.dstack([F2,a*255])[y0:y1,x0:x1].astype(np.float32)
iso=cv2.imread('../L/2iso.png',-1);cv2.imwrite('/tmp/iso.png',iso[...,:3]);cv2.imwrite('/tmp/bot.png',bt.astype(np.uint8));print('iso',iso.shape,'bot',bt.shape)
np.save('/tmp/bt.npy',bt)

# front of the box, straightened, then turned so that it lies down
L2=iso[...,:3].copy();W,H=1190,326;src=np.float32([[40,14],[360,30],[364,1192],[40,1198]]);dst=np.float32([[0,0],[H,0],[H,W],[0,W]])
fr=cv2.warpPerspective(L2,cv2.getPerspectiveTransform(src,dst),(H,W),flags=cv2.INTER_CUBIC);cv2.imwrite('/tmp/fr0.png',fr);fr=cv2.rotate(fr,cv2.ROTATE_90_CLOCKWISE)
bw=900;bh=round(bw*H/W);lid=58;K=2 # drawn twice as large, then reduced, for clean edges
CW,CH=(bw+16)*K,(870+lid+bh+16)*K;C=np.zeros((CH,CW,3),np.float32);AL=np.zeros((CH,CW),np.float32)
def put(im,a):
    global C,AL
    a=a[...,None];na=AL[...,None]*(1-a)+a;C=np.where(na>0,(im*a+C*AL[...,None]*(1-a))/np.maximum(na,1e-6),0);AL=na[...,0]
def warp(im,q):
    h,w=im.shape[:2];M_=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(q)*K);r=cv2.warpPerspective(im,M_,(CW,CH),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);m=np.zeros((CH,CW),np.uint8);cv2.fillPoly(m,[(np.float32(q)*K).round().astype(np.int32)],255);return r.astype(np.float32),m/255.
x0,x1=8,8+bw;yt=870+8;yf=yt+lid;yb2=yf+bh
# lid: the edge colours of the front carried over it, darker to the back
edge=cv2.GaussianBlur(np.repeat(fr[2:10].mean(0,keepdims=True),60,0).astype(np.float32),(0,0),25);sh=np.linspace(.74,1.0,60)[:,None,None];t=edge*sh+255*.10
im,m=warp(t.clip(0,255).astype(np.uint8),[(x0+34,yt),(x1-34,yt),(x1,yf),(x0,yf)]);put(im,m)
g2=np.linspace(1.03,.9,bh)[:,None,None];f2=cv2.resize(fr,(bw,bh),interpolation=cv2.INTER_AREA)*g2;f2[:2]=f2[:2]*.6+255*.4
im,m=warp(f2.clip(0,255).astype(np.uint8),[(x0,yf),(x1,yf),(x1-3,yb2),(x0+3,yb2)]);put(im,m)
def bottle(x,y,sc,dim=1):
    global C
    h,w=bt.shape[:2];MM=np.float32([[sc*K,0,(x)*K],[0,sc*K,(y-h*sc)*K]]);r=cv2.warpAffine(bt[...,:3],MM,(CW,CH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);aa=cv2.warpAffine(bt[...,3],MM,(CW,CH),flags=cv2.INTER_LINEAR)/255.
    s=np.zeros((CH,CW),np.uint8);cv2.ellipse(s,(int((x+w*sc/2+12)*K),int((y-9)*K)),(int(w*sc*.56*K),int(13*K)),0,0,360,255,-1);s=cv2.GaussianBlur(s,(0,0),9*K)/255.*.5*(AL>.5);C=C*(1-s[...,None])
    put((r*dim).clip(0,255),aa.clip(0,1))
bottle(478,yt+34,.9,.95);bottle(275,yt+50,.96)
o=np.dstack([C,AL*255]);o=cv2.resize(np.dstack([o[...,:3]*AL[...,None],o[...,3]]),(CW//K,CH//K),interpolation=cv2.INTER_AREA);al=np.maximum(o[...,3:]/255,1e-4);o[...,:3]=np.where(o[...,3:]>0,o[...,:3]/al,0)
ys,xs=np.where(o[...,3]>3);o=o[max(0,ys.min()-2):ys.max()+3,max(0,xs.min()-2):xs.max()+3];out(o,'aqC')
# leaflet: a hair off each side, where the old paper edge showed
import os
q=Image.open('/home/claude/p.v6/let.webp').convert('RGB');q=q.crop((8,8,q.width-10,q.height-14));out(cv2.cvtColor(np.array(q.convert('RGBA')),cv2.COLOR_RGBA2BGRA),'let',.55)

# white slivers between the orange and the stick
f=cv2.cvtColor(np.array(Image.open('/home/claude/p.v6/f_fruit.webp').convert('RGBA')) if os.path.exists('/home/claude/p.v6/f_fruit.webp') else np.array(Image.open('/home/claude/p.v6/fruit.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA)
z=np.zeros(f.shape[:2],np.uint8);hs=cv2.cvtColor(f[...,:3],cv2.COLOR_BGR2HSV);cv2.fillPoly(z,[np.array([(505,262),(628,176),(632,196),(560,250),(515,285)],np.int32)],1);cv2.fillPoly(z,[np.array([(150,505),(222,478),(226,494),(190,528),(150,542)],np.int32)],1);z&=((hs[...,1]<150)&(hs[...,2]>150)).astype(np.uint8);z=cv2.dilate(z,np.ones((5,5)))
f[...,:3]=cv2.inpaint(f[...,:3],z,4,cv2.INPAINT_TELEA);out(f,'f_fruit',.48)
