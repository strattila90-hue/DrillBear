#!/usr/bin/env python3
"""A menügombok képei (assets/nav/): a játék saját rajzaiból, a gombhoz méretezve (v8.10).
Futtatás: python3 tools/nav_icons.py – a Műhely rajzai, a mozdony vagy a könyv változása után újra."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
SRC=dict(furas='ws/f4',muhely='ws/d4',raktar='ws/c4',depo='depot2/l2',tudas='story/bk')
W,H=264,168  # kétszeres kijelzőre is éles a legnagyobb gombon
os.makedirs(R+'/nav',exist_ok=True)
for k,f in SRC.items():
    im=Image.open(f'{R}/{f}.webp').convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda a:255*(a>12)).getbbox())
    s=min(W/im.width,H/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im.save(f'{R}/nav/{k}.webp',quality=88,method=6); print(k,im.size,os.path.getsize(f'{R}/nav/{k}.webp'))
