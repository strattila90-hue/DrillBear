#!/usr/bin/env python3
"""A menügombok képei (assets/nav/): a játék saját rajzaiból, a gombhoz méretezve (v8.10).
Futtatás: python3 tools/nav_icons.py – a Műhely rajzai, a mozdony vagy a könyv változása után újra."""
from PIL import Image,ImageEnhance
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
SRC=dict(furas='ws/f4',muhely='ws/d4',raktar='ws/c4',depo=None,tudas='story/bk')
W,H=264,168  # kétszeres kijelzőre is éles a legnagyobb gombon
def loco():
    """a kis gőzmozdony kerekekkel: a jelenetben (render/depot2/train.js) a kerék és a hajtókar külön kép; méterben a data/depot2.js LOCO[0] szerint"""
    K,L,TOP,GR=90,5.8,3.5,3.75; c=Image.new('RGBA',(round((L+.75)*K),round((GR+.05)*K)))
    def put(n,x,y,w,h,g=1):
        q=Image.open(f'{R}/depot2/{n}.webp').convert('RGBA').resize((round(w*K),round(h*K)),Image.LANCZOS)
        if g!=1: q=Image.merge('RGBA',[b.point(lambda v:min(255,round(v*g))) for b in q.split()[:3]]+[q.getchannel('A')])
        c.alpha_composite(q,(round(x*K),round(y*K)))
    put('l0u',0,0,L+.75,3.9*(GR+.05)/3.9); W,r=(2.15,3.3),.55  # a kerék kicsit nagyobb és világosabb, hogy a gombon is látsszon
    for a in W: put('ws',a+.35-r,GR-2*r,2*r,2*r,1.5)
    put('l0',0,0,L+.75,GR+.05,1.25)
    y=GR-r+.1; put('crod',W[0]+.35-.1,y-.1,W[1]-W[0]+.2,.24,1.4); put('crod',W[1]+.35-.1,y-.1,1.2,.24,1.4)
    return c
# v8.32: egységes, meleg barna acél, mint a gép; a gombon is olvasható fényerővel: [R, G, B szorzó, telítettség]
TONE=dict(furas=(1.52,1.24,.96,1.1),muhely=(1.5,1.24,.96,1.05),raktar=(1.36,1.1,.84,1.1),depo=(1.12,1.04,.94,.82),tudas=(.98,.9,.76,.9))
def tone(im,q):
    a=im.getchannel('A');c=ImageEnhance.Color(im.convert('RGB')).enhance(q[3]).split();return Image.merge('RGBA',[b.point(lambda v,g=g:min(255,round(255*(1-(1-min(1,v/255*g*.8))**1.25)))) for b,g in zip(c,q)]+[a])
os.makedirs(R+'/nav',exist_ok=True)
for k,f in SRC.items():
    im=loco() if f is None else Image.open(f'{R}/{f}.webp').convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda a:255*(a>12)).getbbox())
    s=min(W/im.width,H/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im=tone(im,TONE[k]);im.save(f'{R}/nav/{k}.webp',quality=88,method=6); print(k,im.size,os.path.getsize(f'{R}/nav/{k}.webp'))
