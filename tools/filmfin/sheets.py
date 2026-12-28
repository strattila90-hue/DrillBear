"""A zárófilm falán lévő négy kis tervrajz cseréje az fx lapon, a pack.py bemenetei nélkül. Futtatás a gyökérből: python3 tools/filmfin/sheets.py"""
import subprocess,io
from PIL import Image
p='assets/story/fin/fx.webp';f=Image.open(io.BytesIO(subprocess.check_output(['git','show','408e772:'+p]))).convert('RGBA')
for n,(x,y,w,h) in {1:(0,389,300,212),2:(0,603,250,177),3:(302,389,300,212),4:(252,603,250,177)}.items():
    f.paste(Image.open(f'assets/sheets/s{n}.webp').convert('RGBA').resize((w,h),Image.LANCZOS),(x,y))
f.save(p,quality=88,alpha_quality=100,method=6);import os;print(f.size,os.path.getsize(p))
