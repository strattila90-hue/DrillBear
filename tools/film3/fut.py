# A gép kilövése: fénykapuk között száguldó gép; python3 fut.py <jelenet> [próbakocka …] → out/mech/<jelenet>/. A gép a helyi x irányba halad v m/s-mal, a kamera vagy vele megy (rel), vagy áll.
from lib import *
import json
from mathutils import Matrix as Mx
sh=sys.argv[1];test=[int(a) for a in sys.argv[2:]];J=json.load(open(OUT+'mech.json'))['fut']
# kocka, sebesség, a kamera útja a gép terében (ahonnan, ahová néz), látószög, blende, együtt megy-e, billenés, izzás
S=dict(
 szem=(30,0,((17,-3.4,1.0),(3,0,3)),((14.2,-2.6,1.15),(3,0,3.1)),42,2.8,1,(0,0),0),
 roham=(36,21,((37,-3.3,.75),(4,0,3.2)),((6.6,-3.3,.75),(3,-.4,3.2)),30,4,0,(0,.06),.7),
 oldal=(40,19,((7,-11.5,1.5),(1,0,3)),((-3,-9.6,1.1),(-1,0,3)),25,4,1,(-.05,.04),.6),
 talp=(28,19,((7.2,-3.3,.5),(-2,-1.2,1.5)),((5.2,-3.1,.42),(-2,-1.2,1.6)),20,4,1,(.12,.02),.5),
 far=(24,22,((-17,-4.4,1.6),(0,0,4)),((-13,-3,2.3),(0,0,4.2)),26,4,1,(.03,-.07),.6),
 spiral=(32,22,((13,1.4,3.2),(4,0,3.7)),((8.1,0,3.75),(4,0,3.75)),22,4,1,(-.1,.5),1),
 suhan=(14,30,((13,-5.2,1.1),(5,0,2.9)),((-3,-5.2,1.1),(-3,0,2.9)),20,5.6,0,(.05,.05),.8),
 suhan2=(12,30,((8,4.6,.7),(3,0,3.2)),((-5,4.6,.7),(-6,0,3)),18,5.6,0,(-.1,-.1),.8),
 vege=(24,30,((36,.5,3.0),(4,0,3.75)),((6.15,0,3.75),(3,0,3.75)),24,5.6,0,(0,.25),1))
n,v,A,B,lens,fst,rel,rl,hot=S[sh]
s=init(w=960,h=408,spp=10,exp=.25);C=Mx.Rotation(math.pi/2,4,'X');Ci=C.inverted();s.render.fps=24;s.frame_start=1;s.frame_end=n;s.render.use_persistent_data=True;s.render.use_motion_blur=True;s.render.motion_blur_shutter=.5
s.cycles.max_bounces=4;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.06;s.cycles.use_light_tree=True
m4=lambda e:C@Mx([[e[r+4*c] for c in range(4)] for r in range(4)])@Ci
# a végén gyorsul: a kamerának nekirohanó képeknél a megtett út a gép terében adott, ebből számol
u_=lambda f:(f-1)/(n-1);path=lambda f:v*(f-1)/24
rs=random.Random(len(sh)*5+1);jit=lambda f,k:noise.noise(V((f*.55,k*9.1,len(sh))))
r0=root();base=r0.location.copy()
for f in range(1,n+1):r0.location=base+V((path(f),0,(.05*jit(f,1) if v else 0)));r0.rotation_euler=(.012*jit(f,2)*bool(v),.010*jit(f,3)*bool(v),0);r0.keyframe_insert('location',frame=f);r0.keyframe_insert('rotation_euler',frame=f)
for k,e in J['first'].items():
  o=bpy.data.objects.get(k)
  if not o:continue
  o.rotation_mode='QUATERNION';o.matrix_basis=m4(e)
  if k in J['mv']:
    pq=None
    for i,e in enumerate(J['mv'][k][:n]):
      if sh=='szem':e=J['mv'][k][0]
      o.matrix_basis=m4(e);q=o.rotation_quaternion.copy()
      if pq and q.dot(pq)<0:q.negate();o.rotation_quaternion=q
      pq=q
      for p in('location','rotation_quaternion'):o.keyframe_insert(p,frame=i+1)
