import cv2,numpy as np,subprocess,onnxruntime as o,json
subprocess.run('convert cut/px/b-000.png -colorspace sRGB -type TrueColor PNG24:cut/px/A3.png',shell=True)
im=cv2.imread('cut/px/A3.png');a=cv2.imread('cut/px/b-001.png',0);w=(im*(a[...,None]/255.)+255*(1-a[...,None]/255.)).astype(np.uint8)
s=o.InferenceSession('/home/claude/isnet-general-use.onnx');n=s.get_inputs()[0].name
x=cv2.cvtColor(cv2.resize(w,(1024,1024)),cv2.COLOR_BGR2RGB).astype(np.float32)/255-.5;m=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];m=cv2.resize((m-m.min())/(m.max()-m.min()),(1102,1102))
g=np.clip((m-.4)*2,0,1)
def poly(p):
    k=np.zeros((1102,1102),np.uint8);cv2.fillPoly(k,[np.array([((x-4)*1.2244,(y-4)*1.2244) for x,y in p]).round().astype(np.int32)],255);return cv2.GaussianBlur(k,(3,3),0)/255.
front=poly([(493,690),(508,640),(545,597),(595,573),(645,574),(685,600),(702,642),(780,580),(800,575),(819,592),(819,614),(800,642),(797,662),(790,674),(816,690),(831,720),(821,766),(790,797),(745,808),(705,805),(670,852),(650,860),(628,842),(627,810),(640,776),(547,853),(520,846),(484,816),(489,795),(530,765),(503,725)])
half=poly([(340,700),(420,600),(505,585),(515,550),(605,550),(605,590),(545,640),(540,700),(505,790),(470,806),(440,815),(405,818),(372,806),(352,778)])*(1-front);pear=poly([(560,600),(640,520),(700,440),(730,395),(772,395),(768,420),(752,450),(790,560),(800,700),(600,700)])*(1-front)*(1-half)
bun=poly([(690,345),(745,262),(800,262),(798,300),(735,382),(690,365)]);stick=poly([(114,280),(126,278),(216,358),(214,378),(196,383),(116,300)])
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);sat=cv2.GaussianBlur(cv2.morphologyEx(((hsv[...,1]>95)|(hsv[...,2]<90)).astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((5,5))),(3,3),0)/255.;bun=bun*sat;stick=stick*sat
B={}
for k,mm in dict(front=front*g,half=half*g,pear=pear*g,bun=bun,stick=stick).items():
    A=(np.clip(mm,0,1)*a).astype(np.uint8);ys,xs=np.where(A>12);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    cv2.imwrite(f'site/img/l/f_{k}.webp',np.dstack([im,A])[y0:y1,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,86]);B['f_'+k]=[int(v) for v in(x0,y0,x1-x0,y1-y0)]
json.dump(B,open('fruit.json','w'));print(B)
