# Az átvezetők kulcsképei a nyitófilm gépével: python3 atvez.py <2|4|7> [minta] → out/atvez/<n>.png; mozgó változat: python3 atvez.py <n> <minta> m [próbakocka …] → out/atvez/m<n>/. A gép a telepfilm.py-ból, zárt páncéllal; a barlang itt épül (m)
import sys,os,math;K=sys.argv[1];SP=int(sys.argv[2]) if len(sys.argv)>2 else 40;MZ=len(sys.argv)>3;PR=[int(q) for q in sys.argv[4:]];sys.argv=sys.argv[:1]
from telepfilm import *
import telepfilm as F,random,bmesh,numpy as np
from mathutils import noise
import atvmoz as Z;from scipy.interpolate import PchipInterpolator as PC_
UT=({'2':PC_([-20,1,60,135,400],[-6.5,-6.0,-3.2,0,0]),'4':lambda f:-3.0+5.6*(f-1)/199}.get(K) if MZ else None)# a gép útja (m)
bas(Z.N[K] if UT else 2,pos=(lambda f:(float(UT(f)),0,0)) if UT else None,roll=UT and True,shake=(lambda f:.006) if UT else None,hv=(1,1),spp=SP,exp=.0);s=bpy.context.scene;M=next(o for o in bpy.data.objects if o.name.startswith('root') or o==F.M0);be={M,*M.children_recursive}
for o in list(bpy.data.objects):
  if o not in be and o.type!='CAMERA':o.hide_render=True
