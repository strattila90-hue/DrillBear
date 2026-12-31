#!/bin/sh
# Gépindítás: python3-mal előbb a kockák (mech.mjs, mech.py gear|joint|roof|legs|head), a fényréteg (ugyanez _g végződéssel), a füst (smoke.py) és a hang (mechsnd.py), ez csak összevágja → out/gepinditas.mp4
set -e
cd "$(dirname "$0")/out"
python3 - <<'P'
import sys,glob,subprocess,numpy as np
sys.path.insert(0,'..')
import os;d=os.getcwd()
from PIL import Image
import post,mechfx;os.chdir(d)
p=subprocess.Popen('ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -i mech.wav -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart gepinditas.mp4'.split(),stdin=subprocess.PIPE)
B=np.zeros((720,1280,3),np.uint8);n=0
def out(a):p.stdin.write(a.tobytes())
for i in range(29):out(B)
for s,D in(('gear',58),('joint',60),('roof',58),('legs',86),('head',101)):
  for i in range(D):
    a=np.asarray(Image.open(f'mech/{s}/{i+1:04d}.png').convert('RGB').resize((1280,544),Image.LANCZOS),float)/255
    a=mechfx.fx(s,i,a)
    if s=='gear':a=a*min(1,i/6)
    F=B.copy();F[88:632]=np.uint8(post.post(a,n)*255);out(F);n+=1
for i in range(50):out(B)
p.stdin.close();p.wait()
P
