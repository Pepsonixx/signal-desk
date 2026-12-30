import onnxruntime as o,numpy as np,cv2
s=o.InferenceSession('/home/claude/isnet-general-use.onnx');n=s.get_inputs()[0].name
for i in (0,1,2,3,4,5,6,7):
    im=cv2.imread(f'../eskira3/site/img/w{i}.webp');im=cv2.resize(im,(1120,1000));x=cv2.cvtColor(cv2.resize(im,(1024,1024)),cv2.COLOR_BGR2RGB).astype(np.float32)/255-.5
    m=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min());m=cv2.resize(m,(1120,1000));cv2.imwrite(f'cut/m{i}.png',(m*255).astype(np.uint8))
    v=(im*(.25+.75*m[...,None])).astype(np.uint8)
    for k in range(0,1120,100):cv2.line(v,(k,0),(k,1000),(255,255,0) if k%500 else (0,0,255),1);cv2.putText(v,str(k),(k+2,14),0,.5,(0,255,255),1)
    for k in range(0,1000,100):cv2.line(v,(0,k),(1120,k),(255,255,0) if k%500 else (0,0,255),1);cv2.putText(v,str(k),(2,k+14),0,.5,(0,255,255),1)
    cv2.imwrite(f'cut/v{i}.jpg',v)
