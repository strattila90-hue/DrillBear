# A páncél nyílása és zárása külön, hanggal: python3 klip.py → out/pancel.mp4
import sys,subprocess,numpy as np;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));sys.argv=['x']
import telepkep as T
from telepvag import *
from multiprocessing import Pool
F=[f for a,b in((A['n1'],A['k6']),(A['z1'],A['k13'])) for f in range(round(a*24),round(b*24))];O=T.O
pr=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 20 -preset medium -tune grain -pix_fmt yuv420p {O}klip_v.mp4'.split(),stdin=subprocess.PIPE);B=np.zeros((720,1280,3),np.uint8)
with Pool(4) as p:
  for a in p.imap(T.frame,F,4):B[88:632]=a;pr.stdin.write(B.tobytes())
pr.stdin.close();pr.wait();a,b,c,d=A['n1'],A['k6'],A['z1'],A['k13']
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',O+'klip_v.mp4','-i',O+'ind.wav','-filter_complex',f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.15,afade=t=out:st={b-a-.25}:d=0.25[x];[1:a]atrim={c}:{d},asetpts=PTS-STARTPTS,afade=t=in:d=0.15,afade=t=out:st={d-c-.3}:d=0.3[y];[x][y]concat=n=2:v=0:a=1,alimiter=limit=0.8:level=false:latency=1[z]','-map','0:v','-map','[z]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',O+'pancel.mp4'])
print(len(F),'kocka')
