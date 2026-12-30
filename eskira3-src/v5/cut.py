import cv2,numpy as np,json,os
os.makedirs('site/img/l',exist_ok=True)
D='../eskira3/site/img/'
P={0:{'back':[(778,367),(791,357),(885,361),(940,335),(1076,348),(1077,601),(962,584),(800,576),(800,563),(776,561)],'med':[(964,597),(1096,601),(1097,867),(966,865)],'rak':[(800,576),(962,584),(964,875),(802,881)],'vis':[(628,226),(778,232),(776,405),(629,406)],'sve':[(611,407),(776,405),(776,561),(611,558)],'her':[(600,558),(800,563),(802,892),(602,899)],
 'zaz':[(309,231),(515,243),(520,527),(347,520),(326,516),(323,261),(301,250)],'jah':[(106,232),(323,261),(326,516),(100,500),(60,512),(61,269)],'bru':[(347,520),(568,531),(567,919),(347,925)],'lip':[(100,500),(346,518),(347,926),(102,937),(42,922),(41,520)]},
1:{'bez':'m:0,365,588,1000','jah':'m:588,0,1120,626'},
2:{'back':[(862,369),(981,367),(981,380),(1094,381),(1090,887),(862,871)],'bot':'m:560,300,864,876','hyp':[(311,176),(497,186),(508,884),(315,884)],'iso':[(101,143),(309,157),(312,888),(106,893),(84,871),(86,162)]},
3:{'back':[(75,318),(242,318),(270,335),(270,862),(242,875),(75,874)],'tub':[(298,279),(496,272),(481,527),(524,530),(521,563),(491,926),(486,930),(401,930),(395,917),(330,915),(327,781),(307,362)],'lie':[(514,756),(575,754),(1023,764),(1044,764),(1041,948),(1023,964),(514,932)],'mid':[(795,227),(988,210),(1004,234),(1002,753),(986,761),(801,761)],'tall':[(581,50),(795,24),(837,72),(837,221),(795,227),(792,760),(575,754)]},
6:{'book':'m:0,0,1120,1000'},
7:{'peg':'p:725,150,750,105,810,105,832,150,890,420,985,815,950,835,912,815,790,330'}}
out={}
def save(i,n,rgb,a):
    ys,xs=np.where(a>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    im=np.dstack([rgb,a])[y0:y1,x0:x1];cv2.imwrite(f'site/img/l/{i}{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84]);out[f'{i}{n}']=[int(x0),int(y0),int(x1-x0),int(y1-y0)]
for i,L in P.items():
    im=cv2.resize(cv2.imread(f'{D}w{i}.webp'),(1120,1000));m=cv2.imread(f'cut/m{i}.png',0)
    for n,p in L.items():
        S=4;a=np.zeros((4000,4480),np.uint8)
        if isinstance(p,str):
            v=list(map(int,p[2:].split(',')))
            if p[0]=='m':a[v[1]*S:v[3]*S,v[0]*S:v[2]*S]=255
            else:cv2.fillPoly(a,[np.array(v).reshape(-1,2)*S],255)
            a=cv2.resize(a,(1120,1000),interpolation=cv2.INTER_AREA);mm=np.clip((m.astype(np.float32)-110)*1.75,0,255).astype(np.uint8);mm=cv2.GaussianBlur(cv2.erode(mm,np.ones((3,3),np.uint8)),(3,3),0);a=np.minimum(a,mm)
            k,lab,st,_=cv2.connectedComponentsWithStats((a>40).astype(np.uint8));b=1+np.argmax(st[1:,4]);a[cv2.dilate((lab==b).astype(np.uint8),np.ones((3,3)))==0]=0
        else:
            cv2.fillPoly(a,[np.array(p)*S],255);a=cv2.erode(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));a=cv2.resize(a,(1120,1000),interpolation=cv2.INTER_AREA)
        save(i,n,im,a)
def rect(i,q,w,h):
    im=cv2.resize(cv2.imread(f'{D}w{i}.webp'),(1120,1000));M=cv2.getPerspectiveTransform(np.float32(q),np.float32([(-3,-3),(w+3,-3),(w+3,h+3),(-3,h+3)]));return cv2.warpPerspective(im,M,(w,h),flags=cv2.INTER_LANCZOS4)
Q=[cv2.IMWRITE_WEBP_QUALITY,84]
r=rect(4,[(64,123),(1101,197),(1056,876),(15,804)],1240,812);cv2.imwrite('site/img/l/4l.webp',r[:,:620],Q);cv2.imwrite('site/img/l/4r.webp',r[:,620:],Q)
cv2.imwrite('site/img/l/5.webp',rect(5,[(241,182),(795,115),(880,814),(327,882)],660,834),Q)
cv2.imwrite('site/img/l/7.webp',rect(7,[(338,69),(702,84),(702,860),(338,857)],420,900),Q)
json.dump(out,open('layers.json','w'));print(out)
