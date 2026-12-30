from s import *;import subprocess
def D(M):
    T=M['s']-M['h'];HL=980;ST=780;return [0,250,480,700,860]+[HL+i*ST for i in range(10)]+[HL+ST*.35,HL+ST*2.5,HL+ST*4.6]+[M['s']+a for a in(-300,0,430*2.5,430*5)]+[M['s']+M['v']-300,M['H']-1500,M['H']-1150,M['H']]
def Mo(M):
    s=M['h'];HL=.95*s;ST=.62*s;return [0,.3*HL,.55*HL,.8*HL]+[HL+i*ST for i in range(10)]+[HL+ST*.35,HL+ST*2.5]+[M['s']+a for a in(-300,0,s*.48*2.5,s*.48*5)]+[M['s']+M['v']-300,M['H']-1700,M['H']-1300,M['H']]
o=shoot('d',1440,860,False,D);subprocess.run(['montage',*o,'-tile','5x','-geometry','500x+4+4','D.png'])
o=shoot('m',390,844,True,Mo);subprocess.run(['montage',*o,'-tile','12x','-geometry','210x+4+4','M.png'])
