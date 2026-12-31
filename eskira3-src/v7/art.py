import cv2,numpy as np
from PIL import Image
R=np.random.default_rng(7);N=1000
src=Image.open('/home/claude/e4/site/img/p/f_str.webp').convert('RGBA');print(src.size)
k=800/max(src.size);src=src.resize((int(src.width*k),int(src.height*k)),3)
P=Image.new('RGBA',(N,N));P.alpha_composite(src,((N-src.width)//2,(N-src.height)//2+10))
A=np.array(P).astype(np.float32);al=A[...,3]/255;rgb=A[...,:3]
# colours spread under the edge, so that strokes there stay clean
kk,ll,ss,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8));al=al*cv2.dilate((ll==1+np.argmax(ss[1:,4])).astype(np.uint8),np.ones((3,3)));w=al[...,None].copy();c=rgb*w
for r in(5,15,45,135):
    b=cv2.blur(c,(r,r));bw=cv2.blur(w,(r,r))[...,None] if w.ndim==2 else cv2.blur(w[...,0],(r,r))[...,None];m=(w<.5)&(bw>1e-3);c=np.where(m,b/np.maximum(bw,1e-4),c);w=np.where(m,1,w)
fill=np.where(al[...,None]>.5,rgb,c)
g=cv2.GaussianBlur(cv2.cvtColor(fill.astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32),(0,0),9);gx,gy=cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1)
gx,gy=cv2.GaussianBlur(gx,(0,0),12),cv2.GaussianBlur(gy,(0,0),12);flow=np.arctan2(gy,gx)+np.pi/2
yy,xx=np.mgrid[:N,:N].astype(np.float32);form=np.arctan2((yy-250)/1.0,(xx-N/2)*1.6) # threads run down the fruit
def noise(s,seed):
    r=np.random.default_rng(seed).normal(size=(N,N)).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),s);return (r-r.mean())/r.std()
