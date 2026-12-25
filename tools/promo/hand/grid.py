import sys,math,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import scene,bpy,numpy as np
from bpy_extras.object_utils import world_to_camera_view as wv
from mathutils import Vector
O=os.path.join(os.environ['OUT'],'grid','');os.makedirs(O,exist_ok=True)
W,H=936,1224;sc,me,pen,e=scene.build(W,H,26,14,math.radians(37),(7,-5),(-.25,.15,1));bpy.context.view_layer.update()
def px(p):
    v=wv(sc,sc.camera,Vector(p));return [v.x*W,(1-v.y)*H,v.z]
ds=scene.ds;V=[]
for i in range(25):
    scene.pose(me,pen,ds[i//5],ds[i%5]);bpy.context.view_layer.update();m=e.matrix_world;pv=[m@Vector(p) for p in scene.G['GP'][i]];cz=[m@(pen.matrix_basis@Vector((0,0,z))) for z in np.linspace(0,19.5,14)];V.append([px(p) for p in pv]+[px(p) for p in cz])
np.savez(O+'proj.npz',V=np.array(V),F=scene.G['F'],ds=ds,o=px((0,0,0)),x=px((1,0,0)),y=px((0,1,0)),hx=px(e.matrix_world@Vector((1,0,0))),hy=px(e.matrix_world@Vector((0,1,0))))
for i in [12,10,14,2,22,0,4,20,24]+[j for j in range(25) if j%2 or j in(6,8,16,18)]:
    f=O+'g%02d.png'%i
    if os.path.exists(f):continue
    scene.pose(me,pen,ds[i//5],ds[i%5]);sc.render.filepath=f;bpy.ops.render.render(write_still=True)
