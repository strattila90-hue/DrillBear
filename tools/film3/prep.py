# out/m.glb → out/m.blend, és a festett gyerekfigurák kivágása (assets/story/ep/kt.webp)
import os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','')
import bpy,mathutils as mu
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=O+'m.glb')
lo=[1e9]*3;hi=[-1e9]*3;box={}
for o in bpy.data.objects:
  if o.type=='MESH':
    P=[o.matrix_world@mu.Vector(c) for c in o.bound_box];a=[min(p[i] for p in P) for i in range(3)];b=[max(p[i] for p in P) for i in range(3)]
    for i in range(3):lo[i]=min(lo[i],a[i]);hi[i]=max(hi[i],b[i])
    if o.data.name.startswith(('drill','bulb','lamp','trk')) or 'drill' in o.name:print(o.name,[round(v,2) for v in a+b])
print('BB',lo,hi)
bpy.ops.wm.save_as_mainfile(filepath=O+'m.blend')
from PIL import Image
k=Image.open(O+'../../../assets/story/ep/kt.webp').convert('RGBA')
for n,(x,y,w,h) in dict(po=(724,0,105,274),n1=(470,382,125,266)).items():k.crop((x,y,x+w,y+h)).resize((w*3,h*3),Image.LANCZOS).save(O+n+'.png')
