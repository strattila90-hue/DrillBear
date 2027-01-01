# Darabos, göröngyös föld a fúrófej körül (m, mp): a felszín kérge táblákra törik és felbillen, a fej rögöket dob ki, azok leesnek, legurulnak és megállnak;
# a kúp oldala a laza föld természetes rézsűje (36 fok). Semmi nem a levegőből lesz: minden rög a fej mellől, a felszín alól indul.
import bpy,math,random,numpy as np
from mathutils import Vector as V,noise,Matrix as Mx
R0=1.78;REZ=math.tan(math.radians(36));LAZ=1.3# a furat sugara; rézsű; lazulási tényező
def zaj(x,y):# merev göröngyök: cellánként egyenlő magasság, éles peremmel (nem hullám)
  p=V((x,y,0));d,_=noise.voronoi(p*1.9);e,_=noise.voronoi(p*4.6+V((7,3,0)));g,_=noise.voronoi(p*10.5+V((1,9,0)))
  return .62*(.42-d[0])+.34*(.42-e[0])+.17*(.42-g[0])+.16*min(.5,d[1]-d[0])+.10*min(.5,e[1]-e[0])
def kup(Vf):# a fúrt térfogatból (m3) a földkúp magassága és külső lába: gyűrű alakú halom, belül meredekebb
  h=0.
  for _ in range(40):
    w=h/REZ+h/1.6;v=math.pi*h*w*(R0+.25+h/1.6+.5*w*.6);h+=(Vf*LAZ-v)*.05/(1+h*6)
    h=max(0,h)
  return h
def anyag(n,c0,c1,sc=5):
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes.new;L=t.links.new;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.96;b.inputs['Specular IOR Level'].default_value=.12
  g=N('ShaderNodeTexCoord');z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=sc;z.inputs['Detail'].default_value=10;z.inputs['Roughness'].default_value=.68;L(g.outputs['Object'],z.inputs['Vector']);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.34;e[0].color=(*c0,1);e[1].position=.68;e[1].color=(*c1,1);L(z.outputs[0],r.inputs[0]);oi=N('ShaderNodeObjectInfo');hs=N('ShaderNodeHueSaturation');mr=N('ShaderNodeMapRange');mr.inputs[3].default_value=.62;mr.inputs[4].default_value=1.35;L(oi.outputs['Random'],mr.inputs[0]);L(mr.outputs[0],hs.inputs['Value']);L(r.outputs[0],hs.inputs['Color']);L(hs.outputs[0],b.inputs['Base Color'])
  f=N('ShaderNodeTexNoise');f.inputs['Scale'].default_value=sc*7;f.inputs['Detail'].default_value=8;L(g.outputs['Object'],f.inputs['Vector']);u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.9;u.inputs['Distance'].default_value=.03;L(f.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);return m
def rogalak(rg,m,k):# szögletes rög: véletlen pontok burka, finom töredezettséggel
  import bmesh
  b=bmesh.new()
  for _ in range(rg.randint(13,20)):
    v=V((rg.gauss(0,1),rg.gauss(0,1),rg.gauss(0,1))).normalized()*rg.uniform(.72,1.05);b.verts.new((v.x*rg.uniform(.9,1.15),v.y,v.z*.8))
  bmesh.ops.convex_hull(b,input=b.verts);bmesh.ops.delete(b,geom=[v for v in b.verts if not v.link_faces],context='VERTS');bmesh.ops.triangulate(b,faces=b.faces);bmesh.ops.subdivide_edges(b,edges=b.edges,cuts=3,use_grid_fill=True)
  for v in b.verts:v.co*=1+.16*noise.noise(v.co*2.6+V((k*9,0,0)))+.09*noise.noise(v.co*6.5+V((0,k*9,0)))
  me=bpy.data.meshes.new('rogk%d'%k);b.to_mesh(me);b.free();me.materials.append(m);return me
