import numpy as np,os
from PIL import Image,ImageFilter
from scipy import ndimage as nd
O='/home/claude/e4/site/img/';P=O+'p/'
def sv(im,path,w=None,q=88,sh=45):
    if w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    if sh:im=im.filter(ImageFilter.UnsharpMask(.6,sh,1))
    im.save(path,quality=q,method=6,**({'alpha_quality':95} if im.mode=='RGBA' else {}));print(path[len(O):],im.size,os.path.getsize(path)//1024,'kB')
I=lambda n:Image.open(n).convert('RGBA')
crop=lambda i,t=12:i.crop(i.getchannel('A').point(lambda v:255*(v>t)).getbbox())
def biggest(a,keep=.0):
    l,n=nd.label(a>20);s=nd.sum(a>20,l,range(1,n+1));return np.isin(l,1+np.where(s>max(s)*keep)[0]) if keep else l==1+np.argmax(s)
# boxes: clean edge, no white smudge, own soft shadow
for n in('jah','mat'):
    a=np.array(I(n+'.png'));m=nd.binary_fill_holes(nd.binary_opening(a[...,3]>=250,np.ones((7,7))));l,k=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,k+1)));m=nd.binary_erosion(m,iterations=1)
    al=np.clip(nd.gaussian_filter(m.astype(float),.9),0,1);a[...,3]=(al*255).astype('uint8');c=Image.fromarray(a).crop((166,222,860,1262))
    f=np.array(c.getchannel('A'))/255.;s=nd.gaussian_filter(np.roll(f,(16,8),(0,1)),14)*.34+nd.gaussian_filter(np.roll(f,(5,2),(0,1)),4)*.2
    o=Image.new('RGBA',c.size,(16,70,120,0));o.putalpha(Image.fromarray((np.clip(s,0,.6)*255).astype('uint8')));o.alpha_composite(c);o.save(f'led_{n}.png');sv(o,P+f'led_{n}.webp',q=90);sv(o,P+f'led_{n}-s.webp',440)
# ice: one even glass, letters behind no longer draw a seam in it
for n in('k1','k2','k3'):
    i=I(n+'.png');a=np.array(i);m=nd.binary_fill_holes(nd.binary_closing(a[...,3]>60,np.ones((9,9))));l,k=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,k+1)));b=nd.gaussian_filter(nd.binary_erosion(m,iterations=3).astype(float),1.2)*.9
    a[...,3]=np.where(nd.binary_dilation(m,iterations=2),a[...,3],0);u=Image.new('RGBA',i.size,(222,241,251,0));u.putalpha(Image.fromarray((b*255).astype('uint8')));u.alpha_composite(Image.fromarray(a));sv(crop(u),P+f'led_{n}.webp',q=90);sv(crop(u),P+f'led_{n}-s.webp',170)
for n,r in(('l1',0),('l2',0),('l2',62)):
    i=I(n+'.png');a=np.array(i);a[...,3]=np.where(nd.binary_dilation(biggest(a[...,3]),iterations=1),a[...,3],0);i=crop(Image.fromarray(a))
    if r:i=crop(i.rotate(-r,Image.BICUBIC,expand=True));n='l3'
    sv(i,P+f'led_{n}.webp',q=92);sv(i,P+f'led_{n}-s.webp',110)
for n in('j3','j5'):sv(crop(I(n+'.png')),P+f'led_{n}.webp',min(560,crop(I(n+'.png')).width));sv(crop(I(n+'.png')),P+f'led_{n}-s.webp',210)
# the three prints of the swatch book, laid exactly as in Marie's previews
PX,PY,RM=1093,841,789
def art(src,bg,name,fix=None,sc=1,sx=0,sy=0):
    s=Image.open(src).convert('RGB');
    if fix:s=fix(s)
    for path,W,H,w1,z in((O+name+'.webp',1400,980,1.72,1),(O+'m/'+name+'.webp',1000,700,1.86,.84)):
        k=W/w1/RM*z*sc;ox=W/2-(PX-sx)*k;oy=1.02/w1*W-(PY-sy)*k;c=Image.new('RGB',(W,H),bg);t=s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS);c.paste(t,(round(ox),round(oy)));sv(c,path,q=90,sh=40)
def grid(s):
    # Marie's net drawn again from its own geometry, so it has no end and stays sharp
    from PIL import ImageDraw
    import math
    z=3;W,H=s.size;im=Image.new('RGB',(W*z,H*z),'#22BAEE');d=ImageDraw.Draw(im);X0,Y0,dx,dy=1049,588,493.5,427.4
    t=dx/2/dy;d.polygon([(0,0),((X0-Y0*t)*z,0),((X0+(H-Y0)*t)*z,H*z),(0,H*z)],fill='#0069B4');F=4000
    for r in range(-3,4):
        for c in range(-5,6):
            x=X0+(c+(r%2)/2)*dx;y=Y0+r*dy
            for g in(0,30,60,90,120,150):
                u,v=math.cos(math.radians(g))*F,math.sin(math.radians(g))*F;d.line([((x-u)*z,(y-v)*z),((x+u)*z,(y+v)*z)],fill='white',width=9)
    return im.resize((W,H),Image.LANCZOS)
def pom(s):
    s.paste('#FAE3DA',(1285,600,2139,1240));s.paste('#FAE3DA',(0,860,2139,1240));return s
art('hruska.jpg','#EEC41F','h1',None,.95,-6,-14);art('jablko.jpg','#FAE3DA','h2',pom,.89,46,-34);art('sit.png','#22BAEE','h3',grid)