for o in bpy.data.objects:
  if o.name.startswith('stand'):o.hide_render=True
# pálya: nedves, sötét beton és fénykapuk
g=rocky((.05,.05,.055),.7,.25,.32);bpy.ops.mesh.primitive_plane_add(size=1,location=(20,0,-.01));o=bpy.context.object;o.scale=(260,90,1);bpy.ops.object.transform_apply(location=False);o.data.materials.append(g)
st,_=mat('kapu',(.03,.03,.035),.5,.8);wa,_=mat('fw',(0,0,0),1,0,(1,.5,.18),34);co,_=mat('fc',(0,0,0),1,0,(.4,.62,1),24);pt,_=mat('csik',(.55,.4,.12),.7)
def box(p,d,m):bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=d;o.data.materials.append(m);return o
if sh!='szem':
  for i in range(-4,11):
    x=i*9+3.5;W=wa if i%3 else co
    for sd in(-1,1):box((x,sd*7.4,5),(.5,.5,10),st);box((x-.28,sd*7.1,4.6),(.09,.09,7.6),W);box((x+4.5,sd*7.0,.25),(.12,.3,.12),wa)
    box((x,0,10),(.6,15.4,.6),st);box((x-.32,0,9.66),(.1,9,.1),W)
  for i in range(-10,36):box((i*3,-5.6,.0),(1.5,.16,.01),pt);box((i*3,5.6,.0),(1.5,.16,.01),pt)
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.0012,.002,.004,1)
def rig(o,p=None):# a géppel együtt mozgó lámpa
  q=o.location.copy()
  for f in(1,n):o.location=q+V((path(f),0,0));o.keyframe_insert('location',frame=f)
  for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
    for k in fc.keyframe_points:k.interpolation='LINEAR'
  return o
cold=(.42,.62,1);warm=(1,.58,.26)
if sh=='szem':light('AREA',(-1,9,8.5),(5,0,3.6),3600,cold,1.5);light('AREA',(0,-9,8),(5,0,3.6),1300,warm,1.2)
else:rig(light('AREA',(-9,9,8),(1,0,3),1500,cold,2.5));rig(light('AREA',(8,-10,7),(1,0,3),900,warm,2))
Bn={m.name:next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) for m in bpy.data.materials if m.node_tree}
def em(k,c,e,keys=None):
  b=Bn[k]
  for q in('Emission Strength','Emission Color'):
    for l in list(b.inputs[q].links):b.id_data.links.remove(l)
  b.inputs['Emission Color'].default_value=(*c,1);i=b.inputs['Emission Strength']
  for f,w in keys or((1,1),):i.default_value=e*w;keys and i.keyframe_insert('default_value',frame=f)
K=((1,0),(7,0),(8,1.5),(9,.2),(10,1),(30,1)) if sh=='szem' else None
em('bulb',(1,.86,.62),40,K);em('lampoff',(1,.7,.4),7,((1,0),(17,0),(18,1.5),(20,.8),(30,1)) if sh=='szem' else None);em('fire',(1,.24,.03),9);em('orb',(1,.2,.015),2)
z0=bpy.data.objects['pod.001']
for y in(-.35,.35):
  l=light('SPOT',(3.7,y,5.9),(30,y*3,2.0),9000,(1,.85,.62),.1,46,.5);rig(l)
  if K:
    for f,w in K:l.data.energy=9000*w;l.data.keyframe_insert('energy',frame=f)
