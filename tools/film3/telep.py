# A gépindítás új jelenetei az ipari telephelyen (a tulajdonos leírása szerint): python3 telep.py <kép> … → out/tk_<kép>.png (kulcskép)
from lib import *
import json,lanc
from mathutils import Matrix as Mx
C4=Mx.Rotation(math.pi/2,4,'X');CI=C4.inverted();HX=25.0
def m4(e):return C4@Mx([[e[r+4*c] for c in range(4)] for r in range(4)])@CI
def base(x=0,pose='fut',fr=0,roll=0,tilt=0,sink=0,w=960,h=408,spp=20,exp=.1):
  global s,M0
  s=init(w=w,h=h,spp=spp,exp=exp);s.frame_start=s.frame_end=1;s.cycles.use_light_tree=True;s.cycles.max_bounces=5
  M0=root();J=json.load(open(OUT+'mech.json'))[pose]
  for k,e in J['first'].items():
    o=bpy.data.objects.get(k)
    if o:e=J['mv'][k][fr] if k in J['mv'] else e;o.rotation_mode='QUATERNION';o.matrix_basis=m4(e)
  for o in bpy.data.objects:
    if o.name.startswith('stand'):o.hide_render=True
  bpy.context.view_layer.update();lanc.rig(lambda f:roll)
  # helyzet: halad x m-t; a felállító bölcsőjében tilt szöggel orra billen, sink m-t ereszkedik
  P=V((3.7,0,3.75));T=Mx.Translation(V((x,0,0)))@Mx.Translation(P)@Mx.Rotation(tilt,4,'Y')@Mx.Translation(V((sink,0,0))-P);M0.matrix_world=T@M0.matrix_world
  with bpy.data.libraries.load(OUT+'telep.blend') as(a,b):b.objects=a.objects
  for o in b.objects:
    if o and o.type=='MESH':
      s.collection.objects.link(o)
      if o.name.startswith('daru'):o.location.y+=5.6
  return s
def sky(sx,sun_e=3.2,sz=5.5,amb=.9,col=(1,.6,.34),glow=(-.75,.62)):
  """hajnali ég: az izzó sáv iránya glow (x,y), felhőkkel; a nap sx fok felől, sz fok magasan"""
  W=s.world;W.use_nodes=True;t=W.node_tree;L=t.links.new;N=t.nodes.new;b=next(x for x in t.nodes if x.type=='BACKGROUND');g=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Generated'],sp.inputs[0])
  def ramp(i,*st):
    r=N('ShaderNodeValToRGB');L(i,r.inputs[0]);q=r.color_ramp;q.elements[0].position=st[0][0];q.elements[0].color=(*st[0][1],1);q.elements[1].position=st[-1][0];q.elements[1].color=(*st[-1][1],1)
    for p,c in st[1:-1]:q.elements.new(p).color=(*c,1)
    return r.outputs[0]
  def mix(a,b_,f=1,k='MIX'):
    x=N('ShaderNodeMix');x.data_type='RGBA';x.blend_type=k;L(a,x.inputs[6]);L(b_,x.inputs[7]);L(f,x.inputs[0]) if not isinstance(f,(int,float)) else setattr(x.inputs[0],'default_value',f);return x.outputs[2]
  hot=ramp(sp.outputs[2],(0,(1.0,.42,.13)),(.05,(.95,.46,.2)),(.14,(.5,.33,.28)),(.32,(.16,.2,.3)),(.8,(.05,.09,.18)));cold=ramp(sp.outputs[2],(0,(.34,.26,.25)),(.12,(.2,.21,.27)),(.35,(.09,.13,.22)),(.8,(.04,.07,.15)))
  d=N('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';d.inputs[1].default_value=tuple(V((*glow,0)).normalized());L(g.outputs['Generated'],d.inputs[0]);mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=-.1;mr.inputs[2].default_value=1;L(d.outputs['Value'],mr.inputs[0]);c=mix(cold,hot,mr.outputs[0])
  mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.6,1.6,9);L(g.outputs['Generated'],mp.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.7;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.6;L(mp.outputs[0],n.inputs['Vector'])
  cl=ramp(n.outputs[0],(.46,(0,0,0)),(.68,(1,1,1)));lit=ramp(sp.outputs[2],(0,(1.5,.62,.25)),(.16,(1.15,.5,.32)),(.4,(.32,.27,.33)));f=N('ShaderNodeMath');f.operation='MULTIPLY';f.inputs[1].default_value=.62;L(cl,f.inputs[0]);L(mix(c,lit,f.outputs[0]),b.inputs[0]);b.inputs[1].default_value=amb
  a=math.radians(sx);z=math.radians(sz);l=light('SUN',(0,0,0),None,sun_e,col,.012);l.rotation_euler=(-V((math.cos(a)*math.cos(z),math.sin(a)*math.cos(z),math.sin(z)))).to_track_quat('-Z','Y').to_euler();return l
def korong(az,el,r=11):# a felkelő nap korongja a gyársor mögött
  a=math.radians(az);z=math.radians(el);p=V((math.cos(a)*math.cos(z),math.sin(a)*math.cos(z),math.sin(z)))*420;bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p);o=bpy.context.object;m,_=mat('nap',(0,0,0),1,0,(1,.55,.2),9);o.data.materials.append(m);o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
