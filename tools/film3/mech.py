# A gépindítás közelképei valódi alkatrészmozgással: python3 mech.py <jelenet> [próbakocka …]; a kockák: out/mech/<jelenet>/
from lib import *
import json
from mathutils import Matrix as Mx
sh=sys.argv[1];test=[int(a) for a in sys.argv[2:]];J=json.load(open(OUT+'mech.json'))[sh]
s=init(w=960,h=408,spp=20,exp=.15);C=Mx.Rotation(math.pi/2,4,'X');Ci=C.inverted();n=round(J['d']*24)
s.render.fps=24;s.frame_start=1;s.frame_end=n;s.render.use_persistent_data=True;s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45;s.cycles.max_bounces=4;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.06
def m4(e):return C@Mx([[e[r+4*c] for c in range(4)] for r in range(4)])@Ci
for k,e in J['first'].items():
  o=bpy.data.objects.get(k)
  if not o or o.type!='EMPTY' and k not in J['mv'] and k not in('drill',):
    if not o:continue
  o.rotation_mode='QUATERNION';o.matrix_basis=m4(e)
  if k in J['mv']:
    pq=None
    for i,e in enumerate(J['mv'][k]):
      o.matrix_basis=m4(e);q=o.rotation_quaternion.copy()
      if pq and q.dot(pq)<0:q.negate();o.rotation_quaternion=q
      pq=q
      for p in('location','rotation_quaternion','scale'):o.keyframe_insert(p,frame=i+1)
for o in bpy.data.objects:
  if o.name.startswith('stand') and sh!='legs':o.hide_render=True
# a játék hangárjának fala és padlója
def tex(fn,rep,rough,bump=.25,dark=1):
  m=bpy.data.materials.new(fn);m.use_nodes=True;t=m.node_tree;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');g=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(*rep,1);i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'../../../medve/img/'+fn);L=t.links.new;L(g.outputs['UV'],mp.inputs[0]);L(mp.outputs[0],i.inputs[0]);x=t.nodes.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[2].default_value=(dark,)*3+(1,);L(i.outputs[0],x.inputs[1]);L(x.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;L(i.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);return m
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(tex('padlo.webp',(4,4),.42,.2,.5))
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,13,7),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(60,16,1);o.data.materials.append(tex('fal.webp',(4,1),.8,.3,.4))
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.004,.006,.01,1)
A=lambda p,t,e,c,z:light('AREA',p,t,e,c,z)
cold=(.45,.65,1);warm=(1,.62,.3)
S=dict(
 joint=dict(a=((-2.9,-7.6,3.5),(.05,-1,3.85)),b=((-2.1,-7.2,3.6),(.1,-1,3.8)),l=58,f=1.8),
 gear=dict(a=((3.4,-5.4,3.4),(2.12,-1.6,3.75)),b=((3.0,-5.1,3.55),(2.12,-1.6,3.75)),l=62,f=1.6),
 legs=dict(a=((-9.2,-8.4,.65),(-2.6,-.8,1.9)),b=((-8.4,-8.0,.75),(-2.6,-.8,1.7)),l=36,f=2.8),
 roof=dict(a=((-10.6,-4.6,7.7),(-5.4,0,6.2)),b=((-10.2,-4.2,7.5),(-5.4,0,5.8)),l=42,f=2.4),
 head=dict(a=((11.5,-3.6,1.2),(3.8,0,2.5)),b=((8.9,-1.5,1.5),(3.8,0,2.65)),l=32,f=2.8))[sh]
if sh=='joint':A((-6,-9,7),(0,-1.5,3.7),900,warm,1.5);A((6,-4,8),(0,-1,3.7),1100,cold,2);A((-1,-6,.6),(0,-1,3),160,warm,1)
if sh=='gear':A((5.5,-7,6.5),(2,-1.6,3.7),650,warm,1.2);A((-1.5,-5,6.5),(2,-1.6,3.7),700,cold,1.5);light('POINT',(2.1,-.9,3.75),None,45,(1,.4,.12),.1)
if sh=='legs':A((3,-9,5),(-2,-1,1.2),1300,warm,1.6);A((-8,5,3.5),(-3,0,1.2),1500,cold,2);A((-3,-3,.15),(-3,-1,2),60,warm,1.5)
if sh=='roof':A((-13,4,12),(-5,0,6),1700,cold,2);A((0,-7,11),(-5,0,6),1100,warm,1.5);light('POINT',(-5.7,0,4.6),None,160,(1,.35,.08),.3)
if sh=='head':
  A((9,7,6.5),(4,0,2.4),1500,cold,2);A((5,-8,6),(4,0,2.4),900,warm,1.4)
  e=light('AREA',(4,9,3),(4.5,0,2.6),2200,(1,.5,.2),3);e.data.keyframe_insert('energy',frame=70);e.data.energy=2200;e.data.keyframe_insert('energy',frame=84);e.data.energy=250;e.data.keyframe_insert('energy',frame=20)
c=cam(*S['a'],S['l'],S['f']);c2=cam(*S['b'],S['l']);c.rotation_mode=c2.rotation_mode='QUATERNION';q=c2.location.copy(),c2.rotation_quaternion.copy();s.camera=c;fd=(V(S['b'][0])-V(S['b'][1])).length
for p in('location','rotation_quaternion'):c.keyframe_insert(p,frame=1)
c.data.dof.keyframe_insert('focus_distance',frame=1);c.location,c.rotation_quaternion=q;c.data.dof.focus_distance=fd
for p in('location','rotation_quaternion'):c.keyframe_insert(p,frame=n)
c.data.dof.keyframe_insert('focus_distance',frame=n)
s.render.image_settings.file_format='PNG';D=OUT+'mech/'+sh+'/';os.makedirs(D,exist_ok=True)
for f in test or range(1,n+1):
  p=D+('t' if test else '')+'%04d.png'%f
  if not test and os.path.exists(p):continue
  s.frame_set(f);s.render.filepath=p;bpy.ops.render.render(write_still=True)