def epit(s,HX,C,N,mely,seed=7,tabla=None):
  """C: a talajfogás kockája; mely(f): a fej benyomulása (m); → u(f) frissítő"""
  rg=random.Random(seed);rn=np.random.default_rng(seed);so=anyag('foldb',(.055,.032,.018),(.17,.105,.06),4);sz=anyag('foldsz',(.085,.056,.036),(.23,.165,.108),5)
  def vol(f):# a kúpos fej kifúrt térfogata
    d=max(0,mely(f));k=1.9;return math.pi*R0*R0*(d**3/(3*k*k) if d<k else k/3+d-k)
  HT=np.array([kup(vol(f)) for f in range(0,N+2)])
  # a kúp hálója: sugár × szög; a göröngyök kifelé vándorolnak, ahogy a halom terjed
  NA,NR=300,76;an=np.arange(NA)/NA*math.tau;Q=np.linspace(0,1,NR);gx=np.linspace(0,9,230);ga=np.arange(NA);PX=np.array([[zaj(math.cos(a)*(r+1.2)+3,math.sin(a)*(r+1.2)) for r in gx] for a in an]);AN=np.array([.5*noise.noise(V((math.cos(a)*1.3,math.sin(a)*1.3,4)))+.3*noise.noise(V((math.cos(a)*3.1,math.sin(a)*3.1,8))) for a in an])
  fs=[(i*NR+j,((i+1)%NA)*NR+j,((i+1)%NA)*NR+j+1,i*NR+j+1) for i in range(NA) for j in range(NR-1)];me=bpy.data.meshes.new('foldkup');me.from_pydata([(0,0,0)]*(NA*NR),[],fs);me.materials.append(so);K=bpy.data.objects.new('foldkup',me);s.collection.objects.link(K);K.location=(HX,0,0)
  def felszin(r,ia,h):# magasság a fej tengelyétől r-re az ia. irányban
    hh=h*(1+.55*AN[ia]);rb=R0+.10;rc=rb+hh/1.7;z=np.where(r<rc,hh-(rc-r)*1.7,hh-(r-rc)*REZ);el=.55*h
    d=np.array([np.interp(x-el-R0+.6,gx,PX[i]) for x,i in zip(np.ravel(r),np.ravel(ia))]).reshape(np.shape(r));am=np.clip(z+.10,0,1.1)**.75*.44;return z+d*am,hh
  IA=np.repeat(np.arange(NA),NR).reshape(NA,NR)
  # a kéreg táblái: a talaj felső 14 cm-e szabálytalan lapokra törik
  from scipy.spatial import Voronoi
  P=[]
  for _ in range(4000):
    a=rn.uniform(0,math.tau);r=rn.uniform(.9,4.9);p=np.array((r*math.cos(a),r*math.sin(a)))
    if all(np.hypot(*(p-q))>(.30+.10*r*rn.uniform(.5,1.2)) for q in P):P.append(p)
  vo=Voronoi(np.array(P));TA=[];tm=tabla or sz
  for i,p in enumerate(P):
    g=vo.regions[vo.point_region[i]];r=np.hypot(*p)
    if -1 in g or not g or r<1.0 or r>3.9:continue
    q=vo.vertices[g]
    if np.hypot(*(q-p).T).max()>1.3:continue
    a=np.arctan2(*(q-p).T[::-1]);q=q[np.argsort(a)];pts=[]
    for u,w in zip(q,np.roll(q,-1,0)):
      for t in np.linspace(0,1,7)[:-1]:e=u+(w-u)*t;n_=np.array((-(w-u)[1],(w-u)[0]));n_/=np.hypot(*n_)+1e-6;pts.append(e+n_*.035*noise.noise(V((e[0]*6,e[1]*6,2)))-(e-p)*.012)
    th=rg.uniform(.09,.17);m_=len(pts);vs=[(x-p[0],y-p[1],0) for x,y in pts]+[((x-p[0])*.9+.03*noise.noise(V((x*9,y*9,5))),(y-p[1])*.9,-th*(1+.5*noise.noise(V((x*5,y*5,1))))) for x,y in pts];fc=[tuple(range(m_)),tuple(range(2*m_-1,m_-1,-1))]+[(k,k+m_,(k+1)%m_+m_,(k+1)%m_) for k in range(m_)]
    mb=bpy.data.meshes.new('kereg');mb.from_pydata(vs,[],fc);mb.materials.append(tm);mb.materials.append(sz)
    for j,f_ in enumerate(mb.polygons):f_.material_index=0 if j==0 else 1
    o=bpy.data.objects.new('kereg',mb);s.collection.objects.link(o);o.rotation_mode='QUATERNION';t0=C+max(0,(r-1.5))*26+rg.uniform(0,16);TA.append((o,p,r,t0,rg.uniform(.35,.95)*(1.25-.18*r),rg.uniform(-.25,.25),rg.uniform(.10,.34)))
  # rögök: a fej palástja mellől, a felszín alól röppennek ki; leesnek a rézsűre, gurulnak, megállnak és a halommal együtt emelkednek
  AL=[rogalak(rg,(so,so,sz)[k%3],k) for k in range(12)];RO=[];M=3000
  for i in range(M):
    t0=C+2+(N-C)*rg.random()**.92;k=min(.30,.060*math.exp(rg.gauss(0,.68))+.014);a=rg.uniform(0,math.tau);vz=rg.uniform(1.1,3.6)*(1-.9*min(.6,k));vr=rg.uniform(.35,1.7)*(1-.8*min(.6,k))
    o=bpy.data.objects.new('rog',AL[i%12]);s.collection.objects.link(o);o.scale=(k*rg.uniform(.8,1.2),k*rg.uniform(.7,1.1),k*rg.uniform(.6,1));o.rotation_mode='XYZ';da=rg.uniform(-.25,.25);RO.append((o,t0,k,a,round((a+da)/math.tau*NA)%NA,vz,vr,rg.uniform(.15,1.0),rg.uniform(-8,8),da))# a sor a megérkezés szögéhez tartozik
  ST={}
  def palya(i,f):# → r, z, forgás; zárt alak, ezért kockánként független
    o,t0,k,a,ia,vz,vr,gur,w,_=RO[i];t=(f-t0)/24
    if t<0:return None
    if i not in ST:# a becsapódás helye: a rög íve és a rézsű metszése a földet érés pillanatának halmával
      q=0;r=R0+.05;z=-.25
      for n_ in range(1,90):
        q=n_/48;r=R0+.05+vr*q;z=-.25+vz*q-4.905*q*q;ff=min(N+1,int(t0+q*24));zs,_h=felszin(np.array([r]),np.array([ia]),HT[ff])
        if vz-9.81*q<0 and z<=max(zs[0],0)+k*.35:break
      ST[i]=(q,r)
    q,r1=ST[i]
    if t<q:return R0+.05+vr*t,-.25+vz*t-4.905*t*t,w*t,False
    g=(t-q);hh=HT[min(N+1,int(f))]*(1+.55*AN[ia]);rc=R0+.1+hh/1.7;lab=rc+hh/REZ;gu=gur*min(1,hh/.5)*(1-math.exp(-g*2.2)) if r1>rc-.2 else 0# lejtőn gurul, a lábánál megáll
    return min(max(r1+gu,min(r1,lab)),lab+.5+.35*gur),None,w*q+gu/max(.05,k)*.8,True
  def u(f):
    h=float(np.interp(f,np.arange(N+2),HT));K.hide_render=h<.01
    if h>=.01:
      hh=h*(1+.55*AN);lab=R0+.1+hh/1.7+hh/REZ+.35;r=1.15+(lab[:,None]-1.15)*Q[None,:];z,_=felszin(r,IA,h);z=np.maximum(z,-.06);co=np.stack([r*np.cos(an)[:,None],r*np.sin(an)[:,None],z],-1).astype(np.float32);me.vertices.foreach_set('co',co.ravel());me.update()
    for o,p,r,t0,ti,tw,up in TA:
      e=(f-t0)/24
      if e<=0:o.location=(HX+p[0],p[1],.004);o.rotation_quaternion=(1,0,0,0);o.hide_render=True;continue# amíg nem mozdul, a talaj része
      e=(1-math.exp(-e*1.1))*(1+.06*math.sin(e*17)*math.exp(-e*2));d=V((p[0]/r,p[1]/r,0));o.hide_render=False;o.location=V((HX+p[0],p[1],.004))+d*.55*e*min(1,h+.3)+V((0,0,up*e+h*.30*e));ax=V((-d.y,d.x,0));o.rotation_quaternion=(Mx.Rotation(-ti*e,3,ax)@Mx.Rotation(tw*e,3,'Z')).to_quaternion()
    Z=[(i,palya(i,f)) for i in range(M)];al=[(i,p) for i,p in Z if p and p[3]]
    zs=felszin(np.array([p[0] for _,p in al]),np.array([RO[i][4] for i,_ in al]),h)[0] if al else [];zd={i:z for (i,_),z in zip(al,zs)}
    for i,p in Z:
      o,t0,k,a,ia,vz,vr,gur,w,da=RO[i];o.hide_render=p is None
      if p is None:continue
      r,z,ro,all_=p
      if all_:z=max(float(zd[i]),.0)+k*.30
      o.location=(HX+math.cos(a+da*min(1,(f-t0)/10))*r,math.sin(a+da*min(1,(f-t0)/10))*r,z);o.rotation_euler=(ro,ro*.6+a,a)
  return u
if __name__=='__main__':print([round(kup(v),2) for v in(0,.1,1,5,10,20,30)])
