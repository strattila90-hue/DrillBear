# Látványterv: Gro'Mor tudományos alakja – a vas kristályaiból álló, izzó szalag a belső mag körül. python3 gromor_mag.py mag|fej [próba]
# Egység: a belső mag sugara = 1 (1220 km). Hossz 10 000 km = 8,2 egység, szélesség 400 km = 0,33.
from lib import *
import numpy as np
K=sys.argv[1];te='t' in sys.argv[2:];s=init(w=640 if te else 1280,h=272 if te else 544,spp=10 if te else 40);random.seed(3)
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.010,.0035,.0012,1)
def izzo(n,a,b,e0,e1,sc,met=.6,rep=.05,er=.45):# hősugárzó kristály: lapról lapra más, a repedésekben fényesebb
  m,p=mat(n,(.10,.05,.03),.34,met);t=m.node_tree;L=t.links.new;N=t.nodes.new;c=N('ShaderNodeTexCoord');v=N('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=sc;L(c.outputs['Object'],v.inputs['Vector']);r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.0;r.color_ramp.elements[0].color=(1,1,1,1);r.color_ramp.elements[1].position=rep;r.color_ramp.elements[1].color=(0,0,0,1);L(v.outputs[0],r.inputs[0])
  o=N('ShaderNodeObjectInfo');x=N('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc*.35;x.inputs['Detail'].default_value=6;L(c.outputs['Object'],x.inputs['Vector']);q=N('ShaderNodeMath');q.operation='MULTIPLY_ADD';L(o.outputs['Random'],q.inputs[0]);q.inputs[1].default_value=.55;L(x.outputs[0],q.inputs[2]);w=N('ShaderNodeMath');w.operation='MULTIPLY_ADD';L(r.outputs[0],w.inputs[0]);w.inputs[1].default_value=er;L(q.outputs[0],w.inputs[2])
  k=N('ShaderNodeValToRGB');E=k.color_ramp.elements;E[0].position=.35;E[0].color=(*a,1);E[1].position=1.25 if 0 else 1;E[1].color=(*b,1);L(w.outputs[0],k.inputs[0]);L(k.outputs[0],p.inputs['Emission Color']);g=N('ShaderNodeMapRange');g.inputs[1].default_value=.35;g.inputs[2].default_value=1.2;g.inputs[3].default_value=e0;g.inputs[4].default_value=e1;L(w.outputs[0],g.inputs[0]);L(g.outputs[0],p.inputs['Emission Strength']);u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.5;u.inputs['Distance'].default_value=.02;L(v.outputs[0],u.inputs['Height']);L(u.outputs[0],p.inputs['Normal']);return m
# a belső mag: óriás vaskristályok
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8 if not te else 7,radius=1);o=bpy.context.object
for v in o.data.vertices:
  q=v.co.normalized();d,c_=noise.voronoi(q*5.5);n_=(c_[0]-c_[1]).normalized();h=noise.hash if 0 else 0;v.co=q*(1+.035*math.sin(c_[0].x*17+c_[0].y*29+c_[0].z*41)+.05*(q-c_[0]/5.5).dot(V((math.sin(c_[0].x*31),math.sin(c_[0].y*37),math.sin(c_[0].z*43))))*3+.006*noise.fractal(q*14,1,2,5))
o.data.materials.append(izzo('mag',(.10,.008,.0006),(1,.22,.03),.02,.42,7,.75,.035,.30))
# a szalag középvonala: a mag körül, a két vége elcsúszva, lassú hullámban
LEN=8.2
def kp(u):a=-1.62+u*5.92;r=1.27+.05*math.sin(u*9)+.10*(u>.85)*((u-.85)/.15)**2;h=.34*math.sin(a+.6)+.10*math.sin(a*3.1)+.55*(u-.5)*.45;p=V((math.cos(a),math.sin(a),h)).normalized();return p*r
def ker(u):p=kp(u);T=(kp(u+.002)-kp(u-.002)).normalized();R=p.normalized();R=(R-T*R.dot(T)).normalized();return p,T,R,T.cross(R)
def lap(m,w=.5):# hosszú, hatszöges, középen vastagabb kristálylap (1 hosszú)
  P=[(-.5,0),(-.28,-w),(.22,-w*.92),(.5,0),(.22,w*.92),(-.28,w)];vs=[(x,y,0) for x,y in P]+[(-.2,0,.10),(.2,0,.09),(-.2,0,-.08),(.2,0,-.08)];F=[]
  for a,b in((6,7),(8,9)):q=[(0,1,a),(1,2,b,a),(2,3,b),(3,4,b),(4,5,a,b),(5,0,a)];F+=q if a==6 else [f[::-1] for f in q]
  me=bpy.data.meshes.new('lap');me.from_pydata(vs,[],F);me.materials.append(m);return me
M=[lap(izzo('sz%d'%i,a,b,e,f,3.2),.5) for i,(a,b,e,f) in enumerate((((.62,.075,.006),(1,.40,.085),.05,1.25),((1,.22,.03),(1,.66,.28),.20,2.6),((.30,.022,.002),(1,.24,.035),.02,.55)))]
def rak(me,p,x,z,l,w,t):# egy lap: x a hossza iránya, z a lapja
  y=z.cross(x).normalized();z=x.cross(y);o=bpy.data.objects.new('k',me);o.matrix_world=Mx4(x,y,z,p,l,w,t);bpy.context.collection.objects.link(o)
from mathutils import Matrix
def Mx4(x,y,z,p,l,w,t):return Matrix(((x.x*l,y.x*w,z.x*t,p.x),(x.y*l,y.y*w,z.y*t,p.y),(x.z*l,y.z*w,z.z*t,p.z),(0,0,0,1)))
NN=560;SO=11
for i in range(NN):
  u=i/NN;p,T,R,B=ker(u);W=.215*min(1,u/.30)**.7*(1 if u<.90 else 1-.35*((u-.90)/.10)**1.5);hul=.42*math.sin(u*34)+.25*math.sin(u*13+1);B2=(B*math.cos(hul)+R*math.sin(hul)).normalized();R2=T.cross(B2)*-1
  for j in range(SO):
    k=(j-(SO-1)/2)/((SO-1)/2)+random.uniform(-.06,.06);e=abs(k);q=p+B2*k*W+R2*(.030*(1-e*e)*(1+.5*random.random()))+R2*.016*math.sin(u*90+k*4)*e
    X=(T*-1+B2*k*.55+R2*(.16+.10*random.random())).normalized();l=(.095+.055*e)*random.uniform(.8,1.25)*min(1,.3+u/.25);rak(M[0 if e<.65 else 2] if e>.28 else M[1],q,X,(R2+B2*k*.5).normalized(),l,W*.30,.20*l)
# az eleje: a kristályok a mágneses erővonalak mentén nőnek előre, majd két ívben hátra – innen a „szarvak” a régi rajzokon
p,T,R,B=ker(.999)
for i in range(520):
  t=random.random()**.9;a=random.uniform(0,math.tau);r=.125*(1-t)**.62;q=p+T*(t*.46-.05)+(B*math.cos(a)*1.25+R*math.sin(a)*.62)*r;X=(T*1.1+(B*math.cos(a)+R*math.sin(a)*.6)*(.28-.15*t)).normalized();rak(M[1 if r<.045 else 0 if random.random()<.6 else 2],q,X,(B*math.cos(a)+R*math.sin(a)).normalized(),random.uniform(.11,.20)*(1-.5*t),.038,.016)
for sg in(-1,1):
  for rw,(hs,ou,bk,x0) in enumerate(((1,.17,1.25,.10),(.62,.25,.85,.02),(.34,.15,.55,.18))):
    n_=int(64*hs**.5)
    for i in range(n_):
      t=i/(n_-1);f=lambda t:p+T*(x0+.05*math.sin(t*3)-bk*t**1.6)+B*sg*(.045+ou*(1-(1-t)**2))+R*((.045+.62*hs*math.sin(t*1.75)**1.1*(.8 if rw else .72)) if rw<2 else (.02-.10*t));c=f(t);X=(f(t+.02)-c).normalized();w=(.060*(1-t)**.75*hs**.35+.003)
      for g in range(4):a=g*1.571+i*.35;n=(R*math.cos(a)+B*math.sin(a));n=(n-X*n.dot(X)).normalized();rak(M[1 if t<.25 and g<2 else 0 if t<.7 else 2],c+n*w*.26,(X+n*.16).normalized(),n,.10*(1-.55*t),w*.8,.018)
# a folyékony vas áramlatai: halvány, izzó szálak a mágneses tér mentén
fl,_=mat('aram',(0,0,0),1,0,(1,.20,.03),.22)
for i in range(34):
  a=random.uniform(0,math.tau);h=random.uniform(-1,1);r=random.uniform(1.06,2.6);c=bpy.data.curves.new('a','CURVE');c.dimensions='3D';c.bevel_depth=random.uniform(.0004,.0011);sp=c.splines.new('NURBS');n=14;sp.points.add(n-1);L_=random.uniform(.5,1.7)
  for k in range(n):q=a+k/n*L_;z=h*.9+.10*math.sin(q*2.3+i)+.05*noise.noise(V((q*3,h*4,i)));rr=r+.06*noise.noise(V((q*2,i,0)));v=V((math.cos(q)*math.sqrt(max(.05,1-z*z*.7)),math.sin(q)*math.sqrt(max(.05,1-z*z*.7)),z))*rr;sp.points[k].co=(*v,1)
  c.materials.append(fl);o=bpy.data.objects.new('a',c);bpy.context.collection.objects.link(o)
# a háttér: izzó, átlátszatlan vas, lassú örvényekben
bpy.ops.mesh.primitive_uv_sphere_add(radius=9,segments=64,ring_count=32);o=bpy.context.object;m,b=mat('hatter',(0,0,0),1);t=m.node_tree;L=t.links.new;N=t.nodes.new;c=N('ShaderNodeTexCoord');x=N('ShaderNodeTexNoise');x.inputs['Scale'].default_value=.28;x.inputs['Detail'].default_value=7;x.inputs['Distortion'].default_value=1.6;L(c.outputs['Object'],x.inputs['Vector']);k=N('ShaderNodeValToRGB');E=k.color_ramp.elements;E[0].position=.40;E[0].color=(.004,.0008,.0002,1);E[1].position=.80;E[1].color=(.16,.030,.004,1);L(x.outputs[0],k.inputs[0]);L(k.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1;o.data.materials.append(m)
p,T,R,B=ker(.999)
if K=='mag':cam((2.35,-4.95,2.1),(-.06,0,.02),41);
else:
  e=p+T*1.15+R*.50+B*1.35;g=p-T*.30+R*.10;c_=cam(e,g,37,4,(e-p-T*.1).length);z=(e-g).normalized();x=R.cross(z).normalized();y=z.cross(x);c_=next(o for o in bpy.data.objects if o.type=='CAMERA');c_.rotation_mode='QUATERNION';c_.rotation_quaternion=Matrix((x,y,z)).transposed().to_quaternion()# a mag felülete lent, a lény előre tart;light('AREA',e+R*1.2-B*1.6,p,9,(1,.55,.25),.8)
light('POINT',(0,0,0),None,1,(1,.4,.1),.3)
s.render.image_settings.file_format='PNG';s.render.filepath=OUT+'gm_%s.png'%K;s.cycles.max_bounces=3;bpy.ops.render.render(write_still=True)
# izzás: a fényes részek szétszórt fénye (PIL), enyhe szemcse
from PIL import Image,ImageFilter
a=Image.open(OUT+'gm_%s.png'%K).convert('RGB');x=np.asarray(a,np.float32)/255;h=Image.fromarray(np.uint8(np.clip((x-.45)/.55,0,1)*255));g=sum(np.asarray(h.filter(ImageFilter.GaussianBlur(a.width*r_)),np.float32)/255*w_ for r_,w_ in((.006,.30),(.02,.26),(.06,.22)));x=1-(1-x)*(1-np.clip(g*np.array((1,.72,.42)),0,1));x+=np.random.default_rng(1).normal(0,.012,x.shape[:2])[:,:,None];Image.fromarray(np.uint8(np.clip(x,0,1)*255)).save(OUT+'gm_%s.png'%K)
