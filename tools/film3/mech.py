# A gépindítás közelképei valódi alkatrészmozgással: python3 mech.py <jelenet> [próbakocka …]; a kockák: out/mech/<jelenet>/
from lib import *
import json
from mathutils import Matrix as Mx
GY=float(os.environ.get('GY','-1.5'));GL=sys.argv[1].endswith('_g');sh=sys.argv[1].replace('_g','');test=[int(a) for a in sys.argv[2:]];J=json.load(open(OUT+'mech.json'))[sh]
s=init(w=960,h=408,spp=8,exp=.15);C=Mx.Rotation(math.pi/2,4,'X');Ci=C.inverted();n=round(J['d']*24)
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
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,13,7),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(60,16,1);o.data.materials.append(tex('fal.webp',(4,1),.8,.3,.07))
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.004,.006,.01,1)
A=lambda p,t,e,c,z:light('AREA',p,t,e,c,z)
cold=(.45,.65,1);warm=(1,.62,.3)
S=dict(
 joint=dict(a=((-2.9,-7.6,3.5),(.05,-1,3.85)),b=((-2.1,-7.2,3.6),(.1,-1,3.8)),l=58,f=1.8),
 gear=dict(a=((3.4,-5.4,3.4),(2.12,-1.6,3.75)),b=((3.0,-5.1,3.55),(2.12,-1.6,3.75)),l=62,f=1.6),
 legs=dict(a=((-9.2,-8.4,.65),(-2.6,-.8,1.9)),b=((-8.4,-8.0,.75),(-2.6,-.8,1.7)),l=36,f=2.8),
 roof=dict(a=((-10.6,-4.6,7.7),(-5.4,0,6.2)),b=((-10.2,-4.2,7.5),(-5.4,0,5.8)),l=42,f=2.4),
 head=dict(a=((11.5,-3.6,1.2),(3.8,0,3.0)),b=((8.9,-1.5,1.5),(3.8,0,3.1)),l=32,f=2.8))[sh]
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
if GL:# külön fényréteg: csak az izzás fénye (a vágásnál adódik a képhez, ezért ott hangolható)
  for o in bpy.data.objects:
    if o.type=='LIGHT':o.hide_render=True
  next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(0,0,0,1)
  B={m.name:next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) for m in bpy.data.materials if m.node_tree}
  for b in B.values():
    if b:
      for l in list(b.inputs['Emission Strength'].links)+list(b.inputs['Emission Color'].links):b.id_data.links.remove(l)
      b.inputs['Emission Strength'].default_value=0
  def em(n,c,e):b=B[n];b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
  fire=(1,.24,.03);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.35;s.frame_set(1);DR=bpy.data.objects['drill'].matrix_world.translation;print('DR',DR)
  if sh=='gear':
    light('POINT',(1.75,-1.62,3.2),None,75,fire,.1);light('POINT',(2.5,-1.62,3.2),None,75,fire,.1)
    m,b=mat('parazs',(0,0,0),1,0,fire,1);t=m.node_tree;L=t.links.new;N=t.nodes.new;g=N('ShaderNodeNewGeometry');n=N('ShaderNodeTexVoronoi');n.inputs['Scale'].default_value=9;L(g.outputs['Position'],n.inputs['Vector']);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(1,.36,.05,1);e[1].position=.75;e[1].color=(.03,.002,0,1);x=e.new(.38);x.color=(.5,.07,.005,1);L(n.outputs['Distance'],r.inputs[0]);L(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.3
    bpy.ops.mesh.primitive_plane_add(size=1,location=(2.12,GY,3.75),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(1.5,.95,1);o.data.materials.append(m)
  if sh=='joint':
    em('orb',(1,.2,.015),2.2);light('POINT',(0,-3.1,3.75),None,170,(1,.4,.1),.25)
  if sh=='roof':
    em('fire',fire,6);l=light('POINT',(0,0,0),None,420,fire,.16);ch=bpy.data.objects['chim.001'];l.parent=ch;l.location=ch.matrix_world.inverted()@V((-6.25,0,8.05));light('POINT',(-5.7,0,5.0),None,900,fire,.3)
  if sh=='legs':
    for x in(-5.6,-2.4,1.9):light('POINT',(x,0,1.75),None,2600,fire,.25)
  if sh=='head':
    for k in('blade','gullet','carbide','brass'):
      b=B[k];t=b.id_data;L=t.links.new;N=t.nodes.new;g=N('ShaderNodeNewGeometry');q=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],q.inputs[0]);z=N('ShaderNodeMath');z.operation='SUBTRACT';z.inputs[1].default_value=DR.z;L(q.outputs[2],z.inputs[0]);c=N('ShaderNodeCombineXYZ');L(q.outputs[1],c.inputs[1]);L(z.outputs[0],c.inputs[2]);v=N('ShaderNodeVectorMath');v.operation='LENGTH';L(c.outputs[0],v.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=6;tc=N('ShaderNodeTexCoord');L(tc.outputs['Object'],n.inputs['Vector']);a=N('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=1.1;L(n.outputs[0],a.inputs[0]);L(v.outputs['Value'],a.inputs[2])
      r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.22;e[0].color=(1,.42,.09,1);e[1].position=.88;e[1].color=(0,0,0,1);x=e.new(.42);x.color=(.75,.13,.012,1);x=e.new(.64);x.color=(.16,.014,.001,1);d=N('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=2.4;L(a.outputs[0],d.inputs[0]);L(d.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.45
    light('POINT',(6.6,0,DR.z),None,90,fire,.4)
s.frame_set(1);n=round(J['d']*24)
# a füst, gőz, szikra helye a képen (képpont/m-rel együtt), képkockánként
from bpy_extras.object_utils import world_to_camera_view as w2
if not test:
  DZ=bpy.data.objects['drill'].matrix_world.translation.z;ch=bpy.data.objects['chim.001'];cl=ch.matrix_world.inverted()@V((-6.25,0,7.8));PT=dict(gear=dict(a=(2.1,-1.5,3.0)),joint=dict(a=(-1.5,-1.9,3.75),b=(1.3,-1.9,3.75)),roof=dict(chim=None,a=(-6.6,-1.0,5.8),b=(-4.6,-1.0,5.8)),legs=dict(a=(-6.2,-1.4,1.9),b=(-1.2,-1.4,1.9),c=(-3.8,-1.4,.2)),head=dict(tip=(5.8,0,DZ),up=(5.8,0,DZ+2),rt=(4.4,2.0,DZ),lf=(4.4,-2.0,DZ)))[sh];R={k:[] for k in PT}
  for f in range(1,n+1):
    s.frame_set(f)
    for k,p in PT.items():
      p=ch.matrix_world@cl if p is None else V(p);a=w2(s,s.camera,p);b=w2(s,s.camera,p+V((0,0,.1)));R[k].append([round(a.x*1280,2),round((1-a.y)*544,2),round(abs(b.y-a.y)*5440,2)])
  json.dump(R,open(OUT+'pt_'+sh+'.json','w'))
s.render.image_settings.file_format='PNG';D=OUT+'mech/'+sys.argv[1]+'/';os.makedirs(D,exist_ok=True)
for f in test or range(1,n+1):
  p=D+('t' if test else '')+'%04d.png'%f
  if not test and os.path.exists(p):continue
  s.frame_set(f);s.render.filepath=p;bpy.ops.render.render(write_still=True)