fire=(1,.24,.03);bpy.context.view_layer.update();s.frame_set(1);DR=bpy.data.objects['drill'].matrix_world.translation.copy()
if hot:
  rig(light('POINT',(6.7,0,DR.z),None,160*hot,fire,.4));rig(light('POINT',(-5.7,0,6.9),None,300,fire,.3))
  for k in('blade','gullet','carbide','brass'):# a fej közepe izzik
    b=Bn[k];t=b.id_data;L=t.links.new;N=t.nodes.new;tc=N('ShaderNodeNewGeometry');q=N('ShaderNodeSeparateXYZ');L(tc.outputs['Position'],q.inputs[0]);z=N('ShaderNodeMath');z.operation='SUBTRACT';z.inputs[1].default_value=DR.z;L(q.outputs[2],z.inputs[0]);c=N('ShaderNodeCombineXYZ');L(q.outputs[1],c.inputs[1]);L(z.outputs[0],c.inputs[2]);w=N('ShaderNodeVectorMath');w.operation='LENGTH';L(c.outputs[0],w.inputs[0]);no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;ob=N('ShaderNodeTexCoord');L(ob.outputs['Object'],no.inputs['Vector']);a=N('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=1.0;L(no.outputs[0],a.inputs[0]);L(w.outputs['Value'],a.inputs[2])
    d=N('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=2.4;L(a.outputs[0],d.inputs[0]);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.22;e[0].color=(1,.5,.07,1);e[1].position=.8;e[1].color=(0,0,0,1);x=e.new(.4);x.color=(.8,.2,.008,1);x=e.new(.6);x.color=(.16,.022,.001,1);L(d.outputs[0],r.inputs[0])
    if k=='brass':
      for q_ in('Emission Strength','Emission Color'):
        for l in list(b.inputs[q_].links):t.links.remove(l)
    L(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.25*hot
c=cam((0,0,0),(1,0,0),lens,fst,8);c.rotation_mode='QUATERNION';pq=None
for f in range(1,n+1):
  u=u_(f);e=u if not rel else u*u*(3-2*u)*.5+u*.5;p=V(A[0]).lerp(V(B[0]),e);t_=V(A[1]).lerp(V(B[1]),e);amp=.0 if sh=='szem' else .05
  p=p+V((path(f),amp*jit(f,5),amp*jit(f,6)));t_=t_+V((path(f),amp*2*jit(f,7),amp*2*jit(f,8)))
  if not rel:p.x=A[0][0]+(B[0][0]+path(n)-A[0][0])*u# álló (vagy lassan úszó) kamera
  q=(t_-p).to_track_quat('-Z','Y');q=q@Mx.Rotation(rl[0]+(rl[1]-rl[0])*e,4,'Z').to_quaternion()
  if pq and q.dot(pq)<0:q.negate()
  pq=q;c.location=p;c.rotation_quaternion=q;c.data.dof.focus_distance=max(1.2,(t_-p).length-1.5)
  c.keyframe_insert('location',frame=f);c.keyframe_insert('rotation_quaternion',frame=f);c.data.dof.keyframe_insert('focus_distance',frame=f)
c.data.clip_start=.05
from bpy_extras.object_utils import world_to_camera_view as w2
if not test:# lámpák, fej, kémény, lánctalp helye a képen a fénycsóvához, füsthöz
  PT=dict(pod=(3.6,0,5.9),tl=(3.4,-1.1,1.5),tr=(3.4,1.1,1.5),tip=(5.8,0,DR.z),chim=(-6.25,0,8.0),trk=(-3.8,-1.4,.1));R={k:[] for k in PT}
  for f in range(1,n+1):
    s.frame_set(f)
    for k,p in PT.items():p=V(p)+V((path(f),0,0));a=w2(s,c,p);b=w2(s,c,p+V((0,0,.1)));R[k].append([round(a.x*1280,1),round((1-a.y)*544,1),round(abs(b.y-a.y)*5440,1),round(a.z,2)])
  json.dump(R,open(OUT+'pt_'+sh+'.json','w'))
s.render.image_settings.file_format='PNG';D=OUT+'mech/'+sh+'/';os.makedirs(D,exist_ok=True)
for f in test or range(1,n+1):
  p=(OUT+'tf_%s_%d.png'%(sh,f)) if test else D+'%04d.png'%f
  if not test and os.path.exists(p):continue
  s.frame_set(f);s.render.filepath=p;bpy.ops.render.render(write_still=True)
