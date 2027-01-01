# Gro'Mor ébredése: sötét, kihűlt kristályhegy, amely belülről kigyullad. python3 ebred.py t 40 190 214 | python3 ebred.py i n (n részből az i-edik)
import sys,math;A_=sys.argv[1:];sys.argv=sys.argv[:1]
from telepfilm import *
import telepfilm as F,numpy as np
te=A_[0]=='t';PK=240
bas(2,hv=(1,1),spp=12,exp=.0);s=bpy.context.scene;M0=F.M0;be={M0,*M0.children_recursive}
for o in list(bpy.data.objects):
  if o not in be:bpy.data.objects.remove(o)
M0.animation_data_clear();B0=V((-34,-6,-9));M0.location=B0;M0.rotation_mode='XYZ';M0.rotation_euler=(0,0,math.radians(38))
W_=s.world;W_.use_nodes=True;[W_.node_tree.links.remove(l) for l in list(W_.node_tree.links) if l.to_node.type=='BACKGROUND'];b=next(x for x in W_.node_tree.nodes if x.type=='BACKGROUND');b.inputs[0].default_value=(.0015,.0015,.0025,1);b.inputs[1].default_value=1
# --- anyag: hideg, fekete vaskristály; az ébredés frontja a test mentén (X) fut, a fény a lapok tövéből jön
DR=[]
def front(t):
  N=t.nodes.new;L=t.links.new;g=N('ShaderNodeNewGeometry');x=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],x.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.06;L(g.outputs['Position'],n.inputs['Vector'])
  def m(op,a,b,c=None):
    q=N('ShaderNodeMath');q.operation=op
    for i,v in enumerate((a,b,c)):
      if v is None:continue
      if hasattr(v,'links') or hasattr(v,'is_output'):L(v,q.inputs[i])
      else:q.inputs[i].default_value=v
    return q
  fr=N('ShaderNodeValue');lv=N('ShaderNodeValue');DR.append((fr,lv));d=m('SUBTRACT',fr.outputs[0],m('MULTIPLY_ADD',n.outputs[0],50.,x.outputs[0]).outputs[0]);k=m('MULTIPLY',d.outputs[0],1/34.);k.use_clamp=True
  w=m('SUBTRACT',d.outputs[0],12.);w=m('DIVIDE',w.outputs[0],16.);w=m('MULTIPLY',w.outputs[0],w.outputs[0]);w=m('MULTIPLY',w.outputs[0],-1.);w=m('EXPONENT',w.outputs[0],0.)# a front éle a legfényesebb
  return m('MULTIPLY',m('MULTIPLY_ADD',w.outputs[0],1.6,k.outputs[0]).outputs[0],lv.outputs[0]),m,N,L
