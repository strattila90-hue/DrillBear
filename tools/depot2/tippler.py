"""Depó 3 képei: a körbuktató (forgó gyűrű, állvány), a kétszintes emelő, a törő és a fejlesztések kinézete (siló, szalag, gyűrű fokozatonként).
Futtatás (Python 3.13, venv: bpy, pillow): python tippler.py ring|stand|lift|crush|silo|belt [fokozat …]; a kész képek: tippler_pack.py. Méretek: data/depot3.js."""
import sys
ARG=sys.argv[1:];sys.argv=sys.argv[:1]
from lib import *
import lib,yard
# a fokozatok anyaga: test, él, szegély, szegecs; a sor a játék páncélszintjeit követi (rozsda, kazánacél, vastag acél, titánkék, idegen acél)
T=[dict(b=((.2,.12,.075),.45,.66,.75),t=((.13,.1,.08),.6,.6,.6),c=((.3,.15,.07),.7,.55,.55)),
   dict(b=((.2,.235,.27),.6,.45,.2),t=((.14,.165,.19),.75,.42,.12),c=((.62,.25,.09),.9,.36,.1)),
   dict(b=((.3,.33,.36),.8,.34,.06),t=((.2,.22,.25),.85,.32,.04),c=((.66,.3,.12),.95,.28,.03)),
   dict(b=((.13,.21,.36),.85,.3,.02),t=((.09,.13,.2),.85,.3,.02),c=((.7,.42,.16),.95,.24,.0)),
   dict(b=((.085,.092,.108),.8,.3,.0),t=((.1,.108,.122),.85,.28,.0),c=((.5,.27,.12),.95,.25,.0))]
GLOW={3:((.02,.42,.6),1.5),4:((.9,.16,.01),1.9)};k=1;_std,_mat,_view=lib.std,lib.mat,lib.view
def std():
    m=_std();q=T[k];m['st']=_mat('st%d'%k,*q['t'],(.16,.055,.02));m['cu']=_mat('cu%d'%k,*q['c'],(.12,.06,.04));m['bd']=_mat('bd%d'%k,*q['b'],(.2,.075,.03),ns=.8)
    if k in GLOW:m['gl']=_mat('gl%d'%k,GLOW[k][0],emit=GLOW[k][1])
    return m
def ymat(n,*a,**d):return std()['bd'] if n in('sb','hb') else _mat(n,*a,**d)
yard.std=std;yard.mat=ymat
def ring():
    reset(3,.9);m=std();R=1.95
    for y in(-1.12,1.12):
        tor(0,y,0,R,.13,m['st']);tor(0,y*1.06,0,R-.17,.055,m['cu'])
        for i in range(40):a=math.tau*i/40;box(math.cos(a)*(R+.13),math.sin(a)*(R+.13),.1,.13,m['dk'],y,.16,.01,rot=-a)
        [ball(math.cos(a)*(R),y-.12 if y<0 else y+.12,math.sin(a)*R,.045,m['br']) for a in[math.tau*(i+.5)/20 for i in range(20)]]
    for i in range(8):a=math.tau*(i+.5)/8;cyl((math.cos(a)*R,-1.12,math.sin(a)*R),(math.cos(a)*R,1.12,math.sin(a)*R),.07,m['st'])
    # a tartályt fogó asztal és a két szorító pofa
    for y in(-1.12,1.12):
        box(0,-.98,3.0,.2,m['cu'],y,.14,.03);box(0,1.0,2.9,.14,m['st'],y,.12,.02)
        for sx in(-1,1):box(sx*1.42,0,.13,1.9,m['st'],y,.12,.02);box(sx*1.05,.9,.5,.2,m['ye'],y*1.05,.12,.03)
    if k>=2:
        for i in range(8):a=math.tau*i/8;box(math.cos(a)*(R-.02),math.sin(a)*(R-.02),.5,.3,m['bd'],-1.2,.1,.05,rot=-a+math.pi/2)
    if 'gl' in m:tor(0,-1.27,0,R-.06,.028,m['gl'])
    shot('ring%d'%k,-2.2,-2.2,2.2,2.2,110)