def grass(x0,x1,y0,y1,n,h=(.25,.7),dry=.55,seed=1,den=.0):
  rg=random.Random(seed);A={0:([],[]),1:([],[]),2:([],[])}
  for i in range(n):
    x=rg.uniform(x0,x1);y=rg.uniform(y0,y1)
    if noise.noise(V((x*.5,y*.5,seed)))<den:continue
    for k in range(rg.randint(3,7)):
      q=0 if rg.random()>dry else rg.choice((1,2));v,f=A[q];H_=rg.uniform(*h);a=rg.uniform(0,math.tau);b=rg.uniform(.1,.55)*H_;w=.006+.006*rg.random();c=V((x+rg.uniform(-.05,.05),y+rg.uniform(-.05,.05),-.02));d=V((math.cos(a),math.sin(a),0));u=V((-d.y,d.x,0));m=len(v)
      for t in(0,.35,.7,1):p=c+d*b*t*t+V((0,0,H_*t*(1-.18*t)));r=w*(1-t*.93);v+=[tuple(p-u*r),tuple(p+u*r)]
      f+=[(m+2*j,m+2*j+1,m+2*j+3,m+2*j+2) for j in range(3)]
  for q,(col,) in enumerate((((.07,.12,.025),),((.32,.22,.08),),((.2,.19,.05),))):
    m,b=mat('fu%d'%q,col,.6);b.inputs['Subsurface Weight'].default_value=0;t=m.node_tree;tr=t.nodes.new('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=(*[min(1,c*2.2) for c in col],1);mx=t.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.4;o=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');t.links.new(b.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new('fu');me.from_pydata(A[q][0],[],A[q][1]);me.materials.append(m);ob=bpy.data.objects.new('fu',me);s.collection.objects.link(ob)
def tube(P,m,par=None):
  c=bpy.data.curves.new('cso','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=5;c.use_fill_caps=True;sp=c.splines.new('BEZIER');sp.bezier_points.add(len(P)-1)
  for q,p in zip(sp.bezier_points,P):q.co=p[:3];q.radius=p[3];q.handle_left_type=q.handle_right_type='AUTO'
  c.materials.append(m);o=bpy.data.objects.new('cso',c);s.collection.objects.link(o);o.parent=par;return o
def ell(p,r,m,par=None,rot=(0,0,0)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=p,segments=28,ring_count=16);o=bpy.context.object;o.scale=r;o.rotation_euler=rot;bpy.ops.object.shade_smooth();o.data.materials.append(m);o.parent=par;return o
def hopper(loc,yaw,k=1,jump=0,pitch=0,hue=0):
  """szöcske: k = nagyítás (1: 6 cm hosszú), jump 0 guggol … 1 kinyújtott ugróláb; előre +x"""
  e=bpy.data.objects.new('szocske',None);s.collection.objects.link(e);g,_=mat('szo',((.16,.27,.04),(.24,.25,.05))[hue],.38);d,_=mat('szod',(.05,.07,.02),.4);l,_=mat('szol',(.3,.34,.08),.45);ey,_=mat('szoe',(.02,.01,.008),.12)
  ell((0,0,0),(.017,.0058,.0062),g,e,(0,.08,0));ell((-.014,0,.0005),(.018,.0046,.005),l,e,(0,.12,0));ell((.0125,0,.0022),(.008,.0063,.0076),g,e);ell((.0205,0,.002),(.0055,.0052,.0074),g,e,(0,.25,0))
  for i in range(6):ell((-.004-i*.0042,0,-.001),(.0012,.0052-i*.0003,.0056-i*.0004),d,e)
  for q in(-1,1):
    ell((.0228,q*.0036,.0055),(.0021,.0016,.0026),ey,e);tube([(.024,q*.002,.0065,.0004),(.036,q*.008,.016,.0003),(.046,q*.014,.013,.00015)],d,e)
    ell((-.008,q*.0052,.0052),(.021,.0011,.0036),g,e,(0,.06,0))# szárnyfedő
    for x,fx in((.012,.02),(.004,-.001)):tube([(x,q*.004,-.003,.0011),(x+(fx-x)*.6,q*.013,.0015-.004*jump,.0009),(fx+.002,q*.016,-.0125,.0006),(fx+.006,q*.017,-.0135,.0005)],l,e)
    if jump<.5:kn=(-.021,q*.0095,.0155);ft=(-.010,q*.012,-.0135)
    else:kn=(-.018,q*.010,-.004);ft=(-.044,q*.012,-.017)
    hp=(-.001,q*.006,-.001);md=tuple(a*.62+b*.38 for a,b in zip(hp,kn));tube([(*hp,.0024),(*md,.0031),(*kn,.0011)],g,e);tube([(*kn,.0011),(*ft,.0007),(ft[0]-.006,ft[1],ft[2]-.0008,.0005)],l,e)
  e.location=loc;e.rotation_euler=(0,-pitch,yaw);e.scale=(k,)*3;return e
def bird(loc,yaw,flap,k=1):
  m,_=mat('madar',(.02,.018,.018),.8);e=bpy.data.objects.new('mad',None);s.collection.objects.link(e);ell((0,0,0),(.13,.045,.045),m,e);ell((.13,0,.02),(.04,.032,.032),m,e);vs=[(-.1,-.03,0),(-.1,.03,0),(-.26,.07,.0),(-.26,-.07,0)];fs=[(0,1,2,3)]
  for q in(-1,1):n=len(vs);vs+=[(.07,q*.03,.02),(-.07,q*.03,.02),(.09,q*.2,.02+.13*flap),(-.05,q*.21,.02+.12*flap),(-.02,q*.44,.02+.19*flap)];fs+=[(n,n+1,n+3,n+2),(n+2,n+3,n+4)]
  me=bpy.data.meshes.new('mad');me.from_pydata(vs,[],fs);me.materials.append(m);o=bpy.data.objects.new('mad',me);s.collection.objects.link(o);o.parent=e;e.location=loc;e.rotation_euler=(0,-.2,yaw);e.scale=(k,)*3
def haze(d=.006,h=16):fog((420,300,h),(0,70,h/2-.3),d,(1,.86,.72),.75)
def em(k,c,e):
  b=next(x for x in bpy.data.materials[k].node_tree.nodes if x.type=='BSDF_PRINCIPLED')
  for q in('Emission Strength','Emission Color'):
    for l in list(b.inputs[q].links):b.id_data.links.remove(l)
  b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
def lamps(x=0,on=1,e=5000):
  if not on:em('bulb',(1,.9,.7),0);em('lampoff',(1,.7,.4),0);return
  em('bulb',(1,.86,.62),30);em('lampoff',(1,.7,.4),6)
  for y in(-.35,.35):light('SPOT',(x+3.7,y,5.9),(x+30,y*3,1.5),e,(1,.85,.62),.08,40,.5)
def shoot(n):s.render.filepath=OUT+'tk_'+n+'.png';s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print('KESZ',n,flush=True)
# ---------- képek
def k1():# távoli oldalnézet, napkelte
  base(spp=28,exp=.45);sky(103,5,4.5,1.15,glow=(-.22,1));korong(101.5,6.4,9);lamps(0,0);haze(.0008);light('AREA',(-26,-40,16),(0,0,3),16000,(1,.66,.42),14);grass(-26,30,-37,-28,5200,(.3,.95),seed=2);cam((4,-66,4.0),(7,0,7.6),42)
def k2():# szöcskék a fűszálakon, mögöttük a gép
  base(spp=36,exp=.5);sky(-140,4.6,9,1.1);lamps(0,0);grass(-3,5,-15.6,-13.6,900,(.12,.42),.4,seed=4);grass(-14,14,-13.2,-9.5,2600,(.15,.5),seed=5)
  m,_=mat('szal',(.12,.17,.035),.5);tube([(.30,-15.9,0,.006),(.34,-15.95,.3,.005),(.50,-15.98,.52,.0035),(.74,-16,.60,.0012)],m);tube([(1.05,-15.7,0,.006),(.98,-15.72,.25,.005),(.84,-15.75,.40,.003),(.70,-15.76,.45,.001)],m)
  hopper((.52,-15.975,.549),.25,1.5,0,.5);hopper((.985,-15.85,.655),2.7,1.35,1,.55,1);cam((.72,-17.0,.62),(.74,-15.9,.60),40,3.2,1.05)
def k3():# a gép bemutatása: fej, elölről, alulról
  base(spp=28,exp=.3);sky(-55,4.6,11,.8);lamps(0,0);grass(5,16,-12,-6.4,1500,(.12,.4),seed=6);cam((14.6,-6.4,1.35),(1.5,.3,3.7),30)
def k4():# oldal, végigfutó napfény
  base(spp=28,exp=.35);sky(-150,5,7,.9);lamps(0,0);cam((-2.0,-9.4,3.2),(-1.3,0,3.95),30)
def k5():# hátulról, felülről
  base(spp=28,exp=.45);sky(-165,5,9,1.1,glow=(.3,1));lamps(0,0);haze(.0012);cam((-15.5,-9.5,8.2),(1,3.2,4.2),28)
def k10():# lánctalp megindul
  base(x=.9,roll=.9,spp=32,exp=.4);sky(-95,4.6,12,1.0);lamps(.9);cam((6.6,-4.6,.5),(-.6,-1.3,1.15),26,5.6,5)
def k11():# a hidraulikus kar felé
  base(x=8.5,roll=8.5,spp=28,exp=.4);sky(-155,4,9,1.3);lamps(8.5);haze(.001);grass(-6,36,-24,-17,3600,(.2,.7),seed=9);cam((15,-36,3.3),(15.5,0,5.4),36)
def arm(x,tilt=0):# bölcső és két munkahenger: a géppel együtt billen; a rajz a data/erect.js méreteivel
  y_,_=mat('bol',(.72,.38,.03),.42,.15);d_,_=mat('bold',(.06,.065,.075),.45,.7);c_,_=mat('kr',(.82,.86,.9),.12,1);P=V((HX,0,3.75));R=Mx.Translation(P)@Mx.Rotation(tilt,4,'Y')@Mx.Translation(-P)
  def cy(a,b,r,m):
    a,b=V(a),V(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,location=(a+b)/2,rotation=(b-a).to_track_quat('Z','Y').to_euler(),vertices=36);o=bpy.context.object;bpy.ops.object.shade_smooth_by_angle();o.data.materials.append(m)
  for dx,r,h,m in((0,2.42,.75,y_),(0,2.5,.18,d_)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.16,major_segments=72,location=(HX,0,3.75),rotation=(0,math.pi/2,0));o=bpy.context.object;o.scale=(1,1,h/.32);bpy.context.view_layer.update();o.matrix_world=R@o.matrix_world;o.data.materials.append(m)
  for q in(-1,1):
    cy((HX,q*2.45,3.75),(HX,q*3.3,3.75),.24,c_);pin=R@V((HX-3.4,q*2.75,3.25));foot=V((HX-7.0,q*3.05,.95));u=(pin-foot).normalized();cy(R@V((HX-3.4,q*2.1,3.25)),R@V((HX-3.4,q*3.0,3.25)),.2,d_);cy(foot,foot+u*3.0,.3,y_);cy(foot+u*2.9,foot+u*3.12,.35,d_);n=(pin-foot).length
    if n>3.2:cy(foot+u*3,foot+u*min(n,5.6),.22,c_);cy(foot+u*5.4,pin,.15,c_) if n>5.6 else None
    cy(foot-V((0,.35,0)),foot+V((0,.35,0)),.22,d_);cy(R@V((HX,q*2.55,3.75)),R@V((HX-3.4,q*2.6,3.4)),.16,y_)
def k12():# a kar szemszögéből
  base(x=18.2,roll=18.2,spp=28,exp=.1);sky(-150,4,9,.9);arm(0);lamps(13.6,1,2500);haze(.003);cam((HX+6.2,2.6,6.9),(HX-7,-.4,3.2),26)
def k13():# felállítva a daru alatt
  base(x=HX-3.7,pose='legs',fr=85,spp=28,exp=.4,tilt=math.radians(62));sky(-155,4,9,1.3);arm(0,math.radians(62));haze(.001);grass(-2,40,-22,-15,3200,(.2,.7),seed=9);cam((13,-29,2.6),(21.5,0,7.6),30)
def soil(n=900,seed=3):
  rg=random.Random(seed);m=bpy.data.materials['sand'];r,_=mat('rog',(.13,.08,.045),.95);vs=[];fs=[];N=140
  for i in range(N+1):# kitúrt földgyűrű
    for j in range(40):
      a=i/N*math.tau;q=j/39;R=.5+3.0*q;x=HX+math.cos(a)*R;y=math.sin(a)*R;z=-1.9*max(0,1-R/1.75)**.8+.75*math.exp(-((R-2.05)/.42)**2)*(1+.5*noise.noise(V((x*1.7,y*1.7,1))))+.1*noise.noise(V((x*6,y*6,2)))*(1-q);vs.append((x,y,z+.02))
  for i in range(N):
    for j in range(39):a=i*40+j;fs.append((a,a+1,a+41,a+40))
  me=bpy.data.meshes.new('rog');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(r);s.collection.objects.link(bpy.data.objects.new('rog',me))
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);b=bpy.context.object;b.data.materials.append(r)
  for v in b.data.vertices:v.co*=1+.35*noise.noise(v.co*1.6)
  for i in range(n):
    a=rg.uniform(0,math.tau);R=1.5+abs(rg.gauss(0,1.0));z=.55*math.exp(-((R-2.05)/.5)**2);fly=rg.random()<.45
    if fly:R=1.7+rg.random()**1.5*3.2;z=.3+rg.random()**1.4*3.2
    o=bpy.data.objects.new('r',b.data);k=rg.uniform(.02,.11)*(1 if not fly else .8);o.location=(HX+math.cos(a)*R,math.sin(a)*R,z);o.scale=(k,k*rg.uniform(.6,1),k*rg.uniform(.6,1));o.rotation_euler=(rg.random()*6,rg.random()*6,0);s.collection.objects.link(o)
  b.hide_render=True
def k14():# a fej és a talaj találkozása
  base(x=HX-3.7,pose='legs',fr=85,spp=36,exp=.15,tilt=math.radians(90),sink=2.35)
  for o in list(bpy.data.objects):
    if o.name.startswith('perem'):o.hide_render=True
  sky(-150,4.6,10,.8);arm(0,math.radians(90));soil();light('AREA',(HX+6,5,3),(HX,0,1),500,(1,.62,.35),2);cam((HX+8.6,2.0,.8),(HX+.2,.0,1.7),32,4,7)
# ---- ajtó és lépcső: a hátsó kocsi burkolatán a búvárajtó helye átlátszóvá válik, a leválasztott ajtólap elfordul
DX,DZ,DW,DH=-3.36,.41,.475,.70
def door(op):
  o=bpy.data.objects['rear.001'] if 'rear.001' in bpy.data.objects and bpy.data.objects['rear.001'].type=='MESH' else next(o for o in bpy.data.objects if o.type=='MESH' and o.data.name=='rear');h=bpy.data.objects.new('hz',None);s.collection.objects.link(h);bpy.context.view_layer.update();h.matrix_world=bpy.data.objects['hull'].matrix_world@Mx(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));bpy.context.view_layer.update()
  import bmesh
  co,P=lanc.split(o);T=h.matrix_world.inverted()@o.matrix_world;w=np_(T,co);D=[];inD=lambda x,z,g=0:math.hypot(x-DX,max(0,abs(z-DZ)-(DH+g-DW-g)))<DW+g
  for v,m in P:
    c=w[v];a,b=c.min(0),c.max(0)
    if b[1]<-1.5 and b[0]-a[0]<1.6 and b[2]-a[2]<1.6 and a[0]>DX-DW-.03 and b[0]<DX+DW+.03 and a[2]>DZ-DH-.03 and b[2]<DZ+DH+.03:D.append(v)
  print('ajto',len(D),sum(map(len,D)));return o,h,D