def grade(p,sat=1.12):
    h=cv2.cvtColor(np.clip(p,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32);h[...,1]=np.clip(h[...,1]*sat,0,255);return cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
def strokes(can,H,ref,mask,sizes,ang,jit,colj,dens,body=1,taper=True):
    for lw,L in sizes:
        rf=cv2.GaussianBlur(ref,(0,0),lw*.45);n=int(mask.sum()*dens/(lw*L));ys,xs=np.where(mask>.5);idx=R.integers(0,len(ys),n)
        for i in idx:
            x,y=xs[i],ys[i];a=ang[y,x]+R.normal(0,jit);col=np.clip(rf[y,x]+R.normal(0,colj)+R.normal(0,colj*.4,3),0,255);dx,dy=np.cos(a)*L/2,np.sin(a)*L/2;bend=R.normal(0,L*.07)
            t=np.linspace(-1,1,7);px=x+dx*t-np.sin(a)*bend*(1-t*t);py=y+dy*t+np.cos(a)*bend*(1-t*t)
            pts=np.stack([px,py],1).round().astype(np.int32);cv2.polylines(can,[pts],False,col.tolist(),int(lw),cv2.LINE_AA)
            if H is not None:
                for o in np.linspace(-.42,.42,max(2,int(lw/3))):
                    q=(pts+np.array([-np.sin(a),np.cos(a)])*o*lw).round().astype(np.int32);cv2.polylines(H,[q],False,float(R.uniform(.2,1)),1+int(lw/9),cv2.LINE_AA)
def light(H,s):
    H=cv2.GaussianBlur(H,(0,0),1.1);return 1+s*(cv2.Sobel(H,5,1,0)*-.5+cv2.Sobel(H,5,0,1)*-.7)
def shadow(img,dx,dy,b,s):
    m=cv2.GaussianBlur(np.roll(al,(dy,dx),(0,1)),(0,0),b);return img*(1-s*m[...,None])
M=(al>.5).astype(np.float32);ref=grade(fill)
# 1 oil on canvas
bg=np.ones((N,N,3),np.float32)*np.array([238,222,196]);bgr=bg+np.dstack([noise(120,1)]*3)*np.array([9,10,14])+(yy[...,None]-500)/500*np.array([-14,-18,-24]);bgr=shadow(bgr,40,50,34,.34)
can=bgr.copy();H=np.zeros((N,N),np.float32);ones=np.ones((N,N),np.float32);strokes(can,H,bgr,ones,[(46,170),(26,110)],np.full((N,N),-.7,np.float32)+noise(90,2)*.5,.25,6,2.2)
strokes(can,H,ref,cv2.erode(M,np.ones((9,9))),[(30,90),(17,56),(9,34)],flow,.25,9,2.6);d=cv2.morphologyEx(cv2.cvtColor(ref.astype(np.uint8),cv2.COLOR_RGB2GRAY),cv2.MORPH_GRADIENT,np.ones((9,9)));strokes(can,H,ref,M*(d>38),[(5,16)],flow,.3,7,2.2)
weave=1+.018*(np.sin(xx*1.6)*np.sin(yy*1.6));oil=can*light(H,.16)[...,None]*weave[...,None]
# 2 soft pastel on tinted paper
pap=np.ones((N,N,3),np.float32)*np.array([92,112,132]);grain=noise(.9,3)+.35*noise(2.2,4)+.5*noise(16,9);pap=pap+grain[...,None]*5
pc=pap.copy();lay=pap.copy();b2=np.ones((N,N,3),np.float32)*np.array([150,176,196])+noise(140,5)[...,None]*10;b2=shadow(b2,34,46,26,.35);strokes(lay,None,b2,ones,[(26,170),(14,120)],np.full((N,N),-.95,np.float32),.12,9,2.6)
cover=np.clip(.45+(grain+.9)*.55,.35,1)[...,None];pc=pc*(1-cover*.85)+lay*cover*.85
lay=pc.copy();strokes(lay,None,ref*1.04+8,cv2.erode(M,np.ones((5,5))),[(16,70),(9,44),(5,26)],flow*.55+form*.45,.22,13,2.4);strokes(lay,None,ref*1.05+6,M*(d>38),[(4,15)],flow,.3,10,2.);cover=np.clip(.74+(grain+.9)*.42,.5,1)[...,None]*cv2.GaussianBlur(M,(0,0),1.4)[...,None];pas=pc*(1-cover)+lay*cover
# 3 needle painting: threads on linen
lin=np.ones((N,N,3),np.float32)*np.array([236,230,216]);wx=np.sin(xx*2*np.pi/6.2+noise(14,6)*.5);wy=np.sin(yy*2*np.pi/6.2+noise(14,7)*.5);chk=np.sign(np.sin(xx*np.pi/6.2)*np.sin(yy*np.pi/6.2));th=np.where(chk>0,wx,wy);lin=lin*(1+.055*th+.03*noise(1,8))[...,None];lin=shadow(lin,9,12,8,.42)
ned=lin.copy();sh=np.zeros((N,N),np.float32);ys,xs=np.where(cv2.erode(M,np.ones((7,7)))>.5);green=(ref[...,1]>ref[...,0]*1.02);rf=cv2.GaussianBlur(ref,(0,0),1.6)
for L,n in((46,16000),(30,22000),(18,15000)):
    for i in R.integers(0,len(ys),n):
        x,y=xs[i],ys[i];a=(flow[y,x] if green[y,x] else form[y,x])+R.normal(0,.07);ca,sa=np.cos(a),np.sin(a);l=L*(.55 if green[y,x] else 1)*R.uniform(.7,1.1)/2
        p,q=(int((x-ca*l)*8),int((y-sa*l)*8)),(int((x+ca*l)*8),int((y+sa*l)*8));col=np.clip(rf[y,x]*R.uniform(.9,1.12)+R.normal(0,3,3),0,255);o=np.array([-sa,ca])*8*1.05
        if (ca*l and al[min(N-1,max(0,int(y+sa*l))),min(N-1,max(0,int(x+ca*l)))]<.5) or al[min(N-1,max(0,int(y-sa*l))),min(N-1,max(0,int(x-ca*l)))]<.5:
            continue
        cv2.line(ned,(int(p[0]+o[0]),int(p[1]+o[1])),(int(q[0]+o[0]),int(q[1]+o[1])),(col*.62).tolist(),1,cv2.LINE_AA,3);cv2.line(ned,p,q,col.tolist(),2,cv2.LINE_AA,3);cv2.line(ned,(int(p[0]-o[0]*.5),int(p[1]-o[1]*.5)),(int(q[0]-o[0]*.5),int(q[1]-o[1]*.5)),np.clip(col*1.12+16,0,255).tolist(),1,cv2.LINE_AA,3)
for n,i in(('oil',oil),('pas',pas),('ned',ned)):
    im=Image.fromarray(np.clip(i,0,255).astype(np.uint8));im.save(n+'.png');im.resize((760,760),3).save(f'/home/claude/e4/site/img/t_{n}.webp',quality=82,method=6)
