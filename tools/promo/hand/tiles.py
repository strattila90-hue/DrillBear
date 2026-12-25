"""A játék rajzoló keze: 7×7 ujjállás (a hegy ±RNG képpontra a nyugalmi helyétől) árnyék nélkül, és a teljes alkar (arm.png; árnyékkal: armsh.png). Kimenet: OUT/tiles
   Használat: MPFB2=… SKIN=… OUT=… python tiles.py ; összeállítás: tools/filmhand/atlas.py"""
import sys,math,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import scene,bpy,numpy as np
O=os.path.join(os.environ['OUT'],'tiles','');os.makedirs(O,exist_ok=True)
W,H,K=936,1224,.8;N,RNG=7,22.;BOX=(196,228,692,672) # a mozgó rész a 936×1224-es képen: x0,y0,x1,y1
g=np.load(os.path.join(os.environ['OUT'],'grid','proj.npz'));o=g['o'][:2];A=np.linalg.inv(np.stack([g['hx'][:2]-o,g['hy'][:2]-o],1))
AW,AH=1240,1480 # a teljes alkar képe: jobbra és lefelé nagyobb, a bal felső sarok ugyanaz
def go(f,r):
    if os.path.exists(O+f):return
    d=A@np.array(r,float);scene.pose(me,pen,d[0],d[1]);sc.render.filepath=O+f;bpy.ops.render.render(write_still=True)
def build(w,h,shadow):
    global sc,me,pen,e
    sc,me,pen,e=scene.build(w,h,26*w/W,18,math.radians(37),(7,-5),(-.25,.15,1));sc.render.resolution_percentage=round(K*100);c=sc.camera;bpy.context.view_layer.update();M=c.matrix_world.to_3x3();s=26/W;c.location+=M.col[0]*((w-W)/2*s)-M.col[1]*((h-H)/2*s)
    for q in sc.objects:
        if getattr(q,'is_shadow_catcher',False) and not shadow:q.is_shadow_catcher=False;q.visible_camera=False
build(AW,AH,True);go('armsh.png',(0,0));build(AW,AH,False);go('arm.png',(0,0));build(W,H,False)
R=sc.render;R.use_border=True;R.use_crop_to_border=True;R.border_min_x,R.border_max_x=BOX[0]/W,BOX[2]/W;R.border_min_y,R.border_max_y=1-BOX[3]/H,1-BOX[1]/H
for k in sorted(range(N*N),key=lambda k:abs(k%N-N//2)+abs(k//N-N//2)):go('t%02d.png'%k,((k%N/(N-1)*2-1)*RNG,(k//N/(N-1)*2-1)*RNG))
