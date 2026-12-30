import cv2,numpy as np
from cut import spl,save
def poly(sh,p):
    m=np.zeros(sh[:2],np.uint8);cv2.fillPoly(m,[spl(p).astype(np.int32)],1);return m
def alpha(m,er,b=.8):
    return cv2.GaussianBlur(np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)-er+.5,0,1),(0,0),b)
# ice: whole front cube, dark table seen through it becomes cold blue
im=cv2.imread('ice.jpg');m=poly(im.shape,[(530,58),(600,78),(650,122),(740,187),(830,243),(900,288),(947,345),(968,400),(964,500),(968,600),(982,700),(995,780),(982,828),(930,868),(840,912),(735,950),(638,1010),(572,1068),(510,1099),(450,1082),(390,1027),(330,957),(270,882),(200,832),(142,797),(118,745),(107,660),(97,570),(72,480),(48,390),(63,347),(120,292),(200,242),(280,182),(360,132),(440,84)])
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32);g=g+.7*(g-cv2.GaussianBlur(g,(0,0),4));t=np.clip(g/245,0,1)
xs=[0,.25,.55,.85,1];ramp=np.array([(196,140,58),(214,170,96),(236,210,160),(252,243,226),(255,255,255)],float)
c=np.dstack([np.interp(t,xs,ramp[:,k]) for k in range(3)]).astype(np.uint8);save(c,alpha(m,3,1.2),'ice',mx=560)
# starfish
im=cv2.imread('star.jpg');lab=cv2.cvtColor(cv2.bilateralFilter(im,5,14,3),cv2.COLOR_BGR2LAB).astype(np.float32)
P=[(796,14),(822,40),(832,120),(826,250),(808,350),(806,402),(900,362),(1000,344),(1100,330),(1185,336),(1246,366),(1240,392),(1150,412),(1060,440),(960,480),(880,520),(846,532),(920,574),(990,620),(1006,680),(988,716),(930,690),(850,664),(724,618),(690,650),(600,744),(520,812),(430,888),(360,932),(290,938),(216,902),(218,880),(300,884),(370,850),(420,775),(470,700),(540,610),(590,545),(500,528),(380,500),(250,488),(120,464),(14,420),(16,380),(60,376),(140,392),(260,384),(420,380),(560,386),(640,398),(644,330),(680,250),(710,160),(740,90),(770,35)]
L=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(L,[np.array(P,np.int32)],1)
gc=np.where(L>0,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8);D=cv2.distanceTransform(L,cv2.DIST_L2,5);gc[(D>22)]=cv2.GC_FGD;gc[(L>0)&(lab[...,2]<133)&(D<22)]=cv2.GC_PR_BGD
cv2.grabCut(im,gc,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
m=((gc==1)|(gc==3)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));k,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);H=np.zeros_like(m);cv2.drawContours(H,cs,-1,1,-1);save(im,alpha(H,1.5),'star',mx=620)
im=cv2.imread('shl.jpg');save(im,alpha(poly(im.shape,[(66,262),(78,215),(120,165),(180,115),(250,78),(320,64),(400,72),(470,95),(530,130),(575,175),(608,228),(630,285),(644,340),(654,400),(650,465),(630,520),(590,562),(540,585),(480,590),(410,575),(340,552),(270,518),(210,478),(172,432),(150,380),(120,338),(80,312)]),3,1.2),'shl',mx=460)
im=cv2.imread('snl.jpg');save(im,alpha(poly(im.shape,[(42,62),(100,60),(210,80),(320,98),(400,115),(465,152),(550,150),(640,180),(720,245),(780,330),(808,430),(805,540),(785,650),(745,750),(680,825),(600,862),(520,860),(440,825),(370,750),(320,660),(295,585),(240,540),(200,460),(180,395),(120,320),(80,230),(55,130)]),4,1.4),'snl',mx=420)
