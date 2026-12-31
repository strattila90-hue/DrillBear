"""Depó 4: az oblique.py képeiből (out/) a játék képei (assets/depot2/): apron, side, roof, mback és a lapok: t0..t4 (siló, szalag, gyűrű, állvány), swap (emelő, tartály, törő).
A lapok beosztása: data/depot3.js SHEET. A siló és a törő a tippler.py kész képe: ha az out/ mappában nincs, a mostani lapokról veszi át. Futtatás: python3 tools/depot2/oblique_pack.py"""
import os
from pack import tone,line
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'out');A=os.path.join(H,'..','..','assets','depot2')
R=lambda n:Image.open(os.path.join(O,n+'.png')).convert('RGBA')
P=lambda n:line(tone(R(n),.82,1.04,1.12))
def old(n,lap,x,y,w,h):
    f=os.path.join(O,'o_'+n+'.png')
    if not os.path.exists(f):Image.open(os.path.join(A,lap+'.webp')).convert('RGBA').crop((x,y,x+w,y+h)).save(f)
    return Image.open(f).convert('RGBA')
def put(f,wh,L,q):
    s=Image.new('RGBA',wh)
    for i,x,y in L:s.paste(i,(x,y))
    s.save(os.path.join(A,f+'.webp'),'WEBP',quality=q,alpha_quality=60,method=6)
for k in range(5):
    t='t%d'%k;put(t,(2124,1070),[(old('silo%d'%k,t,0,0,392,1070),0,0),(old('siloR%d'%k,t,392,0,392,1070),392,0),(P('beltO%d'%k),784,0),(P('ringF%d'%k),784,534),(P('standF%d'%k),1268,534),(P('standB%d'%k),1468,0),(P('ringB%d'%k),1770,534),(P('bar%d'%k),1980,0)],74)
put('swap',(1162,744),[(P('mastF1'),0,0),(P('mastB1'),392,0),(P('deckF1'),784,0),(P('deckB1'),784,284),(old('crush1','swap',336,255,130,130),784,568),(P('contS'),914,568),(P('contT').resize((180,144)),0,600)],78)
# a fal világos, meleg betonszíne megmarad (a közös tónus hidegebbre húzná)
from PIL import ImageEnhance
i=R('apron');a=i.getchannel('A');c=ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(.92)).enhance(.94);c.putalpha(a);c.save(os.path.join(A,'apron.webp'),'WEBP',quality=76,method=6)
for n,f,b,q in(('side','side',1.0,76),('roof','roof',1.0,76),('back','mback',1.0,78)):
    tone(R(n),.86,1.02,b).save(os.path.join(A,f+'.webp'),'WEBP',quality=q,method=6)
for f in('apron','side','roof','mback','swap','t0','t4'):print(f,Image.open(os.path.join(A,f+'.webp')).size,os.path.getsize(os.path.join(A,f+'.webp'))//1024,'KB')
