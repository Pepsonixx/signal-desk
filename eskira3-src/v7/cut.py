import cv2,numpy as np,sys
from PIL import Image
from scipy.interpolate import splprep,splev
def spl(P,n=700,s=0):
    P=np.array(P+[P[0]],float);t,_=splprep(P.T,s=s,per=1);return np.stack(splev(np.linspace(0,1,n),t),1)
def save(im,a,n,pad=6,mx=620,out='o_'):
    # colour of the edge comes from inside the object, so no paper is left on it
    core=(a>.97).astype(np.uint8);f=im.copy().astype(np.float32);k=core.astype(np.float32)[...,None];acc=f*k;w=k.copy();
    fill=acc.copy();W=w.copy()
    for r in(3,5,9,17,33,65,129):
        b=cv2.blur(fill,(r,r));bw=cv2.blur(W,(r,r))[...,None];m=(W<1e-3)&(bw>1e-3);fill=np.where(m,b/np.maximum(bw,1e-6),fill);W=np.where(m,1,W)
    o=f*k+fill*(1-k);ys,xs=np.where(a>.02);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    r=np.dstack([o,a*255]).clip(0,255).astype(np.uint8)[y0:y1,x0:x1];r=cv2.copyMakeBorder(r,2,2,2,2,cv2.BORDER_CONSTANT);p=Image.fromarray(cv2.cvtColor(r,cv2.COLOR_BGRA2RGBA));p.save(f'c_{n}.png')
    q=p.copy();q.thumbnail((mx,mx),Image.LANCZOS);q.save(f'/home/claude/e4/site/img/p/{out}{n}.webp',quality=86,method=6);s=p.copy();s.thumbnail((250,250) if out else (480,480),Image.LANCZOS);s.save(f'/home/claude/e4/site/img/p/{out}{n}-s.webp',quality=82,method=6);return p
def auto(n,th,box=None,poly=None,Lw=.0,er=1.6,mx=620,name=None,sm=2.0,keep=1):
    im=cv2.imread(n+'.jpg');lab=cv2.cvtColor(cv2.bilateralFilter(im,7,18,5),cv2.COLOR_BGR2LAB).astype(np.float32);h,w=im.shape[:2]
    lim=np.zeros((h,w),np.uint8)
    if poly:cv2.fillPoly(lim,[spl(poly).astype(np.int32)],1)
    elif box:lim[box[1]:box[3],box[0]:box[2]]=1
    else:lim[:]=1
    e=np.r_[lab[:8].reshape(-1,3),lab[:,:8].reshape(-1,3)];bg=np.median(e,0);d=np.hypot(lab[...,1]-bg[1],lab[...,2]-bg[2])+Lw*np.abs(lab[...,0]-bg[0])
    m=((d>th)&(lim>0)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));k,l,st,_=cv2.connectedComponentsWithStats(m);ids=1+np.argsort(-st[1:,4])[:keep];m=np.isin(l,ids).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7)));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);H=np.zeros_like(m);cv2.drawContours(H,cs,-1,1,-1)
    if n in('blu','che'):H=m
    # smooth outline, then pull it in by er pixels
    g=(cv2.GaussianBlur(H.astype(np.float32),(0,0),sm*2)>.5).astype(np.uint8)*(H if n in('blu','che') else 1);D=cv2.distanceTransform(g,cv2.DIST_L2,5);a=cv2.GaussianBlur(np.clip(D-er+.5,0,1),(0,0),.8);return save(im,a,name or n,mx=mx)
