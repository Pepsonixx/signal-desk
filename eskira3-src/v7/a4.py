from s import *;import subprocess
def Mo(M):
    h=M['h'];HL=.95*h;t=.62*h;return [0,.35*HL,.7*HL,HL,HL+t*.45,HL+t*2,HL+t*6,HL+9*t,M['s']+h*.48,M['s']+M['v']-200,M['H']-h-520,M['H']]
a=[]
for n,w,h in(('a',390,844),('b',390,664),('c',360,600)):
    o=shoot(n,w,h,True,Mo,2);subprocess.run(['montage',*o,'-tile','12x','-geometry','210x+4+4',f'M{n}.png']);a.append(f'M{n}.png')
subprocess.run(['convert',*a,'-append','M.png'])
o=shoot('d',1440,860,False,lambda M:[0,620,980,980+780*.5,980+780*3,M['s']+430*2.3,M['s']+M['v']-300,M['H']-1500,M['H']]);subprocess.run(['montage',*o,'-tile','5x','-geometry','480x+4+4','D.png'])
