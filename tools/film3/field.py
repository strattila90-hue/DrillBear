# python3 field.py: az álló kép és a mélységkép; python3 field.py szel [t]: ugyanez a mező gyerekek nélkül, feltámadó szélben, kockánként (mech/field; RESZ=i/n)
from lib import *
SZ='szel' in sys.argv[1:]
import numpy as np
s=init(spp=36,exp=-.25);[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
W=s.world;W.use_nodes=True;t=W.node_tree;b=next(x for x in t.nodes if x.type=='BACKGROUND');N=t.nodes.new;L=t.links.new
g=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');r=N('ShaderNodeValToRGB');L(g.outputs['Generated'],sp.inputs[0]);L(sp.outputs[2],r.inputs[0]);R=r.color_ramp;R.elements[0].position=0;R.elements[0].color=(1,.45,.13,1);R.elements[1].position=.7;R.elements[1].color=(.03,.06,.12,1)
for p,c in((.07,(.95,.42,.17,1)),(.2,(.45,.27,.2,1)),(.4,(.12,.14,.19,1))):e=R.elements.new(p);e.color=c
# felhősávok
m=N('ShaderNodeMapping');m.inputs['Scale'].default_value=(1.2,1.2,9);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=9;L(g.outputs['Generated'],m.inputs[0]);L(m.outputs[0],n.inputs['Vector']);q=N('ShaderNodeMapRange');q.inputs[1].default_value=.48;q.inputs[2].default_value=.75;q.inputs[4].default_value=.75;L(n.outputs[0],q.inputs[0]);mx=N('ShaderNodeMixRGB');L(q.outputs[0],mx.inputs[0]);L(r.outputs[0],mx.inputs[1]);mx.inputs[2].default_value=(1,.5,.25,1);L(mx.outputs[0],b.inputs[0]);b.inputs[1].default_value=.8
H=lambda x,y:(.16 if SZ else .42)*math.exp(-((x-.1)**2+(y-.4)**2)/3)+.6*noise.noise(V((x*.05,y*.05,0)))+.004*max(0,y-10)+0
gr=rocky((.12,.075,.035),.5,.3);terrain(700,700,200,H,gr,(0,250,0))
wh=bpy.data.materials.new('wheat');wh.use_nodes=True;b=next(x for x in wh.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(.42,.25,.08,1);b.inputs['Roughness'].default_value=.6;b.inputs['Transmission Weight'].default_value=0
tn=wh.node_tree.nodes.new('ShaderNodeBsdfTranslucent');tn.inputs[0].default_value=(.75,.4,.1,1);mi=wh.node_tree.nodes.new('ShaderNodeMixShader');mi.inputs[0].default_value=.45;ou=next(x for x in wh.node_tree.nodes if x.type=='OUTPUT_MATERIAL');wh.node_tree.links.new(b.outputs[0],mi.inputs[1]);wh.node_tree.links.new(tn.outputs[0],mi.inputs[2]);wh.node_tree.links.new(mi.outputs[0],ou.inputs[0])
random.seed(3);C=[]
for c in range(8):
  vs=[];fs=[]
  for i in range(60):
    x,y=random.uniform(-.5,.5),random.uniform(-.5,.5);h=random.uniform(.62,.95);l=random.uniform(.05,.22);an=random.uniform(-.7,.7);dx,dy=math.cos(an)*l,math.sin(an)*l;w=.0035;ya=random.uniform(0,3);ux,uy=math.cos(ya),math.sin(ya)
    pr=None
    for k,(z,wd) in enumerate(((0,w),(.4,w),(.75,w),(.8,.011),(.92,.013),(1.05,.001))):
      px=x+dx*z*z;py=y+dy*z*z;a=len(vs);vs+= [(px-ux*wd,py-uy*wd,z*h),(px+ux*wd,py+uy*wd,z*h)]
      if pr is not None:fs.append((pr,pr+1,a+1,a))
      pr=a
    if i%2==0:
      a=len(vs);aa=random.uniform(0,6.3);vs+=[(x,y,.1),(x+.02,y,.1),(x+math.cos(aa)*.2,y+math.sin(aa)*.2,random.uniform(.35,.6))];fs.append((a,a+1,a+2))
  me=bpy.data.meshes.new('w');me.from_pydata(vs,[],fs);me.materials.append(wh);C.append(me)
KID=[(-.45,0),(.5,.15)]
d,_=mat('c1',(.1,.09,.07),.9);d2,_=mat('c2',(.16,.12,.1),.9)
def card(fn,x,y,h,flip=False):# a festett figura áttetsző lapon, ellenfényben
  im=bpy.data.images.load(OUT+fn);w=h*im.size[0]/im.size[1];z=H(x,y)-.03
  me=bpy.data.meshes.new(fn);me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[],[(0,1,2,3)]);uv=me.uv_layers.new();
  for q,c in enumerate(((0,0),(1,0),(1,1),(0,1))):uv.data[q].uv=((1-c[0]) if flip else c[0],c[1])
  o=bpy.data.objects.new(fn,me);bpy.context.collection.objects.link(o);o.location=(x,y,z);m=bpy.data.materials.new(fn);m.use_nodes=True;t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=1
  i=t.nodes.new('ShaderNodeTexImage');i.image=im;g=t.nodes.new('ShaderNodeMixRGB');g.blend_type='MULTIPLY';g.inputs[0].default_value=1;g.inputs[2].default_value=(.42,.34,.3,1);t.links.new(i.outputs[0],g.inputs[1]);t.links.new(g.outputs[0],b.inputs['Base Color']);t.links.new(i.outputs[1],b.inputs['Alpha']);me.materials.append(m)
if not SZ:card('po.png',-.05,.2,1.36);card('n1.png',.5,.35,1.24)
# bányatorony a láthatáron
mt,_=mat('tw',(.03,.028,.03),.9)
def bar(a,b,r=.35):
  a=V(a);b=V(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,location=(a+b)/2,vertices=8);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(mt)
T=V((40,190,0))
for sx in(-1,1):
  for sy in(-1,1):bar(T+V((5*sx,5*sy,0)),T+V((2*sx,2*sy,36)))
  bar(T+V((-2*sx*1,-2,36)),T+V((-22,-2,0)),.3)
for k in range(6):
  z=k*6;w=5-3*z/36;w2=5-3*(z+6)/36
  for a,b in(((-w,-w),(w2,-w2)),((w,-w),(-w2,-w2)),((-w,w),(w2,w2))):bar(T+V((*a,z)),T+V((*b,z+6)),.16)
bpy.ops.mesh.primitive_torus_add(major_radius=3,minor_radius=.28,location=T+V((0,0,38)),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(mt)
for a in range(6):bar(T+V((0,0,38)),T+V((3*math.cos(a*1.047),0,38+3*math.sin(a*1.047))),.1)
bpy.ops.mesh.primitive_cube_add(size=1,location=T+V((-24,0,4)));o=bpy.context.object;o.scale=(18,10,9);o.data.materials.append(mt)
su=light('SUN',(0,0,0),None,5,(1,.5,.2),.03);su.rotation_euler=V((.22,-1,-.085)).to_track_quat('-Z','Y').to_euler()
sm,_=mat('sun',(0,0,0),1,0,(1,.62,.3),30)
bpy.ops.mesh.primitive_uv_sphere_add(radius=26,location=(-60,1900,205));bpy.context.object.data.materials.append(sm);bpy.context.object.visible_diffuse=False;bpy.context.object.visible_volume_scatter=False
fog((500,320,30),(0,150,14),.0017,(1,.85,.7),.7)
for i in range(26000):
  y=-5+ (random.random()**1.9)*150;x=random.uniform(-1,1)*(5+(y+6)*.95)
  if not SZ and abs(x-.1-.05*y)<.55 and y<30 and random.random()<.93:continue
  o=bpy.data.objects.new('w',random.choice(C));bpy.context.collection.objects.link(o);o.location=(x,y,H(x,y));o.rotation_euler=(0,0,random.uniform(-.4,.4));o.scale=[random.uniform(.85,1.15)*(.5+.3*(1 if SZ else min(1,max(0,(math.hypot(x,y-.4)-.5)/5)))+(.0 if y>-2 else -.12))]*3
if SZ:# a szél: csend, majd egyre erősebb lökések hullámai futnak végig a búzán
  from mathutils import Matrix
  cam((.5,-5.6,1.18),(.75,3,1.46),32,4,6);Wo=[o for o in bpy.data.objects if o.name.startswith('w') and o.type=='MESH'];E=bpy.data.objects.new('E',None);bpy.context.collection.objects.link(E);Q=[]
  for o in Wo:
    p=o.location.copy();R_=Matrix.LocRotScale(None,o.rotation_euler,o.scale);o.parent=E;o.matrix_basis=Matrix.Identity(4);Q.append((o,p,R_,random.uniform(0,6.28),random.uniform(.8,1.25)))
  def wind(t,x,y):# a lökés ereje: haladó, foltos hullámfrontok (m/s-ban mért sebességgel, jobbra és kissé befelé)
    g=min(1,max(0,(t-1.2)/5.2));g=g*g*(3-2*g);v=6.5;u=(x*.92+y*.38);a=noise.noise(V(((u-v*t)*.105,y*.05-x*.03,t*.10)));b=noise.noise(V(((u-v*1.25*t)*.30,y*.16,3+t*.2)));return .05+.10*min(1,t)*(.5+b)+g*(.26+.62*max(-.25,a*1.5+.12)+.20*b)
  def frame(t):
    for o,p,R_,ph,k in Q:
      w=wind(t,p.x,p.y);f_=.035*(.3+w)*math.sin(t*(5.2+k)+ph)+.02*math.sin(t*11*k+ph*2);l=k*max(-.1,w)*.95+f_;c=.35*l*.4+.5*f_;M=Matrix.Identity(4);M[0][2]=l;M[1][2]=c;M[2][2]=1/math.sqrt(1+l*l*.75);M[0][3],M[1][3],M[2][3]=p.x,p.y,p.z;o.matrix_parent_inverse=M@R_
  s.render.use_persistent_data=True;s.cycles.samples=12;s.render.resolution_x,s.render.resolution_y=960,408;D=OUT+'mech/field/';os.makedirs(D,exist_ok=True);NF=9*24;s.render.image_settings.file_format='PNG'
  if 't' in sys.argv:
    import time
    for f_ in(1,100,103,215):frame((f_-1)/24);t0=time.time();s.render.filepath=OUT+'t_szel%d.png'%f_;bpy.ops.render.render(write_still=True);print('IDO',f_,round(time.time()-t0,1))
    sys.exit()
  i,n=map(int,os.environ.get('RESZ','0/1').split('/'))
  if i==0 and not os.path.exists(OUT+'z_field_szel.png'):frame(0)
  s.render.use_border=s.render.use_crop_to_border=True;s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=0,1,0,.60# az ég áll, csak a búza sávja számolódik
  for f_ in range(1,NF+1):
    if (f_-1)%n!=i or os.path.exists(D+'%04d.png'%f_):continue
    frame((f_-1)/24);s.render.filepath=D+'%04d.png'%f_;bpy.ops.render.render(write_still=True)
  sys.exit()
cam((.5,-5.6,1.12),(.75,3,1.42),32,4,6);go('field.png',4)