m_,b=mat('kri',(.020,.017,.016),.30,.55);t=m_.node_tree;AM,ma,N,L=front(t)
c=N('ShaderNodeTexCoord');n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=10;mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(3.2,.5,1);L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs['Vector']);u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.5;u.inputs['Distance'].default_value=.25;L(n.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal'])
xy=N('ShaderNodeSeparateXYZ');L(c.outputs['Object'],xy.inputs[0]);ro=N('ShaderNodeMapRange');[setattr(ro.inputs[i],'default_value',v) for i,v in((1,1.5),(2,-.1),(3,0),(4,1))];L(xy.outputs[1],ro.inputs[0]);ro2=ma('POWER',ro.outputs[0],2.2);oi=N('ShaderNodeObjectInfo')
h=ma('MULTIPLY',ma('MULTIPLY',ma('MULTIPLY_ADD',n.outputs[0],1.1,-.15).outputs[0],ro2.outputs[0]).outputs[0],ma('MULTIPLY_ADD',oi.outputs['Random'],1.1,.35).outputs[0]);h=ma('MULTIPLY',h.outputs[0],AM.outputs[0])
cr=N('ShaderNodeValToRGB');E=cr.color_ramp.elements;E[0].color=(.75,.05,.004,1);E[1].position=.9;E[1].color=(1,.62,.24,1);q=E.new(.35);q.color=(1,.24,.03,1);L(h.outputs[0],cr.inputs[0]);L(cr.outputs[0],b.inputs['Emission Color']);L(ma('MULTIPLY',h.outputs[0],2.4).outputs[0],b.inputs['Emission Strength'])
gl,b2=mat('bel',(.01,.005,.003),.8);t=gl.node_tree;AM,ma,N,L=front(t);b2.inputs['Emission Color'].default_value=(1,.42,.09,1);L(ma('MULTIPLY',AM.outputs[0],9.).outputs[0],b2.inputs['Emission Strength'])
def lemez():# hosszú, hegyes, lapolt kristály: gerinccel
  P=[(-.62,-.6),(-.95,.25),(-.66,1.15),(0,2.45),(.66,1.15),(.95,.25),(.62,-.6)];R_=[(0,-.6,.34),(0,.35,.52),(0,1.25,.56)];vs=[(x,y,.10*y+.02) for x,y in P]+R_;i,j,k=7,8,9
  F_=[(0,i,1),(1,i,j),(1,j,2),(2,j,k),(2,k,3),(3,k,4),(4,k,j),(4,j,5),(5,j,i),(5,i,6)];F_=[f[::-1] for f in F_]
  me=bpy.data.meshes.new('l');me.from_pydata(vs,[],F_);me.materials.append(m_);return me
me=lemez();random.seed(2);R=46;S=5.4;col=s.collection
bpy.ops.mesh.primitive_cylinder_add(radius=R-.8,depth=420,vertices=160,rotation=(0,math.pi/2,0),location=(0,52,8));bpy.context.object.data.materials.append(gl);KR=[]
def emelk(f,x):# a lapok a fronttal együtt felállnak
  d=abs(x-18)*.35;a=ss(max(0,min(1,(f-150-d*.5)/36)));return a*(1+.5*math.exp(-((f-212-d*.25)/8)**2))
for k in range(int(math.pi*1.25*R/(S*.62))):
  an=math.pi*.95+k*(S*.62)/R-.6
  for i in range(-16,40):
    x=(i+(k%2)*.5)*S*1.03;rad=V((0,math.cos(an),math.sin(an)));tan=V((1,0,0));q=bpy.data.objects.new('kr',me);col.objects.link(q);z=rad;y=z.cross(tan);e=Mx((tan,y,z)).transposed().to_euler();j=.16+random.uniform(-.09,.09);k2=S*.60*random.uniform(.8,1.3);e.rotate_axis('Z',random.uniform(-.22,.22));q.rotation_euler=e;q.scale=(k2*random.uniform(.8,1.05),k2*random.uniform(.9,1.25),k2);KR.append((q,V((x,52,8))+rad*R,rad,e.copy(),j,x))
# a távolban a fej: csak a hátraívelő szarvak, kristálylapokból
HD=V((247,40,30))
sz=bpy.data.meshes.new('sz');sz.from_pydata([v.co for v in me.vertices],[],[tuple(p.vertices) for p in me.polygons]);m2=m_.copy();VN=[x for x in m2.node_tree.nodes if x.type=='VALUE'];V1=[x for x in m_.node_tree.nodes if x.type=='VALUE'];DR.append(tuple(next(y for y in VN if y.name==x.name) for x in DR[0]));[setattr(x.inputs[1],'default_value',7.) for x in m2.node_tree.nodes if x.type=='MATH' and abs(x.inputs[1].default_value-2.4)<1e-4];sz.materials.append(m2);KF=1.42
RX=V((.30,-.954,0));DP=V((.954,.30,0))# a kép síkja és mélysége a kamerából nézve: a fej oldalról látszik, jobbra néz
def cr_(P,t):# sima görbe a pontokon át
  n=len(P)-1;x=min(n-1e-6,max(0,t*n));i=int(x);u=x-i;g=lambda k:V(P[min(n,max(0,k))]);a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
def cso(P,ra,n_,lp_,sl,ho):# kristálylapokkal fedett test: P pontok (jobbra, föl, mélység), ra(t) sugár
  f=lambda t:(lambda q:HD+(RX*q.x+V((0,0,q.y))+DP*q.z)*KF)(cr_(P,t))
  for i in range(n_):
    t=i/(n_-1);c=f(t);X=(f(min(1,t+.02))-f(max(0,t-.02))).normalized();r=ra(t)*KF;n1=X.cross(DP).normalized();n2=X.cross(n1)
    for g in range(lp_):
      a=(g+.5*(i%2))*math.tau/lp_;z=n1*math.cos(a)+n2*math.sin(a);Y=(X*sl+z*.16).normalized();zz=(z-Y*z.dot(Y)).normalized();o=bpy.data.objects.new('kr',sz);col.objects.link(o);o.rotation_euler=Mx((Y.cross(zz),Y,zz)).transposed().to_euler();o.location=c+z*r*.9;w=r*math.tau/lp_*.62*random.uniform(.85,1.15);o.scale=(w,KF*ho*random.uniform(.8,1.2)*(ra(t)/ra(0))**.5,w*.6)
cso([(-8,-45,10),(-22,-8,4),(-20,26,0),(2,44,0),(24,42,0)],lambda t:13-4*t,34,11,-1,5.0)
cso([(14,43,0),(34,41,0),(58,34,0),(80,26,0)],lambda t:9.5*(1-t)**.6+.8,26,9,-1,4.2)
for dz,hh,bk in((-5,1,1),(5,.93,.90),(-7,.62,.72),(7,.56,.64)):cso([(26,48,dz),(20,48+26*hh,dz*1.6),(-8,48+50*hh,dz*2.2),(-48*bk,48+58*hh,dz*2.5),(-92*bk,48+52*hh,dz*2.6)],lambda t:4.2*(1-t)**.75+.45,58,5,1,3.0)
# --- fény
f_=V((math.cos(math.radians(38)),math.sin(math.radians(38)),0));p=B0+f_*6.9+V((0,0,3.4));SP=[]
def sik(u):return ss(max(0,min(1,u)))
for sg in(-1,1):l=light('SPOT',p+V((-f_.y,f_.x,0))*1.6*sg,(0,0,0),230000,(1,.84,.62),.12,27,.6);l.rotation_mode='QUATERNION';SP.append((sg,l))
HK=light('AREA',(60,-10,60),(20,20,10),7000,(.3,.45,.75),40)
for d in(-4,0,3):light('POINT',B0+f_*d+V((f_.y,-f_.x,0))*5+V((0,0,4.5)),None,260,(1,.55,.25),.3)
gm,_=mat('tal',(.03,.027,.025),.9);bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-9));bpy.context.object.data.materials.append(gm)
fog((560,160,170),(140,20,40),.0034,(1,.92,.84),.55)
cm=cam((-60,-48,-6.6),(-10,10,6),28)
c_=next(o for o in bpy.data.objects if o.type=='CAMERA')
LP=((1,-24,-3),(70,-2,3),(130,20,9),(264,22.3,10.1))
def all_(f):
  for (q,l0,rad,e,j,x) in KR:
    k=emelk(f,x);r=e.copy();r.rotate_axis('X',j+.24*k);q.rotation_euler=r;q.location=l0+rad*.9*k
  for sg,l in SP:
    for a,b in zip(LP,LP[1:]):
      if a[0]<=f<=b[0]:u=sik((f-a[0])/(b[0]-a[0]));x=a[1]+(b[1]-a[1])*u;z=a[2]+(b[2]-a[2])*u
    l.rotation_quaternion=(V((x+sg*6,8,z))-l.location).to_track_quat('-Z','Y')
  # első hívás: a tövekben felparázslik; második: a fény végigfut az egész hegyen, majd kihuny
  fr=np.interp(f,[1,150,176,196,202,214,224,264],[-90,-90,12,20,26,150,430,600]);lv=np.interp(f,[1,150,170,182,196,203,216,245,254,264],[0,0,.045,.075,.02,.5,1,1,.35,.08])
  for a,b in DR:a.outputs[0].default_value=float(fr);b.outputs[0].default_value=float(lv)
  HK.data.energy=7000*(1-.85*min(1,lv))
  u=(f-1)/(PK-1);P=V((-60,-48,-6.6)).lerp(V((-52,-41,-6.2)),u);r=sik((f-196)/36);T=V((-10,10,6)).lerp(V((12,2,13.5)),r);c_.location=P+V((nz(f,1,.3),nz(f,2,.3),nz(f,3,.3)))*.14*sik((f-198)/6);c_.rotation_mode='QUATERNION';c_.rotation_quaternion=(T-P).to_track_quat('-Z','Y');c_.data.lens=28-8*r
s.render.image_settings.file_format='PNG';s.cycles.max_bounces=3;s.render.use_persistent_data=True;s.render.use_motion_blur=False
if te:
  s.render.resolution_x=640;s.render.resolution_y=272;s.cycles.samples=8
  for f in map(int,A_[1:]):all_(f);s.render.filepath=OUT+'eb_%d.png'%f;bpy.ops.render.render(write_still=True)
else:
  import os;D=OUT+'mech/ebred/';os.makedirs(D,exist_ok=True);s.cycles.samples=10
  L_=sorted({*range(1,150,3),*range(150,196,2),*range(196,265)});p_=int(A_[0])# a kihagyottakat a film.py a szomszédokból pótolja
  for f in L_[p_::int(A_[1])]:
    if os.path.exists(D+'%04d.png'%f):continue
    all_(f);s.render.filepath=D+'%04d.tmp.png'%f;bpy.ops.render.render(write_still=True);os.replace(D+'%04d.tmp.png'%f,D+'%04d.png'%f);print('KOCKA',f,flush=True)