def np_(T,co):
  import numpy as np;A=np.array(T);return co@A[:3,:3].T+A[:3,3]
def bootman(m1,m2):
  # csak a lábak: az egyik már a küszöbön, a másik a hágcsón
  pass
def plume(P,r0,r1,den,col,seed=0,ns=1.6,power=1):# gomolygó füst vagy gőz: pontok mentén táguló, zajjal tépett térfogat
  a,b=V(P[0]),V(P[1]);L_=(b-a).length;bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;q=(b-a).to_track_quat('Z','Y').to_matrix().to_4x4();q.translation=a;o.matrix_world=q@Mx.Translation((0,0,L_/2))@Mx.Diagonal((r1*2.6,r1*2.6,L_,1))
  m=bpy.data.materials.new('fog_p');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
  def M(op,x,y=None,z=None):
    k=N('ShaderNodeMath');k.operation=op
    for j,v in enumerate((x,y,z)):
      if v is None:continue
      if isinstance(v,(int,float)):k.inputs[j].default_value=v
      else:L(v,k.inputs[j])
    return k.outputs[0]
  e=bpy.data.objects.new('pl',None);s.collection.objects.link(e);e.matrix_world=q;g=N('ShaderNodeTexCoord');g.object=e;sp=N('ShaderNodeSeparateXYZ')
  nz=N('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=ns*.6;nz.inputs['Detail'].default_value=1;ad=N('ShaderNodeVectorMath');ad.operation='ADD';ad.inputs[1].default_value=(seed*7.3,seed,0);L(g.outputs['Object'],ad.inputs[0]);L(ad.outputs[0],nz.inputs['Vector']);w=N('ShaderNodeVectorMath');w.operation='MULTIPLY_ADD';sb=N('ShaderNodeVectorMath');sb.operation='SUBTRACT';sb.inputs[1].default_value=(.5,.5,.5);L(nz.outputs[1],sb.inputs[0]);L(sb.outputs[0],w.inputs[0]);w.inputs[1].default_value=(r1*1.1,)*3;L(g.outputs['Object'],w.inputs[2]);L(w.outputs[0],sp.inputs[0])
  z=M('DIVIDE',sp.outputs[2],L_);z=M('MAXIMUM',z,0);R=M('ADD',r0,M('MULTIPLY',M('POWER',z,.75),r1-r0));d=M('DIVIDE',M('SQRT',M('ADD',M('MULTIPLY',sp.outputs[0],sp.outputs[0]),M('MULTIPLY',sp.outputs[1],sp.outputs[1]))),R)
  n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=ns;n2.inputs['Detail'].default_value=7;n2.inputs['Roughness'].default_value=.62;L(ad.outputs[0],n2.inputs['Vector']);f=M('SUBTRACT',M('ADD',1.0,M('MULTIPLY',M('SUBTRACT',n2.outputs[0],.5),3.4)),d);f=M('MINIMUM',M('MAXIMUM',M('MULTIPLY',f,2.4),0),1);f=M('MULTIPLY',f,M('POWER',M('MAXIMUM',M('SUBTRACT',1,z),0),power))
  v=N('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(*col,1);v.inputs['Anisotropy'].default_value=.35;L(M('MULTIPLY',f,den),v.inputs['Density']);a_=N('ShaderNodeOutputMaterial');L(v.outputs[0],a_.inputs['Volume']);o.data.materials.append(m);s.cycles.volume_step_rate=.6;return o
def k7():# lámpák felkapcsolva
  base(spp=36,exp=.6);sky(-35,2.0,5,.55,glow=(.2,1));lamps(0,1,3500);haze(.006,9);cam((11.5,-3.6,6.5),(3.2,.0,5.0),36,4,8.5)
def k8():# indul a motor: füst, gőz
  base(spp=48,exp=.35);s.cycles.volume_bounces=1;sky(-150,4.6,9,1.0);lamps(0,1,2500);grass(-13,13,-15,-10.5,2400,(.15,.5),seed=5);plume(((-6.25,0,7.8),(-10.5,.8,17)),.32,2.3,1.5,(.16,.14,.13),1,.75,.7)
  for i,(x,yy,zz) in enumerate(((-6.6,-1.9,3.0),(-1.0,-1.9,2.6))):plume(((x,yy,zz),(x-1.4,yy-3.4,zz-.7)),.1,.9,2.0,(.95,.95,.96),i+3,1.6,1.1)
  plume(((-5.7,-.3,7.2),(-6.6,-1.2,10.6)),.1,.75,1.8,(.95,.95,.96),6,1.7,1.1);cam((3,-19.5,1.9),(-1.6,0,5.3),27)
def k9():# a szöcskék szétugranak, madár száll fel
  base(spp=36,exp=.5);sky(-140,4.6,9,1.1);lamps(0,1,2500);grass(-3,5,-15.6,-13.6,900,(.12,.42),.4,seed=4);grass(-14,14,-13.2,-9.5,2600,(.15,.5),seed=5);m,_=mat('szal',(.12,.17,.035),.5);tube([(.30,-15.9,0,.006),(.33,-15.95,.3,.005),(.42,-15.98,.50,.0035),(.55,-16,.62,.0012)],m)
  for x,y,z,w,k,p,h_ in((.60,-15.95,.735,.35,1.6,.6,0),(1.02,-15.8,.63,.1,1.4,.45,1),(.30,-15.7,.70,2.6,1.4,.6,0),(.86,-15.3,.80,.5,1.3,.7,0)):hopper((x,y,z),w,k,1,p,h_)
  bird((1.25,-14.3,1.10),.5,1,.55);bird((1.75,-13.6,1.22),.25,-.6,.55);cam((.72,-17.0,.62),(.72,-15.9,.665),38,4.5,1.08)
def k6():
  base(spp=32,exp=.4);sky(-150,4.6,9,1.0);lamps(0,0);o,h,D=door(1);import bmesh,numpy as np;T=h.matrix_world.copy();me=o.data.copy();b=bmesh.new();b.from_mesh(me);b.verts.ensure_lookup_table();K=np.concatenate(D);S_=set(K.tolist());bmesh.ops.delete(b,geom=[v for v in b.verts if v.index not in S_],context='VERTS');b.to_mesh(me);b.free();q=bpy.data.objects.new('ajto',me);s.collection.objects.link(q)
  hx,hy=-3.97,-1.79;R=T@Mx.Translation((hx,hy,0))@Mx.Rotation(-1.95,4,'Z')@Mx.Translation((-hx,-hy,0))@T.inverted();q.matrix_world=R@o.matrix_world
  b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table();bmesh.ops.delete(b,geom=[b.verts[i] for i in S_],context='VERTS');b.to_mesh(o.data);b.free()
  # a burkolat az ajtó helyén átlátszó (a hajótest rendszerében mérve)
  for i,mt in enumerate(list(o.data.materials)):
    n=mt.copy();o.data.materials[i]=n;t=n.node_tree;L=t.links.new;N=t.nodes.new;out=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');src=out.inputs[0].links[0].from_socket;tc=N('ShaderNodeTexCoord');tc.object=h;sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],sp.inputs[0])
    def M(op,a,b_=None):
      k=N('ShaderNodeMath');k.operation=op
      for j,v in enumerate((a,b_)):
        if v is None:continue
        if isinstance(v,(int,float)):k.inputs[j].default_value=v
        else:L(v,k.inputs[j])
      return k.outputs[0]
    r=DW-.045;dz=M('MAXIMUM',M('SUBTRACT',M('ABSOLUTE',M('SUBTRACT',sp.outputs[2],DZ)),DH-DW),0);dx=M('SUBTRACT',sp.outputs[0],DX);d=M('SQRT',M('ADD',M('MULTIPLY',dx,dx),M('MULTIPLY',dz,dz)));a=M('MULTIPLY',M('LESS_THAN',d,r),M('LESS_THAN',sp.outputs[1],-1.2));tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');L(a,mx.inputs[0]);L(src,mx.inputs[1]);L(tr.outputs[0],mx.inputs[2]);L(mx.outputs[0],out.inputs[0])
  W=lambda x,y,z:T@V((x,y,z));wz=W(0,0,DZ-DH).z;print('kuszob',wz)
  st,_=mat('lep',(.10,.105,.11),.5,.7);wl,_=mat('bel',(.10,.075,.055),.6,.3);ye,_=mat('sarga',(.7,.4,.04),.5)
  def bx(p,d,m,r=(0,0,0)):bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=r);o_=bpy.context.object;o_.scale=d;o_.data.materials.append(m);return o_
  bx((DX,-1.1,wz-.0),(1.0,1.3,.05),st);bx((DX,-.3,wz+1),(1.8,.06,2.4),wl);[bx((DX+q*.8,-.95,wz+1),(.06,1.3,2.4),wl) for q in(-1,1)]
  for i in range(5):bx((DX-.6+i*.3,-.36,wz+.9),(.05,.06,2),st)
  light('AREA',(DX,-1.0,wz+1.9),(DX,-1.2,wz),60,(1,.6,.28),.5)
  # hágcsó: két szár, fokok
  for x in(-.36,.36):tube([(DX+x,-1.95,wz+.02,.03),(DX+x,-2.35,wz-.15,.03),(DX+x,-2.95,.0,.03)],ye)
  y=lambda z:-2.35-.6*(wz-.15-z)/(wz-.15);n=8
  for i in range(n):z=wz-.2-i*.31;z>.1 and bx((DX,y(z),z),(.72,.2,.035),st)
  # két láb: nadrág, magas szárú bakancs
  pn=rocky((.05,.055,.065),7,.12,.9);bo,bb=mat('bak',(.05,.028,.016),.42);so,_=mat('talp',(.012,.011,.01),.8);br,_=mat('fuzo',(.6,.36,.1),.35,.9)
  def leg(fx,fy,fz,kn,hip,pitch=0):
    e=bpy.data.objects.new('lab',None);s.collection.objects.link(e);e.location=(fx,fy,fz);A=(0,0,.115)
    # bakancs: orr +y felé (a gép felé)
    ell((0,.075,.055),(.052,.125,.05),bo,e);ell((0,-.045,.06),(.047,.065,.058),bo,e);ell((0,.15,.05),(.05,.055,.043),bo,e);q=bx((0,0,0),(.1,.31,.03),so);q.parent=e;q.location=(0,.05,.014);md=q.modifiers.new('b','BEVEL');md.width=.03;md.segments=4
    k=V(kn)-V((fx,fy,fz));tube([(0,-.035,.06,.05),(0,-.03,.15,.052),tuple(V((0,-.03,.15)).lerp(k,.38))+(.066,)],bo,e)
    for i in range(6):z=.10+i*.035;tube([(-.03,.035-i*.008,z,.004),(.03,.035-i*.008,z,.004)],br,e)
    a=V((0,-.03,.15)).lerp(k,.33);tube([(*a,.082),(*a.lerp(k,.35),.078),(*k,.088)],pn,e);tube([(*k,.088),(*(k.lerp(V(hip)-V((fx,fy,fz)),.5)),.105),(*(V(hip)-V((fx,fy,fz))),.13)],pn,e)
  zf=lambda i:wz-.2-i*.31+.018
  leg(DX+.10,y(zf(0))+.0,zf(0),(DX+.12,y(zf(0))-.02,zf(0)+.50),(DX+.05,-2.5,zf(0)+.98));leg(DX-.12,y(zf(2)),zf(2),(DX-.13,y(zf(2))-.03,zf(2)+.52),(DX-.05,-2.55,zf(0)+.96))
  light('AREA',(DX-2.5,-6.5,wz+.6),(DX,-2.2,wz-.4),160,(1,.7,.45),1);cam((DX+2.1,-5.2,wz-.75),(DX-.02,-2.2,wz-.42),40,5,3.6)
def k6body():# → ajtó, ajtóállás(0…1), lábak, küszöb, hágcsó
  o,h,D=door(1);import bmesh,numpy as np;T=h.matrix_world.copy();me=o.data.copy();b=bmesh.new();b.from_mesh(me);b.verts.ensure_lookup_table();A_=np_(h.matrix_world.inverted()@o.matrix_world,np.array([v.co for v in o.data.vertices]));D=[v for v in D if np.hypot(A_[v][:,0]-DX,np.maximum(0,abs(A_[v][:,2]-DZ)-(DH-DW))).max()<.5];K=np.concatenate(D);S_=set(K.tolist());bmesh.ops.delete(b,geom=[v for v in b.verts if v.index not in S_],context='VERTS');b.to_mesh(me);b.free();q=bpy.data.objects.new('ajto',me);s.collection.objects.link(q)
  hx,hy=-3.98,-1.94;OM=o.matrix_world.copy();Rr=lambda a:T@Mx.Translation((hx,hy,0))@Mx.Rotation(-1.85*a,4,'Z')@Mx.Translation((-hx,-hy,0))@T.inverted()@OM;q.matrix_world=Rr(1)
  b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table();bmesh.ops.delete(b,geom=[b.verts[i] for i in S_],context='VERTS');b.to_mesh(o.data);b.free()
  # a burkolat az ajtó helyén átlátszó (a hajótest rendszerében mérve)
  for i,mt in enumerate(list(o.data.materials)):
    n=mt.copy();o.data.materials[i]=n;t=n.node_tree;L=t.links.new;N=t.nodes.new;out=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');src=out.inputs[0].links[0].from_socket;tc=N('ShaderNodeTexCoord');tc.object=h;sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],sp.inputs[0])
    def M(op,a,b_=None):
      k=N('ShaderNodeMath');k.operation=op
      for j,v in enumerate((a,b_)):
        if v is None:continue
        if isinstance(v,(int,float)):k.inputs[j].default_value=v
        else:L(v,k.inputs[j])
      return k.outputs[0]
    r=DW-.045;dz=M('MAXIMUM',M('SUBTRACT',M('ABSOLUTE',M('SUBTRACT',sp.outputs[2],DZ)),DH-DW),0);dx=M('SUBTRACT',sp.outputs[0],DX);d=M('SQRT',M('ADD',M('MULTIPLY',dx,dx),M('MULTIPLY',dz,dz)));a=M('MULTIPLY',M('LESS_THAN',d,r),M('LESS_THAN',sp.outputs[1],-1.2));tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');L(a,mx.inputs[0]);L(src,mx.inputs[1]);L(tr.outputs[0],mx.inputs[2]);L(mx.outputs[0],out.inputs[0])
  W=lambda x,y,z:T@V((x,y,z));wz=W(0,0,DZ-DH).z;print('kuszob',wz)
  st,_=mat('lep',(.10,.105,.11),.5,.7);wl,_=mat('bel',(.10,.075,.055),.6,.3);ye,_=mat('sarga',(.7,.4,.04),.5)
  def bx(p,d,m,r=(0,0,0)):bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=r);o_=bpy.context.object;o_.scale=d;o_.data.materials.append(m);return o_
  bx((DX,-1.1,wz-.0),(1.0,1.3,.05),st);bx((DX,-.3,wz+1),(1.8,.06,2.4),wl);[bx((DX+q*.8,-.95,wz+1),(.06,1.3,2.4),wl) for q in(-1,1)]
  for i in range(5):bx((DX-.6+i*.3,-.36,wz+.9),(.05,.06,2),st)
  light('AREA',(DX,-1.0,wz+1.9),(DX,-1.2,wz),60,(1,.6,.28),.5)
  # lehajtható hágcsó (lepcso.py): két lapos szár, fokok, korlát; a láb a fokok előtt, szabadon mozog
  import lepcso as Lp
  def beam(p,q_,d,m):p,q_=V(p),V(q_);o_=bx((p+q_)/2,(d[0],d[1],(q_-p).length),m);o_.rotation_euler=(q_-p).to_track_quat('Z','Y').to_euler();return o_
  for x in(-Lp.RX,Lp.RX):
    beam((DX+x,Lp.ty(-.55),Lp.tz(-.55)-.03),(DX+x,Lp.ty(12),Lp.tz(12)-.03),(.03,.10),ye);w_=.055 if x>0 else -.055
    if x>0:tube([(DX+x+w_+.05,-1.97,wz+.62,.017),(DX+x+w_,Lp.ty(0)+.02,wz+.60,.017),(DX+x+w_,Lp.ty(1),Lp.tz(1)+.72,.017),(DX+x+w_,Lp.ty(11),Lp.tz(11)+.72,.017)],ye)
    else:tube([(DX+x+w_,Lp.ty(3.3),Lp.tz(3.3)-.02,.017),(DX+x+w_,Lp.ty(3.3),Lp.tz(3.3)+.60,.017),(DX+x+w_,Lp.ty(3.8),Lp.tz(3.8)+.72,.017),(DX+x+w_,Lp.ty(11),Lp.tz(11)+.72,.017)],ye)# a nyíló ajtó útja szabad
    for i in((1,4,7,10) if x>0 else(6,9)):tube([(DX+x+w_,Lp.ty(i),Lp.tz(i)-.02,.014),(DX+x+w_,Lp.ty(i),Lp.tz(i)+.35,.014),(DX+x+w_,Lp.ty(i),Lp.tz(i)+.72,.014)],ye)
  for i in range(Lp.N):o_=bx((DX,Lp.ty(i),Lp.tz(i)-Lp.TH/2),(Lp.RX*2-.03,Lp.TD,Lp.TH),st);md=o_.modifiers.new('b','BEVEL');md.width=.006
  # két láb: nadrág, magas szárú bakancs
  pn=rocky((.05,.055,.065),7,.12,.9);bo,bb=mat('bak',(.05,.028,.016),.42);so,_=mat('talp',(.012,.011,.01),.8);br,_=mat('fuzo',(.6,.36,.1),.35,.9)
  def leg():# csuklós láb: boka, térd, csípő; u(láb helye, csípő, emelés, rejtve)
    e=bpy.data.objects.new('lab',None);s.collection.objects.link(e);ell((0,.075,.055),(.052,.125,.05),bo,e);ell((0,-.045,.06),(.047,.065,.058),bo,e);ell((0,.15,.05),(.05,.055,.043),bo,e);q=bx((0,0,0),(.092,.285,.03),so);q.parent=e;q.location=(0,.053,.014);md=q.modifiers.new('b','BEVEL');md.width=.03;md.segments=4
    S1=tube([(0,0,k_*.1,r_) for k_,r_ in enumerate((.052,.054,.066,.080))],bo);S2=tube([(0,0,k_*.1,r_) for k_,r_ in enumerate((.076,.080,.092,.100,.115,.125))],pn);A=[S1,S2]+list(e.children)
    def st(c,P):
      for q_,p in zip(c.data.splines[0].bezier_points,P):q_.co=p;q_.handle_left_type=q_.handle_right_type='AUTO'
    def u(o_,hid):
      p,l,r,an,k_,h_=o_[:3]+tuple(V(x) for x in o_[3:6]);e.location=p;e.rotation_euler=(r,0,o_[6] if len(o_)>6 else 0);up=V(e.matrix_world.to_3x3()@V((0,0,1)));an0=an-(k_-an).normalized()*.05
      st(S1,[an0,an.lerp(k_,.08),an.lerp(k_,.3),an.lerp(k_,.5)]);st(S2,[an.lerp(k_,.42),an.lerp(k_,.62),an.lerp(k_,.88),k_.lerp(h_,.10),k_.lerp(h_,.5),h_])
      for o in A:o.hide_render=hid
    return u
  jk=rocky((.06,.036,.02),8,.12,.85);B_=[ell((0,0,.02),(.19,.14,.16),pn),tube([(0,-.01,-.10,.215),(0,0,.0,.21),(0,.0,.28,.178),(0,.03,.55,.21),(0,.05,.78,.15)],jk),tube([(-.23,.05,.72,.06),(-.29,-.03,.45,.052),(-.27,.10,.20,.043)],jk),tube([(.23,.05,.72,.06),(.29,-.03,.45,.052),(.27,.10,.20,.043)],jk),ell((-.265,.13,.15),(.04,.05,.055),bo),ell((.265,.13,.15),(.04,.05,.055),bo)];Y_=[V(o.location) for o in B_]
  def body(h_,hid,rot=None):# rot: a törzs fordulása és dőlése; ilyenkor a karokat külön rajzolja (ajto.py)
    for i_,(o,v) in enumerate(zip(B_,Y_)):
      o.hide_render=hid or(rot is not None and i_>1);o.location=(rot@v if rot is not None else v)+V(h_)+V((0,0,.10))
      if rot is not None:o.rotation_mode='QUATERNION';o.rotation_quaternion=rot.to_quaternion()
      else:o.rotation_mode='XYZ';o.rotation_euler=(0,0,0)
  light('AREA',(DX-2.5,-6.5,wz+.6),(DX,-2.2,wz-.4),160,(1,.7,.45),1);return q,Rr,(leg(),leg()),wz,body
if __name__=='__main__':
  for n in sys.argv[1:]:globals()[n]();shoot(n)
