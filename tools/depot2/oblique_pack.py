"""Depó 4: az oblique.py képeiből (out/) a játék képei (assets/depot2/): apron, side, roof, mback és a lapok fokozatonként: t0..t4 (siló), w0..w4 (szalag, gyűrű, állvány, garat, törő, átadófej, emelő), swap (a tartály és a gép hátsó ajtaja).
A lapok beosztása: data/depot3.js SHEET. A siló és a törő képe: tippler.py silo 0 1 2 3 4 crush 0 1 2 3 4. Futtatás: python3 tools/depot2/oblique_pack.py"""
import os
from pack import tone,line
from PIL import Image
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'out');A=os.path.join(H,'..','..','assets','depot2')
R=lambda n:Image.open(os.path.join(O,n+'.png')).convert('RGBA')
P=lambda n:line(tone(R(n),.82,1.04,1.12))
def put(f,wh,L,q):
    s=Image.new('RGBA',wh)
    for i,x,y in L:
        assert x+i.width<=wh[0] and y+i.height<=wh[1],(f,x,y,i.size);s.paste(i,(x,y))
    s.save(os.path.join(A,f+'.webp'),'WEBP',quality=q,alpha_quality=60,method=6)
def silo(n):   # az ablak bíbor jelölése átlátszó
    i=R(n);a=np.array(i).astype(int);r,g,b=a[...,0],a[...,1],a[...,2];k=(r>150)&(b>150)&(g<r*.86)&(g<b*.86)&(abs(r-b)<70);ys,xs=np.where(k);w=[int(np.percentile(xs,.5)),int(np.percentile(ys,.5)),int(np.percentile(xs,99.5))+1,int(np.percentile(ys,99.5))+1];i=P(n);i.paste((0,0,0,0),(w[0]-1,w[1]-5,w[2]+1,w[3]+5));return i
for k in range(5):
    if not os.path.exists(os.path.join(O,'head%d.png'%k)):continue
    put('t%d'%k,(1008,1375),[(silo('silo%d'%k),0,0),(P('siloR%d'%k),504,0)],64)
    put('w%d'%k,(1864,1552),[(P(n+str(k)),x,y) for n,x,y in(('beltO',0,0),('mastF',912,0),('mastB',1304,0),('crush',1700,0),('bar',1700,140),('standF',0,712),('standB',502,712),('ringF',1004,712),('hopO',1488,712),('deckF',0,1221),('deckB',378,1221),('ringB',1004,1200),('head',1488,1124))],50)
put('swap',(536,460),[(P('contS'),0,0),(P('contT').resize((180,144)),180,0),(P('portO'),0,152),(P('portC'),268,152)],80)
# a fal világos, meleg betonszíne megmarad (a közös tónus hidegebbre húzná)
from PIL import ImageEnhance
H_=lambda n:os.path.exists(os.path.join(O,n+'.png'))   # ami most nem készült el, marad a régi
if H_('apron'):i=R('apron');a=i.getchannel('A');c=ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(.92)).enhance(.94);c.putalpha(a);c.save(os.path.join(A,'apron.webp'),'WEBP',quality=76,method=6)
for n,f,b,q in(('side','side',1.0,76),('roof','roof',1.0,76),('back','mback',1.0,78)):
    if H_(n):tone(R(n),.86,1.02,b).save(os.path.join(A,f+'.webp'),'WEBP',quality=q,method=6)
for f in('apron','side','roof','mback','swap','t0','t4','w0','w4'):print(f,Image.open(os.path.join(A,f+'.webp')).size,os.path.getsize(os.path.join(A,f+'.webp'))//1024,'KB')
