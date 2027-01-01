# Az átvezetők mozgó változatának közös része: hosszak (kocka, 24/mp), teljesen kiszámolt szakaszok, kockák számítása. A kimaradó kockákat az atvfilm.py becsüli a szomszédokból.
import os,time
N={'2':200,'3':190,'4':200,'5':200,'7':220,'8':216}
ESES=(34,62)# 7: a kristálylap esése (kocka)
TELI={'7':((ESES[0],ESES[1]+22),)}
LEPES=3
sima=lambda u:(u:=min(1,max(0,u)))*u*u*(10-15*u+6*u*u)
def futtat(bpy,K,ups,out,test=()):
  s=bpy.context.scene;n=N[K];D=out+'atvez/m'+K+'/';os.makedirs(D,exist_ok=True);s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.resolution_x=960;s.render.resolution_y=408;s.render.resolution_percentage=100
  s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.04
  for f in test or [f for f in range(1,n+1) if f==n or f%LEPES==1 or any(a<=f<=b for a,b in TELI.get(K,()))]:
    p=out+'atvez/t%s_%d.png'%(K,f) if test else D+'%04d.png'%f
    if not test and os.path.exists(p):continue
    t=time.time();s.frame_set(f)
    for u in ups:u(f)
    s.render.filepath=p+'.tmp.png';bpy.ops.render.render(write_still=True);os.replace(p+'.tmp.png',p);print('KOCKA',K,f,round(time.time()-t,1),flush=True)
