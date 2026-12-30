from s import *;import subprocess
HL=980;ST=780
o=shoot('d',1440,860,False,lambda M:[330,520,700,HL,HL+ST,HL+2*ST,HL+4*ST,HL+5*ST,HL+3.45*ST]);subprocess.run(['montage',*o,'-tile','3x','-geometry','760x+4+4','D.png'])
h=.95*844;t=.62*844
o=shoot('m',390,844,True,lambda M:[.35*h,.6*h,h,h+t*.4,h+t,h+t*2,h+t*6.35,h+t*7],2);subprocess.run(['montage',*o,'-tile','8x','-geometry','320x+4+4','M.png'])
