"""A belső mag köré tekeredő Gro'Mor háttere (assets/story/gc.webp, v7.81) a tulajdonos képéből: az oldalnézeti fej helyére test és mag kerül,
mert a lény egyetlen, közös fejét a render/film/gromor.js rajzolja rá. Futtatás: python3 tools/gromor_coil.py <kép.jpg, 2048×2048> [mappa]"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=Image.open(sys.argv[1]).convert('RGB').resize((1100,1100),Image.LANCZOS);A=np.array(S).astype(float);O=A.copy();H,W=A.shape[:2]
def mask(p,r=3):
    m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon(p,fill=255);return (np.array(m.filter(ImageFilter.GaussianBlur(r)))/255.)[...,None]
# a mag mozaikja a fej helyére: a gömb jobb feléről, tükrözve
src=O[430:750,560:900][:,::-1];pat=A.copy();pat[570:890,330:670]=src;m=mask([(340,570),(470,560),(600,590),(660,650),(650,700),(620,800),(610,880),(540,880),(440,800),(400,700)],5);A=A*(1-m)+pat*m
# a test folytatása jobbra, a nyakig
Y,X=np.mgrid[0:H,0:W];b=O[600:810,215:365];ext=A.copy();ext[612:822,335:485]=b;m=mask([(330,640),(400,645),(455,655),(480,690),(484,750),(465,790),(400,792),(330,790)],3);A=A*(1-m)+ext*m
# a régi állkapocs hegye a farok végénél
sh=A.copy();sh[740:890,570:680]=O[610:760,700:810];m=mask([(575,790),(604,766),(622,782),(642,796),(652,830),(640,864),(596,868),(572,840)],3);A=A*(1-m)+sh*m
Image.fromarray(np.clip(A,0,255).astype('uint8')).resize((900,900),Image.LANCZOS).save((sys.argv[2] if len(sys.argv)>2 else 'assets/story')+'/gc.webp',quality=74,method=6)
