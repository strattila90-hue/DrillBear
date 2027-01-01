# A zárókép kis gépe: a film gépe zárt páncéllal, a mag fényében, átlátszó háttérrel → out/melygep.png
import sys;sys.argv=sys.argv[:1]
from telepfilm import *
import telepfilm as F
bas(2,hv=(1,1),spp=40,exp=.0);s=bpy.context.scene;M=next(o for o in bpy.data.objects if o.name.startswith('root') or o==F.M0)
be={M,*M.children_recursive}
for o in bpy.data.objects:
  if o not in be and o.type!='CAMERA':o.hide_render=True
s.world.use_nodes=True;nt=s.world.node_tree;b=next(x for x in nt.nodes if x.type=='BACKGROUND');[nt.links.remove(l) for i in b.inputs for l in list(i.links)];b.inputs[0].default_value=(.20,.055,.016,1);b.inputs[1].default_value=.35
light('AREA',(22,10,8),(0,0,3.5),9000,(1,.42,.12),12);light('AREA',(2,-22,16),(0,0,3),1500,(1,.40,.14),8);light('AREA',(-4,16,13),(0,0,4),3500,(1,.5,.18),8)
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,0));bpy.context.object.is_shadow_catcher=True
e=V((-17,-31,15));g=V((-.3,0,3.0));cam(tuple(e),tuple(g),62);s.render.film_transparent=True;s.render.resolution_x=900;s.render.resolution_y=560;s.render.use_motion_blur=False;s.frame_set(1);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=OUT+'melygep.png';bpy.ops.render.render(write_still=True)
