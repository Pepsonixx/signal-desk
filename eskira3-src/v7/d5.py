from s import *;import subprocess
W,H=1440,860
F=shoot('dd',W,H,False,lambda M:[0]+[980+i*780 for i in range(10)]+[M['s']+k*600 for k in range(-1,1)]+[M['s']+M['v']+k for k in(500,900,1500,2100,2700)])
subprocess.run(['montage',*F,'-tile','4x','-geometry','640x+4+4','DD.png'])
