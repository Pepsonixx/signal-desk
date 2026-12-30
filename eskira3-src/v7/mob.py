# flat pictures for the phone cards: one image per product group instead of ten layers
from PIL import Image
import json
LY=json.load(open('layers.json'));D='site/img/l/'
def comp(keys,name,w=800):
    C=Image.new('RGBA',(1120,1000),(0,0,0,0));
    for k in keys:
        x,y,a,b=LY[k];i=Image.open(f'{D}{k}.webp').convert('RGBA').resize((a,b),Image.LANCZOS);C.alpha_composite(i,(x,y))
    b=C.getbbox();C=C.crop(b);C=C.resize((w,round(C.height*w/C.width)),Image.LANCZOS);C.save(f'site/img/m/{name}.webp',quality=82,method=6);print(name,C.size)
import os;os.makedirs('site/img/m',exist_ok=True)
comp([k for k in LY if k[0]=='0'],'w0');comp(['2back','2hyp','2iso','2bot'],'w2');comp(['3back','3lie','3tall','3mid','3tub'],'w3')
for i in(1,2,3):
    a=Image.open(f'site/img/a{i}.webp');a.resize((820,574),Image.LANCZOS).save(f'site/img/m/a{i}.webp',quality=80)