if __name__=='__main__':
    auto('cuc',15,er=3);auto('tomh',34,er=3);auto('org',24,er=2.5,poly=[(420,48),(560,60),(700,100),(830,185),(950,280),(1020,400),(1065,500),(1078,600),(1073,690),(1030,790),(960,868),(880,932),(780,985),(680,1013),(590,1029),(500,1024),(420,1007),(330,966),(230,903),(150,820),(90,720),(55,620),(42,520),(48,420),(72,310),(110,230),(170,150),(240,95),(320,65)])
    im=cv2.imread('ani.jpg');cv2.imwrite('ani0.jpg',im)
    auto('mint',30,er=3);auto('mint2',30,box=(0,0,790,1188),er=3);auto('leaf',22,mx=760,er=2,box=(0,0,598,1290));auto('blu',19,Lw=.4,box=(0,275,1230,976),sm=1,er=2.4);auto('lem',26,mx=560,er=3);auto('sd1',11,mx=300,er=2);auto('sd2',11,mx=300,er=2)
    auto('car',26,poly=[(335,240),(362,235),(400,520),(425,900),(455,1300),(450,1450),(410,1492),(340,1492),(300,1430),(280,1200),(300,800),(318,500),(318,330)],er=3)
    T=cv2.imread('tom.jpg');lab=cv2.cvtColor(T,cv2.COLOR_BGR2LAB).astype(np.float32);B=np.zeros(T.shape[:2],np.uint8);cv2.fillPoly(B,[spl([(445,130),(500,98),(580,76),(640,72),(700,76),(770,92),(850,125),(920,165),(980,220),(1030,290),(1065,370),(1085,450),(1091,530),(1088,610),(1072,690),(1035,765),(980,830),(895,892),(800,934),(700,955),(600,961),(500,951),(400,920),(320,866),(252,790),(208,700),(186,600),(193,500),(222,425),(270,370),(330,290),(390,195)]).astype(np.int32)],1)
    K=np.zeros_like(B);cv2.fillPoly(K,[np.array([(95,180),(240,125),(330,135),(440,112),(452,130),(420,185),(300,385),(200,460),(90,595),(55,595),(80,500),(200,380),(215,300),(100,235)])],1);G=((lab[...,0]<165)&(lab[...,2]>132)&(lab[...,1]<150)&(K>0)).astype(np.uint8);G=cv2.morphologyEx(G,cv2.MORPH_CLOSE,np.ones((3,3)));k,l,st,_=cv2.connectedComponentsWithStats(G);G=np.isin(l,[i for i in range(1,k) if st[i,4]>400]).astype(np.uint8)
    D=cv2.distanceTransform(B,cv2.DIST_L2,5);aa=np.maximum(cv2.GaussianBlur(np.clip(D-2,0,1),(0,0),.8),cv2.GaussianBlur(cv2.erode(G,np.ones((2,2))).astype(np.float32),(0,0),.8));save(T,aa,'tom')
    for n,p in(('che',[(235,65),(330,90),(420,240),(520,400),(560,440),(640,430),(740,470),(786,580),(775,650),(690,735),(600,783),(520,745),(450,650),(440,560),(480,500),(505,430),(420,300),(330,170),(250,120)]),('che2',[(790,320),(860,320),(880,380),(960,440),(1010,500),(1080,488),(1145,540),(1156,620),(1120,700),(1050,765),(985,800),(910,770),(850,700),(825,610),(850,520),(930,490),(975,495),(930,440),(840,390),(800,380)])):auto('che',30,Lw=.3,poly=p,sm=1,er=1.6,name=n)
    # anise: dark or yellow is spice, light grey is shadow
    lab=cv2.cvtColor(cv2.bilateralFilter(im,7,18,5),cv2.COLOR_BGR2LAB).astype(np.float32);c=np.hypot(lab[...,1]-128,lab[...,2]-128);yy=np.arange(im.shape[0])[:,None]*np.ones((1,im.shape[1]));m=np.where(yy>745,(lab[...,0]<58)|(c>18),(lab[...,0]<98)|(c>16)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));k,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(st[1:,4])).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);H=np.zeros_like(m);cv2.drawContours(H,cs,-1,1,-1);D=cv2.distanceTransform(H,cv2.DIST_L2,5);save(im,cv2.GaussianBlur(np.clip(D-1.5,0,1),(0,0),.8),'ani')
    # orange and cinnamon of the tea box, traced by hand
    F=cv2.imread('../ff_x4plus.png');q=F.shape[1]/1300;M=np.zeros(F.shape[:2],np.uint8);P=[
     [(47,440),(57,360),(92,280),(150,203),(212,140),(290,84),(380,40),(470,16),(560,13),(640,33),(700,70),(757,120),(797,180),(812,235),(700,380),(400,620),(230,690),(187,699),(132,650),(97,600),(70,540)],
     [(1150,397),(1210,433),(1258,500),(1285,580),(1290,650),(1267,718),(1218,778),(1140,828),(1040,862),(940,873),(840,868),(700,820),(625,793),(568,752),(600,690),(760,540),(930,440),(1050,410)],
     [(1140,30),(1156,48),(1205,50),(1233,82),(1249,120),(1240,156),(1180,203),(1096,272),(930,430),(800,533),(560,742),(416,872),(290,973),(234,1040),(198,1049),(150,1022),(112,985),(96,978),(62,966),(25,933),(15,895),(22,852),(47,833),(77,824),(200,733),(350,603),(560,449),(820,258),(1000,128),(1100,53)],
     [(1125,278),(1158,292),(1173,320),(1162,360),(1098,470),(1047,560),(977,660),(897,770),(826,870),(757,960),(707,1038),(678,1056),(630,1062),(588,1042),(562,1000),(556,960),(549,905),(563,887),(643,803),(743,683),(853,553),(935,440),(1012,363),(1090,293)]]
    for p in P:cv2.fillPoly(M,[(spl(p)*q).astype(np.int32)],1)
    D=cv2.distanceTransform(M,cv2.DIST_L2,5);save(F,cv2.GaussianBlur(np.clip(D-1.5,0,1),(0,0),1),'fruit',mx=1000,out='')
    # peg: the two long sides are fitted, so no steps are left
    g=cv2.cvtColor(np.array(Image.open('/home/claude/e4/site/img/p/peg.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA) if not __import__('os').path.exists('peg0.png') else cv2.imread('peg0.png',-1);cv2.imwrite('peg0.png',g)
    A=g[...,3]>127;Y=np.arange(g.shape[0]);L=np.array([np.argmax(r) if r.any() else -1 for r in A]);R=np.array([len(r)-1-np.argmax(r[::-1]) if r.any() else -1 for r in A]);h=len(Y);v=(Y>70)&(Y<h-60)
    def fit(e,sg):
        w=v.copy()
        for _ in range(12):
            c=np.polyfit(Y[w],e[w],3);d=(e-np.polyval(c,Y))*sg;w=v&(d<1.5)&(d>-6)
        return np.polyval(c,Y)
    lf,rf=fit(L,-1),fit(R,1);print('peg',h,lf[[80,600,1200]],rf[[80,600,1200]],np.abs(L-lf)[v].max(),np.abs(R-rf)[v].max());X=np.arange(g.shape[1])[None]
    a=np.clip(X-lf[:,None]-1,0,1)*np.clip(rf[:,None]-1-X,0,1);top=np.zeros_like(a)
    # round top and round bottom
    for y in range(h):
        W=(rf[y]-lf[y])/2;cx=(rf[y]+lf[y])/2;t=min(1,(y+.5)/52);b=min(1,(h-1-y)/22);k=np.sqrt(max(0,1-(1-t)**2.3))*np.sqrt(max(0,1-(1-b)**2.6));top[y]=np.clip(W*k-np.abs(X[0]-cx)+.5,0,1)
    fillc=g[...,:3].copy();save(fillc,cv2.GaussianBlur((a*top).astype(np.float32),(0,0),.7)*np.where(g[...,3]>0,1,1),'peg',mx=1300,out='')
