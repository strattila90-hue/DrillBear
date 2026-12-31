# Próbakép a gépindítás kész kockáiból: python3 proba.py roof:22 head:90 … → out/pt.jpg
import sys,numpy as np;from PIL import Image
import mechfx as m,post
S=Image.new('RGB',(1920,1224))
for q,(s,i) in enumerate([(a.split(':')[0],int(a.split(':')[1])) for a in sys.argv[1:]]):
  a=np.asarray(Image.open(m.O+f'mech/{s}/{i+1:04d}.png').convert('RGB').resize((1280,544),Image.LANCZOS),float)/255
  S.paste(Image.fromarray(np.uint8(post.post(m.fx(s,i,a),i)*255)).resize((960,408)),(q%2*960,q//2*408))
S.save(m.O+'pt.jpg')