def stand():
    # két magas bak a garat két oldalán, tetejükön a gyűrűt hordó görgő, jobbra a hajtómű; z = 0 a rakodó szintje
    reset(3,.9);m=std();gx,gz,b=1.62,4.84,2.3
    for sx in(-1,1):
        for y in(-1.12,1.12):
            cyl((sx*gx,y,gz),(sx*b,y,.1),.14,m['st'],.02,4);cyl((sx*(b-.12),y,3.2),(sx*(b+.28),y,.1),.1,m['st'],.02,4);[box(sx*(b+.02-.07*i),.75+i*.85,.42,.1,m['st'],y,.12,.02) for i in range(4)];box(sx*(b+.1),.08,.95,.16,m['dk'],y,.5,.03)
            cyl((sx*gx,y-.17,gz),(sx*gx,y+.17,gz),.31,m['cu'],.03);cyl((sx*gx,y-.21,gz),(sx*gx,y+.21,gz),.12,m['br'],.02)
    x,z=b+.12,3.75;box(x-.15,z-.45,.9,.14,m['dk'],-1.3,.6,.02);cyl((x,-1.6,z),(x,-.9,z),.42,m['bd'],.04);cyl((x,-1.66,z),(x,-1.58,z),.29,m['cu'],.03);[ball(x+math.cos(a)*.36,-1.6,z+math.sin(a)*.36,.03,m['br']) for a in[i*math.tau/8 for i in range(8)]]
    if 'gl' in m:cyl((x,-1.7,z),(x,-1.65,z),.11,m['gl'],.01)
    shot('stand%d'%k,-2.9,0,2.9,5.2,80)
def lift():
    reset(3,.9);m=std()
    for x in(-1.72,1.72):
        for y in(-1.05,1.05):box(x,3.3,.2,6.6,m['st'],y,.2,.03)
        box(x,.1,.6,.2,m['dk'],0,2.7,.03);[box(x,.7+i*1.18,.1,1.2,m['st'],0,.08,.01) for i in range(5)];[ball(x,-1.17,.35+i*.4,.03,m['br']) for i in range(16)]
        cyl((x,-1.05,6.6),(x,-1.05,6.75),.2,m['cu'],.02)
    for x in(-1.72,1.72):cyl((x,-1.28,.2),(x,-1.28,2.2),.13,m['cu'],.02)
    shot('mast%d'%k,-2.1,0,2.1,6.9,80)
    reset(3,.9);m=std()
    for z in(0,2.1):
        box(0,z-.12,3.2,.24,m['ye'],0,2.0,.04);[cyl((-1.4+i*.35,-.9,z+.02),(-1.4+i*.35,.9,z+.02),.06,m['ch'],.005) for i in range(9)];riv([-1.45+i*.29 for i in range(11)],z-.12,-1.02,m['dk'])
    for x in(-1.52,1.52):
        for y in(-.95,.95):box(x,.95,.14,2.1,m['st'],y,.14,.02)
    shot('deck%d'%k,-1.75,-.3,1.75,2.25,100)
def crush():
    reset(3.2,1);m=std();cyl((0,-.3,0),(0,.3,0),.3,m['st'],.02)
    for i in range(9):a=math.tau*i/9;box(math.cos(a)*.34,math.sin(a)*.34,.17,.15,m['cu'],0,.56,.03,rot=-a)
    cyl((0,-.36,0),(0,-.3,0),.12,m['br'],.01);shot('crush%d'%k,-.5,-.5,.5,.5,130)
def extra(n,*ar):
    # a siló fokozatonkénti többlete a yard.py alakjára
    if n=='silo':
        m=std();r=3.1
        if k==0:
            for x,z,w,h in((-2.1,2.9,1.3,1.0),(1.9,-1.6,1.4,1.2),(-2.0,-3.4,1.1,.8)):box(x,z,w,h,m['bd'],-2.5,.5,.04,rot=.04);[ball(x+sx*w*.42,-2.78,z+sz*h*.4,.05,m['dk']) for sx in(-1,1) for sz in(-1,1)]
        if k>=2:
            for z in(3.35,.95,-1.4,-3.5):cyl((0,0,z-.32),(0,0,z+.32),r+.07,m['bd'],.03,96)
            for i in range(9):a=math.pi*(1+(i+.5)/9);cyl((math.cos(a)*(r+.12),math.sin(a)*(r+.12),-4.5),(math.cos(a)*(r+.12),math.sin(a)*(r+.12),4.5),.075,m['cu'],.01)
        if k>=3:
            for z in(4.05,1.55,-.9,-3):tor(0,0,z,r+.1,.05,m['gl'],'z')
            for sx in(-1,1):box(sx*2.35,.2,.5,6.6,m['bd'],-2.35,.4,.1);box(sx*2.35,.2,.1,6.0,m['gl'],-2.58,.05,.01)
        if k>=4:
            for i in range(6):a=math.pi*(1+(i+.5)/6);cyl((math.cos(a)*2.6,math.sin(a)*2.6,5.0),(math.cos(a)*1.9,math.sin(a)*1.9,6.7),.16,m['cu'],.02,20,.03)
    if n=='belt' and k>=3:
        pass
    if n[:4]=='silo':ar=(*ar[:4],72)
    _view(n+str(k) if n in('silo','siloR','belt') else 'x_'+n,*ar)
yard.view=extra
def silo():yard.silo()
def belt():yard.beltb()
# név, utána a hozzá tartozó fokozatok; fokozat nélkül: 1
F=globals();J=[]
for a in ARG:
    if a.isdigit():J[-1][1].append(int(a))
    else:J.append((a,[]))
for f,l in J:
    for k in l or [1]:F[f]()