s.world.use_nodes=True;nt=s.world.node_tree;b=next(x for x in nt.nodes if x.type=='BACKGROUND');[nt.links.remove(l) for i in b.inputs for l in list(i.links)];b.inputs[0].default_value=(.02,.025,.04,1);b.inputs[1].default_value=.25
fb=lambda x,y,o=0,k=1.:sum(noise.noise(V((x*k*2**i,y*k*2**i,o+i*7)))*.5**i for i in range(6))
def szikla(n,c0,c1,rough=.85,iz=None):# réteges, repedezett kőzet; iz: izzó repedések színe
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes.new;L=t.links.new;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=rough;g=N('ShaderNodeNewGeometry')
  z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=.35;z.inputs['Detail'].default_value=12;z.inputs['Roughness'].default_value=.66;L(g.outputs['Position'],z.inputs['Vector']);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.36;e[0].color=(*c0,1);e[1].position=.66;e[1].color=(*c1,1);L(z.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
  q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=2.2;q.inputs['Detail'].default_value=14;q.inputs['Roughness'].default_value=.72;L(g.outputs['Position'],q.inputs['Vector']);u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.9;u.inputs['Distance'].default_value=.22;L(q.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal'])
  if iz:# kihűlő kéregtáblák: nagy és apró repedések, helyenként szélesre nyílt, sárgán izzó láva
    def zj(sc,d=4):o=N('ShaderNodeTexNoise');o.inputs['Scale'].default_value=sc;o.inputs['Detail'].default_value=d;L(g.outputs['Position'],o.inputs['Vector']);return o
    def mt(op,a,b_):o=N('ShaderNodeMath');o.operation=op;[L(v,o.inputs[k]) if hasattr(v,'links') else setattr(o.inputs[k],'default_value',v) for k,v in((0,a),(1,b_))];return o.outputs[0]
    w1=zj(.10,6);w2=zj(.5,8);tg=zj(.045,3);out=None
    for sc,am,sz,er in((.085,9,.20,1),(.30,3.5,.07,.45)):
      mx=N('ShaderNodeVectorMath');mx.operation='MULTIPLY_ADD';L((w1 if sc<.2 else w2).outputs['Color'],mx.inputs[0]);mx.inputs[1].default_value=(am,am,am);L(g.outputs['Position'],mx.inputs[2]);w=N('ShaderNodeTexVoronoi');w.feature='DISTANCE_TO_EDGE';w.inputs['Scale'].default_value=sc;L(mx.outputs[0],w.inputs['Vector'])
      ny=mt('MULTIPLY',mt('POWER',tg.outputs[0],3.0),sz*6);e_=mt('POWER',mt('MAXIMUM',mt('SUBTRACT',1,mt('DIVIDE',w.outputs[0],mt('ADD',ny,.004))),0),1.6);e_=mt('MULTIPLY',e_,er);out=e_ if out is None else mt('MAXIMUM',out,e_)
    cr=N('ShaderNodeValToRGB');c=cr.color_ramp.elements;c[0].position=0;c[0].color=(.5,.012,.001,1);c[1].position=1;c[1].color=(1,.46,.10,1);k_=c.new(.45);k_.color=(1,.14,.012,1);L(out,cr.inputs[0]);L(cr.outputs[0],b.inputs['Emission Color']);me_=N('ShaderNodeMath');me_.operation='MULTIPLY';L(out,me_.inputs[0]);me_.inputs[1].default_value=iz[1];L(me_.outputs[0],b.inputs['Emission Strength']);UPS.append(lambda f:setattr(me_.inputs[1],'default_value',iz[1]*(1+.10*math.sin(f*.11)+.06*math.sin(f*.29+1))))
    for w_,v_ in((w1,.006),(w2,.016)):w_.noise_dimensions='4D';UPS.append(lambda f,w_=w_,v_=v_:setattr(w_.inputs['W'],'default_value',f*v_))# a kéregtáblák lassan vándorolnak
  return m
def lap(h,m,x0,x1,y0,y1,n=260):
  xs=np.linspace(x0,x1,n);ys=np.linspace(y0,y1,n);vs=[(x,y,h(x,y)) for y in ys for x in xs];me=bpy.data.meshes.new('t');me.from_pydata(vs,[],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new('t',me);s.collection.objects.link(o);return o
def kod(sz,hely,su,c=(1,1,1),an=.45):
  bpy.ops.mesh.primitive_cube_add(size=1,location=hely);o=bpy.context.object;o.scale=sz;m=bpy.data.materials.new('kod');m.use_nodes=True;t=m.node_tree;[t.nodes.remove(x) for x in t.nodes if x.type=='BSDF_PRINCIPLED'];v=t.nodes.new('ShaderNodeVolumePrincipled');v.inputs['Density'].default_value=su;v.inputs['Color'].default_value=(*c,1);v.inputs['Anisotropy'].default_value=an;t.links.new(v.outputs[0],next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL').inputs['Volume']);o.data.materials.append(m)
LS=[];UPS=[];IZ=[]
def lampa(e=1):# a gép két fényszórója
  for y in(-1.15,1.15):LS.append(light('SPOT',(7.6,y,2.0),(40,y*5,1.0),90000*e,(1,.84,.62),.1,34,.6))
def cseppko(m,N,ter,top,bot,seed=1):
  rg=random.Random(seed)
  for _ in range(N):
    x,y=ter(rg);le=rg.random()<.62;l=rg.uniform(1,6)*(rg.random()**1.2+.25);r=.10*l+.12;z=top(x,y) if le else bot(x,y);n=14;vs=[];H_=9
    for j in range(H_+1):
      u=j/H_;rr=r*(1-u)**.75*(1+.25*noise.noise(V((x*3,y*3,u*4))))+.015
      for i in range(n):a=i/n*math.tau;vs.append((x+rr*math.cos(a)*(1+.18*noise.noise(V((math.cos(a),math.sin(a),u*3+x)))),y+rr*math.sin(a),z+(.5 if le else -.3)+(-1 if le else 1)*u*l))
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(H_) for i in range(n)];me=bpy.data.meshes.new('c');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);s.collection.objects.link(bpy.data.objects.new('c',me))
if K=='2':# víz: cseppkőbarlang, fekete tó, a fényszórók sugara
  m=szikla('sz',(.075,.06,.045),(.26,.21,.16),.38);bot=lambda x,y:.9*fb(x,y,2,.05)*min(1,max(0,(abs(y)-3.2)/4))+max(0,abs(y)-9)*.45-min(1,max(0,(x-9.5)/5))*2.2-.04+max(0,x-46)*.5;top=lambda x,y:13.5-.016*(y*y)+3.4*fb(x,y,9,.055)-max(0,x-34)*.25
  lap(bot,m,-22,62,-34,34);lap(top,m,-22,62,-34,34);cseppko(m,120,lambda r:(r.uniform(9,54),r.choice((-1,1))*r.uniform(1,22)),top,bot,4)
  bpy.ops.mesh.primitive_plane_add(size=120,location=(40,0,-.62));w=bpy.data.materials.new('viz');w.use_nodes=True;wb=next(x for x in w.node_tree.nodes if x.type=='BSDF_PRINCIPLED');wb.inputs['Base Color'].default_value=(.004,.010,.012,1);wb.inputs['Roughness'].default_value=.03;q=w.node_tree.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=9;q.noise_dimensions='4D';UPS.append(lambda f,q=q:setattr(q.inputs['W'],'default_value',f*.022));u=w.node_tree.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.10;u.inputs['Distance'].default_value=.05;w.node_tree.links.new(q.outputs[0],u.inputs['Height']);w.node_tree.links.new(u.outputs[0],wb.inputs['Normal']);bpy.context.object.data.materials.append(w)
  lampa(1.5);light('AREA',(14,-15,10),(2,0,2),900,(.45,.62,1),6);light('AREA',(-12,-8,8),(0,0,3),420,(1,.66,.36),4);light('AREA',(38,8,8),(30,0,0),1500,(.35,.65,.9),8);kod((84,70,20),(20,0,7),.010,(.9,.95,1))
  light('AREA',(-3,-9,7.5),(1,0,3),900,(1,.70,.42),3);cam((-12.5,-11.8,4.6),(13.5,1.6,3.3),25)
if K=='4':# a kohó pereme: izzó tó, a gép ellenfényben
  m=szikla('sz',(.018,.013,.011),(.085,.055,.04),.8);iz=szikla('iz',(.05,.008,.002),(.20,.03,.006),.6,((1,.22,.03),8))
  bot=lambda x,y:(1.3*fb(x,y,2,.06)*min(1,max(0,(abs(y)-3.2)/4)) if y<6 else 0)+(-9*min(1,max(0,(y-6-1.6*fb(x,0,4,.12))/2.0)))+max(0,-y-10)*.25
  lap(bot,m,-46,46,-20,14,420);lap(lambda x,y:-4.6+.25*fb(x,y,5,.2),iz,-90,90,6,150,200);lap(lambda x,y:-6+52*max(0,min(1,(y-95)/40))**.6+9*fb(x,y,7,.03)+3*fb(x,y,8,.11),m,-110,110,90,150,300);lap(lambda x,y:30+7*fb(x,y,13,.03)-max(0,y-60)*.16,m,-110,110,-10,150,160)
  light('AREA',(0,26,-3.5),(0,0,4),30000,(1,.26,.05),40);light('AREA',(-14,-20,9),(0,0,2),650,(.40,.55,1),8);light('AREA',(0,75,0),(0,110,20),9000,(1,.20,.03),50);light('AREA',(-9,-13,10),(1,0,3),1100,(1,.62,.38),3);lampa(1.0);kod((180,150,44),(0,62,12),.0016,(1,.50,.30),.3)
  cam((-14,-21,5.6),(4.5,7,2.6),29)
if K=='7':# ajándék: a lehullott kristálylap a gép fényében, mögötte az elvonuló test
  m=szikla('sz',(.03,.022,.018),(.13,.09,.07),.7);bot=lambda x,y:.9*fb(x,y,2,.07)*min(1,max(0,(abs(y)-3.2)/3)+max(0,(x-12)/6))+max(0,-y-12)*.3
  lap(bot,m,-30,90,-30,60,420);T=open(os.path.dirname(os.path.abspath(__file__))+'/../gromor_lap.py').read();i=T.index('SV=[');j=T.index("E.rotation_euler=");T=T[i:j].replace("bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;","").replace("def mat(n):m=bpy.data.materials.new(n)","def mat_(n):m=bpy.data.materials.new(n)").replace("=mat('","=mat_('");g=dict(globals());exec(T,g);E_=g['E'];E_.scale=(1.25,)*3;E_.location=(16.5,-.6,3.1);E_.rotation_euler=(math.radians(68),math.radians(14),math.radians(-64))
  # a háttérben a lény oldala: egymást fedő, parázsló lapok
  P=[c.data for c in E_.children if c.name.startswith('d')];lm=szikla('lm',(.16,.05,.02),(.55,.22,.08),.25);rg=random.Random(5);TE=[];me=bpy.data.meshes.new('pk');me.from_pydata([(-1,0,0),(0,-.25,.35),(1,0,0),(.75,1.7,.25),(0,2.9,.0),(-.75,1.7,.25),(0,1.4,.55)],[],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)]);me.materials.append(lm)
  for k in range(-3,20):
    a=math.radians(-35+k*9);
    for i in range(44):
      x=-8+i*2.6+(k%2)*1.3;c=V((x,44-13*math.cos(a),7+13*math.sin(a)));o=bpy.data.objects.new('pk',me);s.collection.objects.link(o);o.location=c;n=V((0,-math.cos(a),math.sin(a)));t=V((-.85,-.5*math.sin(a),-.5*math.cos(a))).normalized();y=(t-n*t.dot(n)).normalized();o.rotation_euler=Mx((y.cross(n),y,n)).transposed().to_euler();o.rotation_euler.rotate_axis('X',rg.uniform(.10,.30));q=rg.uniform(1.25,1.6);o.scale=(q,q,q);TE.append((o,x,k,a))
  lampa(1.1);light('AREA',(30,30,1),(30,44,8),26000,(1,.40,.12),26);light('AREA',(-4,-14,9),(6,0,2),900,(.42,.58,1),5);light('POINT',(16.2,.6,1.6),None,260,(.15,1,.8),.4);light('AREA',(20,-7,7),(16,0,3),900,(1,.72,.45),2);kod((130,90,34),(28,14,12),.0065,(1,.85,.7),.5)
  cam((-3.6,-14.5,3.1),(13.5,3,4.0),29)
  if MZ:
    ZO=E_.location.z;RO=E_.rotation_euler.copy();HO=9.2;gp=next(l for l in s.objects if l.type=='LIGHT' and l.data.type=='POINT' and l.data.energy==260)
    def test_(f):# a test lélegzik és lassan elvonul; a végére elfogy mögüle a fény
      for o,x,k,a in TE:d=.055*f;b_=1+.022*math.sin(f*.045-x*.12);o.location=(x+d-5,44-13*b_*math.cos(a),7+13*b_*math.sin(a))
    def esik(f):# a kristálylap szabadon esik, a földet érve megbillen és megáll
      a,b_=Z.ESES;u=(f-a)/(b_-a);E_.hide_render=f<a;[setattr(c_,'hide_render',f<a) for c_ in E_.children_recursive]
      t=max(0,(f-b_)/24);E_.location.z=ZO+HO*(1-min(1,max(0,u))**2)+(.16*abs(math.sin(t*7.5))*math.exp(-t*4.2) if f>b_ else 0);e=(1-min(1,max(0,u)));E_.rotation_euler=(RO.x+e*.9+(.07*math.exp(-t*3)*math.sin(t*9) if f>b_ else 0),RO.y-e*.5,RO.z+e*.7);gp.data.energy=0 if f<a else 260*(.55+.45*min(1,max(0,(f-b_)/40)))*(1+.14*math.sin(f*.13));gp.location.z=E_.location.z-1.5
    nr=next(l for l in s.objects if l.type=='LIGHT' and l.data.type=='AREA' and l.data.energy==26000);UPS.append(lambda f:setattr(nr.data,'energy',26000*(1-.88*Z.sima((f-120)/95))))# a test fénye elhalkul, ahogy távolodik
    UPS+=[test_,esik]
