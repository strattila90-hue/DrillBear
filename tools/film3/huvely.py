# A gép új páncélja (a játék v8.55-ös mozgása) a filmben: három álló tokból egymásból kicsúszó, íves tetőszeletek, zárógyűrű, a csukló gallérja, vezetősínek.
# Méretek és mozgás: data/machskin.js JKT, core/gfx/jacket.js JKTC (origin/main); a film gépén x = játék-méter + 5.15, a tengely z = 3.75.
from lib import *
import json,numpy as np
from mathutils import Matrix as Mx
PX=5.15;AZ=3.75;R0,STP,SH=2.10,.018,.012;TK,CO,SKIN,RIB,LAP=2.18,2.17,2.085,2.33,1.98
SL=((-13.5,1,4,.825,.905),(-6.64,-1,4,.89,.97),(-3.63,1,3,.67,.72));TOK=((-14.45,-13.5),(-6.68,-5.75),(-4.35,-3.6));COL=(-5.75,-4.35);NOSE=(-1.86,-1.62);X0,X1=-14.45,-1.62;A0=math.radians(43);ROOF=(A0,math.pi-A0);BAND=(-A0,math.pi+A0);RING=(0,2*math.pi)
ss=lambda t:(t:=min(1,max(0,t)))*t*(3-2*t);P=lambda x:x+PX
def edge(i,j,k):f,d,n,st,_=SL[i];return f+d*min(ss(k)*n*st,(j+1)*st)
TETO=('engine','chim','mast','pod','lcov','mcovL','mcovR','rod0','rod1','rod2','rod3','roofdL','roofdR')+tuple('sc%d'%i for i in range(12))
def femk(n,tint,rough,sc=.55,met=.92,wear=(.55,.40,.26)):# a gép saját fémszövete, sötétebb tónusban, kopott élekkel és porral
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;L=t.links.new;N=t.nodes.new;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');u=N('ShaderNodeUVMap');u.uv_map='UVMap';mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,sc,1);L(u.outputs[0],mp.inputs[0])
  def im(k,nc):i=N('ShaderNodeTexImage');i.image=bpy.data.images[k];L(mp.outputs[0],i.inputs[0]);i.image.colorspace_settings.name='Non-Color' if nc else 'sRGB';return i
  def mx(k,f,a,c):
    x=N('ShaderNodeMixRGB');x.blend_type=k
    for s_,v in zip(x.inputs,(f,a,c)):
      if hasattr(v,'node'):L(v,s_)
      else:s_.default_value=(*v,1) if isinstance(v,tuple) else v
    return x.outputs[0]
  c=mx('MULTIPLY',1,im('metal_c',0).outputs[0],tint);g=N('ShaderNodeNewGeometry');r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.52;r.color_ramp.elements[1].position=.60;L(g.outputs['Pointiness'],r.inputs[0]);c=mx('MIX',r.outputs[0],c,wear)
  o=N('ShaderNodeTexCoord');z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1.3;z.inputs['Detail'].default_value=8;L(o.outputs['Object'],z.inputs['Vector']);q=N('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.48;q.color_ramp.elements[1].position=.72;q.color_ramp.elements[1].color=(.55,.55,.55,1);L(z.outputs[0],q.inputs[0]);c=mx('MIX',q.outputs[0],c,(.085,.052,.030));L(c,b.inputs['Base Color'])
  sp=N('ShaderNodeSeparateColor');L(im('metal_orm',1).outputs[0],sp.inputs[0]);a=N('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.55;a.inputs[2].default_value=rough;a.use_clamp=True;L(sp.outputs[1],a.inputs[0]);L(a.outputs[0],b.inputs['Roughness']);b.inputs['Metallic'].default_value=met
  w=N('ShaderNodeNormalMap');w.uv_map='UVMap';w.inputs[0].default_value=.8;L(im('metal_n',1).outputs[0],w.inputs[1]);L(w.outputs[0],b.inputs['Normal']);return m
class Epit:# egy alkatrész hálója több anyaggal
  def __init__(s):s.v=[];s.f=[];s.m=[];s.uv=[]
  def iv(s,a,b,r,d,w,mi=0,seg=64):# íves lemez a…b közt, letört élekkel
    n=max(6,int((w[1]-w[0])/(2*math.pi)*seg*1.5));e=min(d*.4,(b-a)*.3,.012);pr=[(a,r),(a,r+d-e),(a+e,r+d),(b-e,r+d),(b,r+d-e),(b,r)];k=len(s.v);full=w[1]-w[0]>6.28;c=len(pr)
    for i in range(n+1):
      t=w[0]+(w[1]-w[0])*i/n
      for x,q in pr:s.v.append((x,-math.cos(t)*q,math.sin(t)*q))
    for i in range(n):
      for j in range(c):
        j2=(j+1)%c;s.f.append((k+i*c+j,k+i*c+j2,k+(i+1)*c+j2,k+(i+1)*c+j));s.m.append(mi);T=[w[0]+(w[1]-w[0])*q/n for q in(i,i+1)];off=.21*(j if j!=2 else 0);s.uv+=[(pr[j][0]+a*.37,T[0]*r+off),(pr[j2][0]+a*.37,T[0]*r+off+.02*(j!=2)),(pr[j2][0]+a*.37,T[1]*r+off+.02*(j!=2)),(pr[j][0]+a*.37,T[1]*r+off)]
    if not full:
      for i in(0,n):q=tuple(k+i*c+j for j in range(c));s.f.append(q if i else q[::-1]);s.m.append(mi);s.uv+=[(.1*j,.05) for j in range(c)]
  def sz(s,x,t,r,q=.020,h=.006,mi=1,n=8):# lapos szegecsfej
    k=len(s.v);U=(0,-math.cos(t),math.sin(t));W=(0,math.sin(t),math.cos(t))
    for a,b in((q,0),(q*.92,h*.6),(q*.5,h)):
      for i in range(n):
        c_,s_=math.cos(i*2*math.pi/n)*a,math.sin(i*2*math.pi/n)*a;s.v.append((x+c_,U[1]*(r+b)+W[1]*s_,U[2]*(r+b)+W[2]*s_))
    for l in(0,1):
      for i in range(n):j=(i+1)%n;s.f.append((k+l*n+i,k+l*n+j,k+(l+1)*n+j,k+(l+1)*n+i));s.m.append(mi);s.uv+=[(.3,.3),(.32,.3),(.32,.32),(.3,.32)]
    s.f.append(tuple(k+2*n+i for i in range(n)));s.m.append(mi);s.uv+=[(.3+.01*i,.3) for i in range(n)]
  def sor(s,x,w,r,l=.16,**k):# szegecssor az íven
    n=max(2,int((w[1]-w[0])*r/l));full=w[1]-w[0]>6.28
    for i in range(n if full else n+1):s.sz(x,w[0]+(w[1]-w[0])*((i+.5)/n if full else .02+.96*i/n),r,**k)
  def bx(s,c,d,t,r,mi=0):# hasáb az íven: c az x közép, d (x,ív,sugár) méret, t szög, r a talp sugara
    k=len(s.v);U=V((0,-math.cos(t),math.sin(t)));W=V((0,math.sin(t),math.cos(t)))
    for z in(0,1):
      for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):h=1-.12*z;p=V((c+a*d[0]/2*h,0,0))+W*(b*d[1]/2*h)+U*(r+z*d[2]);s.v.append(tuple(p))
    for q in((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):s.f.append(tuple(k+i for i in q));s.m.append(mi);s.uv+=[(.1,.1),(.1+d[0],.1),(.1+d[0],.1+d[1]),(.1,.1+d[1])]
  def ob(s,n,par,ms,at=(0,0,0)):
    me=bpy.data.meshes.new(n);me.from_pydata(s.v,[],s.f);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array(s.uv,np.float32).ravel());me.polygons.foreach_set('material_index',s.m);[me.materials.append(m) for m in ms];me.validate();me.update()
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);o.parent=par;o.location=at
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=.6);return o
NYIL=(('rear.001',-7.08,-4.43,.66),('rear.001',-3.13,-1.87,.36),('front.001',2.79,3.47,.585))
def _co(o):co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co);return co.reshape(-1,3)
def rakd(n,r=lambda f:0,k=lambda f:0):
  """n kocka; r(f): a tető tartozékai (0 kint … 1 behúzva); k(f): a szeletek (0 tokban … 1 zárva). A gép alaphelyzetében, a bas() elején hívandó. Vissza: szótár az objektumokkal"""
  B=bpy.data.objects;hull,front=B['hull'],B['front'];J=json.load(open(OUT+'mech.json'))['kar']['mv'];C4=Mx.Rotation(math.pi/2,4,'X');CI=C4.inverted();m4=lambda e:C4@Mx([[e[a+4*c] for c in range(4)] for a in range(4)])@CI
  def tart(o,q):q=18+56*min(1,max(0,q));i=min(166,int(q));u=q-i;o.matrix_basis=m4([a+(b-a)*u for a,b in zip(J[o.name][i],J[o.name][i+1])])
  T=[B[q] for q in TETO if q in B and q in J]
  for o in T:o.animation_data_clear();o.rotation_mode='QUATERNION';tart(o,1)
  bpy.context.view_layer.update();HV=Mx.Translation(V((0,0,hull.matrix_world.translation.z)));HI=HV.inverted();src=hull
  def sub(o):
    for c in o.children:
      if c.name in('drill','slits') or c.name.startswith('hv'):continue
      yield c;yield from sub(c)
  import bmesh
  for nv_,hx0,hx1,hy in NYIL:# valódi nyílás a tetőajtók alatt: a fedélzet, a keret és a mennyezet lemeze is ki van vágva
    o=B[nv_];M=np.array(HI@o.matrix_world);MI=Mx(np.linalg.inv(M).tolist());o.data=o.data.copy() if o.data.users>1 else o.data;b=bmesh.new();b.from_mesh(o.data);hz0=1.55;L3=MI.to_3x3().inverted().transposed().to_4x4()
    def fc():
      q=Mx(M.tolist());out=[]
      for f_ in b.faces:
        w_=[q@v.co for v in f_.verts]
        if max(v.x for v in w_)>hx0 and min(v.x for v in w_)<hx1 and max(v.y for v in w_)>-hy and min(v.y for v in w_)<hy and max(v.z for v in w_)>hz0:out.append(f_)
      return out
    for p_,n_ in(((hx0,0,0),(1,0,0)),((hx1,0,0),(1,0,0)),((0,-hy,0),(0,1,0)),((0,hy,0),(0,1,0))):
      g=fc();g=list({*g,*[e for f_ in g for e in f_.edges],*[v for f_ in g for v in f_.verts]});bmesh.ops.bisect_plane(b,geom=g,plane_co=MI@V(p_),plane_no=(MI.to_3x3()@V(n_)).normalized(),dist=1e-5)
    q_=Mx(M.tolist());kd=[f_ for f_ in fc() if (lambda c:hx0<c.x<hx1 and abs(c.y)<hy and c.z>hz0)(q_@f_.calc_center_median())];bmesh.ops.delete(b,geom=kd,context='FACES');b.to_mesh(o.data);b.free();print('NYILAS',nv_,len(kd))
  for o in list(sub(src)):
    if o.type!='MESH' or not len(o.data.vertices):continue
    if o.data.name.startswith('trk') or (o.parent and o.parent.name.startswith(('trk','sAF','sAR','sBF','sBR','stF','stR'))):continue# a futómű a burkolaton kívül jár: a gallér lapítása nem érheti (ettől tűnt el az első lánctalp hátulja)
    mozgo=any(p in T for p in [o,*[q for q in (o.parent,o.parent.parent if o.parent else None,o.parent.parent.parent if o.parent and o.parent.parent else None) if q]])
    M=np.array(HI@o.matrix_world);co=_co(o);q=co@M[:3,:3].T+M[:3,3];x,y,z=q.T;R=np.hypot(y,z);te=z>math.sin(A0-.05)*R;be=(x>P(X0))&(x<P(NOSE[0]))&(R>LAP)
    if not (be&(te|((x>P(COL[0]))&(x<P(COL[1])))|(x<P(TOK[0][1])))).any():continue
    mindig=be&((x<P(TOK[0][1]))|((x>P(COL[0]))&(x<P(COL[1])))|(te&(((x>P(TOK[1][0]))&(x<P(TOK[1][1])))|((x>P(TOK[2][0]))&(x<P(TOK[2][1]))))))|(be&te&(R<RIB))
    ajto_=o.name.startswith(('roofd','mcov'));mindig=be&te if ajto_ else (mindig&False if mozgo else mindig|(be&te))# fém nem gyűrődik: minden borda eleve olyan lapos, hogy a szelet elférjen fölötte
    MI=np.linalg.inv(M)
    if o.name.startswith('cyl'):# kormányhenger: egyben kerül beljebb a gallér alá
      c_=q[:,1:].mean(0);c_/=np.hypot(*c_);h=q.copy();u_=R.max()-SKIN+.02;h[:,1:]-=c_*u_;h=(h@MI[:3,:3].T+MI[:3,3]).astype(np.float32);o.data=o.data.copy();o.data.vertices.foreach_set('co',h.ravel());o.data.update();continue
    if o.name.startswith('rear'):# hátsó szellőző, kapaszkodók, csonkok: egyben süllyednek a fedélzet alá a kazánnal együtt
      from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
      _,ix=np.unique(np.round(co,4),axis=0,return_inverse=True);ix=ix.ravel();e=np.empty(len(o.data.edges)*2,np.int64);o.data.edges.foreach_get('vertices',e);e=ix[e].reshape(-1,2);m_=ix.max()+1;_,lb=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(m_,m_)),directed=False);lb=lb[ix];nl=lb.max()+1
      mn=np.full((nl,3),9.);mxx=np.full((nl,3),-9.);np.minimum.at(mn,lb,q);np.maximum.at(mxx,lb,q);rm=np.zeros(nl);np.maximum.at(rm,lb,R);jo=(mxx[:,0]<-2.6)&(mxx[:,0]-mn[:,0]<1.3)&(mn[:,2]>1.2)|((rm>RIB)&(mxx[:,0]<-7)&(mxx[:,0]-mn[:,0]<.1)&(mxx[:,2]>1.8));tl=[i for i in np.flatnonzero(jo&(rm>RIB))];cs=[]
      if os.environ.get('NEZ'):[print('SZIGET',i,mn[i].round(2),mxx[i].round(2),rm[i].round(2),jo[i]) for i in np.flatnonzero((rm>RIB)&~jo&(mxx[:,2]>1.4))]
      for i in tl:# egymáshoz érő darabok egy csoportban
        bb=[mn[i]-.06,mxx[i]+.06];ch=[c for c in cs if (c[0]<bb[1]).all() and (c[1]>bb[0]).all()];cs=[c for c in cs if not any(c is d for d in ch)]
        for c in ch:bb=[np.minimum(bb[0],c[0]),np.maximum(bb[1],c[1])]
        cs.append(bb)
      le_=np.zeros(len(x));ki=np.zeros(len(x),bool)
      for a_,b_ in cs:# a gombaszellőző mindig leeresztve áll; a tető merev kapaszkodói és csonkjai nem férnének a páncél alá: nincsenek
        g_=[i for i in np.flatnonzero(jo) if (mn[i]>=a_-.05).all() and (mxx[i]<=b_+.05).all()];w_=np.isin(lb,g_);d_=(z[w_&te]-np.sqrt(np.maximum(.2,1.96**2-y[w_&te]**2))).max()
        if len(g_)>10:le_[w_]=d_
        else:ki|=w_
      w_=(le_>0)|ki;be&=~w_;mindig&=~w_;h=q.copy();h[:,2]-=le_;h=(h@MI[:3,:3].T+MI[:3,3]).astype(np.float32);co=np.where((le_>0)[:,None],h,co).astype(np.float32)
      import bmesh;o.data=o.data.copy();o.data.vertices.foreach_set('co',co.ravel());KI=ki
    else:KI=None
    h=q.copy();f=np.minimum(SKIN,LAP+(R-LAP)*.30)/np.maximum(R,1e-6)# a bordák nem vágódnak le, csak laposabbak
    h[:,1]*=f;h[:,2]*=f;h=h@MI[:3,:3].T+MI[:3,3]
    if o.data.users>1:o.data=o.data.copy()
    if mindig.any():co=np.where(mindig[:,None],h,co).astype(np.float32);o.data.vertices.foreach_set('co',co.ravel());o.data.update()
    if KI is not None and KI.any():
      b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table();bmesh.ops.delete(b,geom=[b.verts[i] for i in np.flatnonzero(KI)],context='VERTS');b.to_mesh(o.data);b.free()
  def tart_(p,n_):e=bpy.data.objects.new(n_,None);bpy.context.collection.objects.link(e);e.parent=p;e.matrix_parent_inverse=p.matrix_world.inverted();e.matrix_basis=HV;return e# z fölfelé, a gép tengelyén
  hull,front=tart_(hull,'hv_h'),tart_(front,'hv_f')
  bpy.context.view_layer.update();ZS={}# a tetőajtó a saját (lelapított) külső éle körül fordul: a zsanér nem maradhat a régi magasságban, mert a nyitott szárny a levegőben lógna
  for o in T:
    if not o.name.startswith(('roofd','mcov')):continue
    w=np.concatenate([_co(c)@np.array(c.matrix_world)[:3,:3].T+np.array(c.matrix_world)[:3,3] for c in o.children if c.type=='MESH']);p=o.matrix_world.translation;sg=1 if p.y>0 else -1;e_=w[sg*w[:,1]>(sg*w[:,1]).max()-.03]
    d=V((0,sg*(sg*e_[:,1]).max()-p.y,e_[:,2].max()-p.z));ZS[o.name]=((o.parent.matrix_world@o.matrix_parent_inverse).to_3x3().inverted()@d,o.matrix_basis.to_quaternion());print('ZSANER',o.name,[round(x,3) for x in d])
  def zsan(o):
    if o.name in ZS:d,q0=ZS[o.name];o.location+=d-(o.matrix_basis.to_quaternion()@q0.inverted())@d
  ac=femk('hv_acel',(.150,.132,.118),.22,wear=(.34,.24,.15));sl=femk('hv_szelet',(.235,.200,.172),.16,.8,wear=(.42,.29,.17));sr=femk('hv_rez',(.50,.27,.095),.12,1.2,1,(.80,.55,.26));vil=femk('hv_sin',(.21,.19,.17),.12,1.5,1,(.45,.40,.34));MS=[ac,sr,sl,vil,B['rear.001'].data.materials['hazard'] if 0 else None];hz=bpy.data.materials.new('hv_csik');hz.use_nodes=True;t=hz.node_tree;b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');g=t.nodes.new('ShaderNodeUVMap');g.uv_map='UVMap';w=t.nodes.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=1.15;w.bands_direction='DIAGONAL';w.inputs['Distortion'].default_value=.15;c=t.nodes.new('ShaderNodeValToRGB');c.color_ramp.interpolation='CONSTANT';c.color_ramp.elements[0].color=(.018,.017,.016,1);c.color_ramp.elements[1].position=.5;c.color_ramp.elements[1].color=(.42,.20,.015,1);t.links.new(g.outputs[0],w.inputs[0]);t.links.new(w.outputs[0],c.inputs[0]);t.links.new(c.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55;MS[4]=hz
  ak=bpy.data.materials.new('hv_akna');ak.use_nodes=True;b=next(q for q in ak.node_tree.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(.045,.040,.036,1);b.inputs['Roughness'].default_value=.55;b.inputs['Metallic'].default_value=.6
  for (nv_,x0,x1,y_),al,pr in zip(NYIL,(-.0,-.25,.6),(hull,hull,front)):# az emelőakna belülről: bordás falak, sárgaréz vezetősínek
    vs=[];fs=[]
    def hb(x,y,z,d):k=len(vs);vs.extend((x+a*d[0]/2,y+b_*d[1]/2,z+c*d[2]/2) for c in(-1,1) for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1)));fs.extend(tuple(k+i for i in q) for q in((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)))
    zt=1.90 if pr is hull else 1.64;h_=zt-al;zc=(zt+al)/2
    for q in(-1,1):
      hb((x0+x1)/2,q*(y_+.02),zc,(x1-x0+.08,.03,h_));hb((x0 if q<0 else x1)+q*.02,0,zc,(.03,y_*2,h_))
      for i in range(max(2,int((x1-x0)/.33))):hb(x0+.12+i*.33,q*(y_+.002),zc,(.05,.02,h_))
      for z in(zt-.02,zt-.45,zt-.9):
        if z>al:hb((x0+x1)/2,q*(y_+.0),z,(x1-x0,.024,.05))
    me=bpy.data.meshes.new('hv_ak');me.from_pydata(vs,[],fs);me.materials.append(ak);o=bpy.data.objects.new('hv_akna',me);bpy.context.collection.objects.link(o);o.parent=pr
    if al==0:
      for x in(x0+.10,x1-.10):
        l=bpy.data.objects.new('hv_fény',bpy.data.lights.new('hv_f','POINT'));l.data.energy=9;l.data.color=(1,.52,.2);l.data.shadow_soft_size=.05;bpy.context.collection.objects.link(l);l.parent=pr;l.location=(x,.56,1.15)
  back=Epit();nose=Epit();F,Kk,O=TOK
  back.iv(P(F[0]),P(F[1]),TK,SH,RING);[back.iv(P(x)-.05,P(x)+.05,TK-.03,.065,RING,1) for x in F];[back.sor(P(x),RING,TK+SH,.17,q=.026,h=.012) for x in(F[0]+.12,F[1]-.12)]
  for E,(a,b_),q in((back,Kk,Kk[0]),(nose,O,O[1])):E.iv(P(a),P(b_),TK,SH,ROOF);E.iv(P(q)-.045,P(q)+.045,TK-.02,.05,ROOF,1);[E.sor(P(x),ROOF,TK+SH,.17,q=.026,h=.012) for x in(a+.13,b_-.13)]
  nose.iv(P(NOSE[0]),P(NOSE[1]),TK-.05,.05,BAND,1)
  w=.12/2.1
  for e in(A0-w,math.pi-A0):
    for E,a,b_ in((back,F[1],Kk[1]),(nose,O[0],NOSE[0])):
      E.iv(P(a),P(b_),R0-.01,.05,(e,e+w),0);E.iv(P(a),P(b_),R0+.04,.012,(e+w*.3,e+w*.7),3)
      for i in range(int((b_-a)/.09)):E.bx(P(a)+.05+i*.09,(.045,.075,.018),e+w*.5,R0+.045,3)# a hajtólánc szemei
  o0=back.ob('hv_tok',hull,MS);o1=nose.ob('hv_tokO',front,MS)
  n6=6;st=(COL[1]-COL[0])/n6
  E=Epit()
  for i in range(n6):h_=st/2+.085;at=P(COL[0]+(i+.5)*st);q=CO+(.012 if i%2 else -.012);E.iv(at-h_,at+h_,q,SH,RING);E.iv(at+h_-.06,at+h_,q+.01,.025,RING,1);E.sor(at-.02,RING,q+SH,.21,q=.020,h=.008)
  E.ob('hv_galler',hull,MS);S=[]
  for i,(fx,d,N_,sp_,ln) in enumerate(SL):
    for j in range(N_):
      E=Epit();q=R0+STP*(N_-1-j);e=P(fx+d*(j+1)*sp_);b_=e-d*ln;a_,z_=min(e,b_),max(e,b_);E.iv(a_,z_,q,SH,ROOF,2);x=e-d*.03;E.iv(x-.03,x+.03,q+.004,.016,ROOF,1);[E.sor(p,ROOF,q+SH,.15,q=.018,h=.0045) for p in(e-d*.11,e-d*(ln-.14))]
      for t_ in(1.05,1.571,2.09):[E.sz(a_+.2+(z_-a_-.4)*m/5,t_,q+SH,q=.018,h=.0045) for m in range(6)]
      for t_ in(1.05,2.09):E.iv(a_+.04,z_-.04,q+SH-.001,.0035,(t_-.012,t_+.012),0)# hosszvarrat
      LK=[]
      if i==0 and j==N_-1:# zárógyűrű és a négy rézkapocs
        E.iv(e-.26,e,q+.014,.014,BAND,4);E.iv(e-.26,e-.22,q+.02,.03,BAND);E.iv(e-.10,e+.10,q+.02,.045,BAND);E.sor(e,BAND,q+.065,.20,q=.030,h=.016)
      o=E.ob('hv_sz%d%d'%(i,j),front if i==2 else hull,MS);S.append((i,j,o))
      if i==0 and j==N_-1:
        for t_ in(.62,1.10,math.pi-1.10,math.pi-.62):
          Z=Epit();Z.bx(e-.03,(.30,.15,.05),t_,q+.064,1);Z.bx(e+.0,(.07,.24,.07),t_,q+.09,0);Z.sz(e-.03,t_,q+.16,q=.035,h=.02,mi=3);LK.append(Z.ob('hv_zar',o,MS))
        ZR=LK
  for f in range(1,n+1):
    rr,kk=r(f),k(f)
    for o in T:
      tart(o,rr);zsan(o)
      for p in('location','rotation_quaternion','scale'):o.keyframe_insert(p,frame=f)
    for i,j,o in S:o.location.x=edge(i,j,kk)-SL[i][0]-SL[i][1]*(j+1)*SL[i][3];o.keyframe_insert('location',frame=f)
    c=ss((kk-.93)/.07) if not callable(getattr(k,'zar',None)) else k.zar(f)
    for o in ZR:o.location.x=-.16*(1-c);o.keyframe_insert('location',frame=f)
    if f==1 and all((r(g),k(g))==(rr,kk) for g in(2,n//2,n)):break
  return dict(szelet=S,zar=ZR)
