# A tűzgolyó és a szúróláng képkockáiból egyetlen képlap: assets/scene/boom.webp (a felosztás számai: data/boom.js SHEET).
# Futás: python3 atlas.py <a sim.py kimenete, pl. mappa/k> <a jet.py kimenete, pl. mappa/j> <cél.webp>
# Felül 8 × 4 tűzgolyó (256 képpont), alatta 8 × 3 szúróláng (256 × 80 képpont; a rés a bal szél közepén).
import numpy as np, sys
from PIL import Image
k,j,out=sys.argv[1:4]
def rgba(a,e):# az izzás önmagában is takar: így sötét és világos háttér előtt is ugyanaz a láng
    c=np.clip(1-np.exp(-a[...,:3]*e),0,1)**(1/1.9);al=np.clip(np.maximum(a[...,3],c.max(-1)),0,1);al=np.where(al<.012,0,al)
    return Image.fromarray((np.concatenate([np.clip(c/np.maximum(al,1e-3)[...,None],0,1),al[...,None]],-1)*255+.5).astype('uint8'),'RGBA')
def big(im,s):# nagyítás előre szorzott színekkel, hogy a szélén ne legyen sötét perem
    a=np.asarray(im).astype('f4')/255;a[...,:3]*=a[...,3:];ch=[np.asarray(Image.fromarray(a[...,q]).resize(s,Image.BICUBIC)) for q in range(4)];a=np.clip(np.stack(ch,-1),0,1);al=np.maximum(a[...,3:],1e-3);a[...,:3]=np.clip(a[...,:3]/al,0,1);return Image.fromarray((a*255+.5).astype('uint8'),'RGBA')
S=Image.new('RGBA',(2048,1024+240))
for i in range(32):S.paste(big(rgba(np.load(f'{k}_{i:02d}.npy'),1.0),(256,256)),(i%8*256,i//8*256))
for i in range(24):
    a=np.load(f'{j}_{i:02d}.npy')[13:59,2:149];h=np.minimum(1,np.minimum(np.arange(46),45-np.arange(46))/7)[:,None,None];w=np.minimum(1,(146-np.arange(147))/16)[None,:,None]
    S.paste(big(rgba(a*h*w,1.25),(256,80)),(i%8*256,1024+i//8*80))
S.save(out,quality=78,alpha_quality=80,method=6)