for o in bpy.data.objects:# a díszletfény ne tükröződjön a vízben
  if o.type=='LIGHT' and o.data.type=='AREA' and K=='2':o.visible_glossy=False
if MZ:# kamera: egyetlen lassú, ugyanabba az irányba tartó mozdulat
  KU={'2':(((-15.6,-13.4,6.2),(9.5,1.0,3.0),25),((-12.3,-11.6,4.5),(14.5,1.8,3.4),25)),'4':(((-17.5,-20.5,7.4),(1.2,7,2.9),29),((-11.5,-20.5,4.9),(6.6,7,2.5),30)),'7':(((-4.9,-15.3,3.5),(12.4,3,4.6),28),((-2.2,-13.2,2.8),(14.3,2.4,3.7),30))}[K];c_=s.camera;c_.rotation_mode='QUATERNION';LO=[l.location.copy() for l in LS]
  def kam(f):
    u=Z.sima((f-1)/(Z.N[K]-1))*.55+.45*(f-1)/(Z.N[K]-1);p=V(KU[0][0]).lerp(V(KU[1][0]),u);t=V(KU[0][1]).lerp(V(KU[1][1]),u);p+=V((nz(f,11,.03),nz(f,12,.03),nz(f,13,.03)))*.03;t+=V((nz(f,14,.03),nz(f,15,.03),nz(f,16,.03)))*.05;c_.location=p;c_.rotation_quaternion=(t-p).to_track_quat('-Z','Y');c_.data.lens=KU[0][2]+(KU[1][2]-KU[0][2])*u
    for l,o in zip(LS,LO):l.location=o+V(((float(UT(f)) if UT else 0),0,0))
  UPS.append(kam);s.render.use_motion_blur=False;Z.futtat(bpy,K,UPS,OUT,PR);sys.exit()
os.makedirs(OUT+'atvez',exist_ok=True);s.render.use_motion_blur=False;s.frame_set(1);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.filepath=OUT+'atvez/'+K+'.png';bpy.ops.render.render(write_still=True)
