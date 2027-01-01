# A búvárajtó jelenete egyetlen beállításban: nyílik (kerék, retesz, kéder, zsanér) → a kezelő a hágcsón megvárja, fellép, és bemegy a sötétbe; innen a műszerfal jön (kab.py).
# Tulajdonosi döntés: nem fordul meg, nem csukja be az ajtót; a régi forduló rész (CUT, FORD, FOG) csak akkor futna, ha a CUT a képen belül volna.
# Kockák (24/mp); a hang (telepsnd.py) és a gőz (telepkep.py) is innen veszi: python3 telepfilm.py k6 [próbakocka …]
import math,numpy as np
N=224;LAB=40# LAB: ennyivel később jár a lepcso.py órája
KEREK=(8,32);RES=38;NYIL=(40,84);CUT=(0,9000,9001)# kerék forog; a tömítés elenged; kinyílik; vágások
FORD=((190,200,0,0,95),(199,211,1,0,140),(210,220,0,95,180),(219,227,1,140,180))# a forduló lépései: tól, ig, láb, szög
FOG=236;HUZ=(238,268);ZAR=(288,322);KATT=322# megfogja; behúzza (268: csattan); belül elforgatja; a retesz beugrik
ss=lambda u:(u:=min(1,max(0,u)))*u*(3-2*u)
def op(f):# az ajtó állása: 0 zárt, 1 teljesen nyitott
  if f<HUZ[0]:return .016*ss((f-RES)/3)+.984*ss((f-NYIL[0]-2)/(NYIL[1]-NYIL[0]-2))**1.15
  u=(f-HUZ[0])/(HUZ[1]-HUZ[0]);return (1-.988*(ss(u)*.55+.45*min(1,max(0,u))**2.2)) if f<HUZ[1] else .012*(1-ss((f-ZAR[0]-14)/18))
def zar(f):return 1-ss((f-KEREK[0])/(KEREK[1]-KEREK[0])) if f<150 else ss((f-ZAR[0])/(ZAR[1]-ZAR[0]))# 1: retesz kitolva
def jelenet(t):
  import bpy,bmesh,lepcso as Lp,telep,telepfilm as F
  from telep import V,Mx,tube,ell,mat,light,sky,lamps,DX,DZ,DH,DW
  F.bas(N,spp=18,exp=.45);s=F.s;sky(-150,4.6,9,1.0);lamps(0,0);q,Rr,leg,wz,body=telep.k6body();cz=wz+DH;OM=Rr(0).copy();Rw=lambda a:Rr(a)@OM.inverted()
  st,_=mat('acel',(.33,.33,.34),.28,1);dk,_=mat('sotet',(.06,.06,.065),.45,.9);br,_=mat('rez2',(.72,.46,.16),.3,1);gu,_=mat('gumi',(.030,.030,.033),.42);re,_=mat('piros2',(.20,.014,.010),.4,.2);iv,_=mat('lap2',(.8,.74,.6),.5);bl,_=mat('tinta2',(.02,.02,.02),.5)
  def E(p=(0,0,0),par=None):e=bpy.data.objects.new('E',None);s.collection.objects.link(e);e.location=p;e.parent=par;return e
  def bx(p,d,m,par=None,bev=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);o.parent=par;w=o.modifiers.new('b','BEVEL');w.width=bev;w.segments=2;return o
  def cy(a,b,r,m,par=None,v=28):
    a,b=V(a),V(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,location=(a+b)/2,vertices=v);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);o.parent=par;w=o.modifiers.new('b','BEVEL');w.width=min(.004,r*.2);w.segments=2;w.limit_method='ANGLE';bpy.ops.object.shade_smooth_by_angle();return o
  def tor(p,r,k,m,par=None):bpy.ops.mesh.primitive_torus_add(location=p,rotation=(math.pi/2,0,0),major_radius=r,minor_radius=k,major_segments=56,minor_segments=12);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);o.parent=par;return o
  # a külső kézikerék leválik az ajtólapról, hogy foroghasson
  w=q.copy();w.data=q.data.copy();s.collection.objects.link(w);red={i for i,m in enumerate(q.data.materials) if m and m.name.startswith('red')}
  for o,k in((q,True),(w,False)):b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[f for f in b.faces if (f.material_index in red)==k],context='FACES');b.to_mesh(o.data);b.free()
  s.cycles.transparent_max_bounces=32
  for o in bpy.data.objects:
    for m in(o.data.materials if o.type=='MESH' else ()):
      if m:m.use_transparent_shadow=True
  D=E();P=lambda x,y,z:(DX+x,y,cz+z)# D: az ajtóval együtt forgó részek; P: hely az ajtó közepétől
  # zsanér: két pánt, három gyűrű, átmenő csap
  for z in(-.36,.36):
    bx(P(-.40,-1.948,z),(.42,.024,.075),dk,D);[cy(P(x,-1.955,z),P(x,-1.972,z),.013,br,D,12) for x in(-.52,-.40,-.28)]
    cy((-3.98,-1.94,cz+z-.028),(-3.98,-1.94,cz+z+.028),.040,st,D)
    for k in(-1,1):cy((-3.98,-1.94,cz+z+k*.031),(-3.98,-1.94,cz+z+k*.085),.040,dk);bx((-4.045,-1.955,cz+z+k*.058),(.11,.03,.050),dk)
    cy((-3.98,-1.94,cz+z-.10),(-3.98,-1.94,cz+z+.10),.017,st);[ell((-3.98,-1.94,cz+z+k*.102),(.024,.024,.014),br) for k in(-1,1)]
  # tömítés: gumi körben az ajtó belső peremén
  R_=.440;C=[P(R_*math.cos(a),-1.712,(DH-DW)*(1 if math.sin(a)>=0 else -1)+R_*math.sin(a)) for a in np.linspace(0,2*math.pi,49)[:-1]];kor=lambda R,y,r,par=None:tube([(*P(R*math.cos(a),y,(DH-DW)*(1 if math.sin(a)>=0 else -1)+R*math.sin(a)),r) for a in[*np.linspace(0,2*math.pi,49)[:-1],0]],gu,par)
  kor(.449,-1.716,.025,D);kor(.418,-1.713,.012,D);kor(.476,-1.80,.017,D);kor(.434,-1.905,.019)# kédergumi: gömbölyű tömítőajak és belső ajak az ajtólapon, élvédő a peremén, ellendarab a kereten
  bk=telep.rocky((.085,.034,.016),22,.16,.5);b=bmesh.new();f=b.faces.new([b.verts.new(P(1.05*(c[0]-DX),-1.7165,1.03*(c[2]-cz))) for c in C]);m=bpy.data.meshes.new('hat');b.to_mesh(m);b.free();o=bpy.data.objects.new('hat',m);s.collection.objects.link(o);m.materials.append(bk);o.parent=D
  # belső szerkezet: hátlap, agy, reteszrudak vezetőkben, forgattyúkarok, fogantyú, nyomásmérő
  bx(P(.02,-1.713,0),(.52,.012,.60),dk,D);[cy(P(x,-1.71,z),P(x,-1.698,z),.011,br,D,6) for x in(-.21,.25) for z in(-.27,-.09,.09,.27)]
  cy(P(0,-1.71,0),P(0,-1.665,0),.062,st,D);K=E(P(0,0,0),D)# K: a tengellyel forgó részek
  cy((0,-1.675,0),(0,-1.655,0),.095,br,K,36);cy((0,-1.66,0),(0,-1.585,0),.018,st,K);tor((0,-1.60,0),.17,.0125,re,K)
  for i in range(3):a=i*math.pi/3+.35;cy((-.165*math.cos(a),-1.60,-.165*math.sin(a)),(.165*math.cos(a),-1.60,.165*math.sin(a)),.009,re,K,12)
  cy((0,-1.612,0),(0,-1.575,0),.034,br,K)
  r,L,A0,A1=.070,.165,math.radians(12),math.radians(100);cr=lambda a:r*math.cos(a)+math.sqrt(L*L-(r*math.sin(a))**2);RU=[]
  for d in((1,0),(0,1),(0,-1)):# rúd: a forgattyú tolja; a jobb oldali három reteszt visz
    e=E(P(0,0,0),D);T=lambda u,v=0,y=-1.662,d=d:(d[0]*u-d[1]*v,y,d[1]*u+d[0]*v);tip=.470 if d[0] else .690
    cy(T(cr(A0)-.012),T(tip-(.14 if d[0] else 0)),.0135,st,e);cy(T(cr(A0),0,-1.68),T(cr(A0),0,-1.640),.012,br,e,16)
    if d[0]:
      bx(P(.325,-1.662,0),(.035,.030,.62),dk,D).parent=e;e.children[-1].location=(.325,-1.662,0)
      for z in(-.27,0,.27):cy((.325,-1.662,z),(tip,-1.662,z),.021,st,e);bx(P(.385,-1.675,z),(.030,.062,.070),br,D);bx(P(.505,-1.675,z),(.060,.075,.085),dk);cy(P(.505,-1.635,z),P(.505,-1.630,z),.012,br)
    else:bx(P(*T(.40,0,-1.675)),(.075,.062,.030),br,D);bx(P(*T(.725,0,-1.675)),(.085,.075,.060),dk)
    g=E(P(0,0,0),D);cy((0,-1.648,0),(L,-1.648,0),.0085,br,g,12);[cy((x,-1.665,0),(x,-1.636,0),.016,st,g,16) for x in(0,L)];RU.append((d,e,g))
  gz=.25;GX=-.30;cy(P(GX,-1.60,gz-.12),P(GX,-1.60,gz+.12),.0125,br,D);[(cy(P(GX,-1.715,z),P(GX,-1.60,z),.011,dk,D),ell(P(GX,-1.60,z),(.018,)*3,br,D)) for z in(gz-.12,gz+.12)]
  cy(P(-.30,-1.715,-.20),P(-.30,-1.665,-.20),.066,br,D);cy(P(-.30,-1.665,-.20),P(-.30,-1.662,-.20),.058,iv,D)
  for i in range(11):a=math.radians(225-27*i);bx(P(-.30+.047*math.cos(a),-1.6605,-.20+.047*math.sin(a)),(.004,.002,.012),bl,D,.0005).rotation_euler=(0,math.pi/2-a,0)
  NE=E(P(-.30,-1.658,-.20),D);cy((0,0,-.012),(0,0,.045),.0022,re,NE,8);cy(P(-.30,-1.664,-.20),P(-.30,-1.655,-.20),.007,br,D)
  BE0=set(s.objects)
  # a hajótest belső fala a nyílás körül, csővel, szegecsekkel
  pa=telep.rocky((.085,.066,.050),9,.10,.62)
  for x in(-.79,.79):bx(P(x,-1.705,0),(.70,.03,2.6),pa)
  for z in(-1.02,1.02):bx(P(0,-1.705,z),(.90,.03,.62),pa)
  for g_ in(1,-1):
    for x in(1,-1):# a kör és a sarok közti rész
      b=bmesh.new();c0=(DH-DW);A=[(x*.445*math.cos(a),g_*(c0+.445*math.sin(a))) for a in np.linspace(0,math.pi/2,13)]+[(0,g_*.72),(x*.46,g_*.72),(x*.46,g_*c0)];f=b.faces.new([b.verts.new(P(u,-1.687,v)) for u,v in A]);m=bpy.data.meshes.new('sarok');b.to_mesh(m);b.free();o=bpy.data.objects.new('sarok',m);s.collection.objects.link(o);m.materials.append(pa)
  for a in np.linspace(0,2*math.pi,33)[:-1]:c=(.515*math.cos(a),(DH-DW)*(1 if math.sin(a)>=0 else -1)+.515*math.sin(a));(abs(c[1])>.33 or c[0]<0) and cy(P(c[0],-1.692,c[1]),P(c[0],-1.674,c[1]),.013,br,None,12)
  tube([(*P(-.72,-1.62,-1.2),.028),(*P(-.72,-1.62,.2),.028),(*P(-.72,-1.62,1.2),.028)],br);tube([(*P(.80,-1.64,-1.2),.018),(*P(.80,-1.64,0),.018),(*P(.74,-1.64,.5),.018),(*P(.74,-1.64,1.2),.018)],st)
  for k,(x,r_,m) in enumerate(((.66,.012,bl),(.685,.010,re),(.71,.013,bl),(.62,.020,br))):tube([(*P(x,-1.655,-1.2),r_),(*P(x+.01*math.sin(k*2),-1.65,-.3),r_),(*P(x+.012*math.cos(k*3),-1.655,.3),r_),(*P(x,-1.655,1.2),r_)],m)
  for z in(-.34,.12,.44):bx(P(.665,-1.645,z),(.15,.045,.022),dk)
  bx(P(-.60,-1.675,.10),(.15,.05,.24),dk);cy(P(-.60,-1.655,.15),P(-.60,-1.640,.15),.045,br);cy(P(-.60,-1.640,.15),P(-.60,-1.638,.15),.038,iv);[cy(P(-.63+.03*i,-1.655,.03),P(-.63+.03*i,-1.635,.03),.008,(re,br,st)[i]) for i in range(3)]
  tube([(*P(-.60,-1.655,-.02),.009),(*P(-.62,-1.64,-.2),.009),(*P(-.56,-1.65,-.5),.009),(*P(-.57,-1.65,-1.1),.009)],bl)
  BENT=[o for o in s.objects if o not in BE0]# csak a belső képben látszik
  # kesztyűs kéz a belso.py-ból, felkar
  B=open(F.os.path.dirname(F.os.path.abspath(__file__))+'/belso.py').read();i=B.index('def hand(');j=B.index('\ndef ',i);lea,_=mat('kesztyu',(.055,.028,.014),.55);cuf=F.telep.rocky((.06,.036,.02),30,.12,.85);pap,_=mat('cerna',(.5,.36,.2),.7)
  G=dict(bpy=bpy,V=V,math=math,s=s,lea=lea,cuf=cuf,pap=pap,ell=ell,tube=tube);G['tor']=lambda p,r,k,m,par,rot=(0,0,0):(lambda o:setattr(o,'rotation_euler',rot))(tor(p,r,k,m,par));exec(B[i:j],G)
  H=E();G['hand'](H,[(.03,1.05,1.25,.85),(.0,1.1,1.3,.85),(-.02,1.15,1.3,.9),(-.05,1.2,1.3,.9)],[(.018,.036,-.010,.0155),(.055,.052,-.030,.013),(.082,.036,-.050,.0115),(.098,.016,-.056,.0105)]);HO=list(H.children)
  UA=tube([(0,0,k*.1,r_) for k,r_ in enumerate((.074,.070,.074,.085))],cuf);BA=tube([(0,0,k*.1,r_) for k,r_ in enumerate((.060,.054,.046,.036))],cuf);BH=ell((0,0,0),(.042,.05,.055),lea)
  SZ=[tube([(0,.045,-.25,.318),(0,.035,-.12,.285),(0,0,.045,.226),(0,0,.20,.196)],cuf),tube([(0,0,.05,.231),(0,0,.095,.226)],lea),bx((0,.232,.072),(.05,.012,.045),br)]# kabátszárny, öv, csat
  def kez(g,x,y,sh):# g: a megfogott rúd helye, x: ujjak iránya, y: a rúd iránya; sh: váll
    x=V(x).normalized();y=V(y);y=(y-x*y.dot(x)).normalized();z=x.cross(y);m=Mx((x,y,z)).transposed().to_4x4();m.translation=V(g)-m.to_3x3()@V((.100,0,-.036));H.matrix_world=m;el=m@V((-.43,0,-.057));pts(UA,[el,el.lerp(V(sh),.3),el.lerp(V(sh),.65),V(sh)])
  def pts(c,Q):
    for b,p in zip(c.data.splines[0].bezier_points,Q):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
  light('AREA',(DX+.35,-.55,cz+.62),(DX,-1.7,cz),6,(1,.66,.36),.35);light('AREA',(DX-.75,-.75,cz-.35),(DX,-1.7,cz),4,(.45,.65,1),.3)
  light('AREA',(DX+1.5,-4.4,wz+1.5),(DX-.1,-1.6,wz+.7),42,(1,.74,.5),1.2);DE=s.objects[-1] if s.objects[-1].type=='LIGHT' else [o for o in s.objects if o.type=='LIGHT'][-1]# derítés a forduló emberre
  Y3=lambda a:Mx.Rotation(a,3,'Z')
  def alak(f):
    for o in SZ:o.hide_render=not CUT[1]<=f<CUT[2]
    alak_(f)
  def alak_(f):# a megforduló ember: két láb, csípő, törzs, jobb kéz
    f_=f-LAB
    if f<CUT[1]:
      hid=f<CUT[0]
      for j,o in enumerate(Lp.pose(f_)):leg[j](o,hid)
      body(Lp.hip(f_),hid);[setattr(o,'hide_render',True) for o in HO+[UA,BA,BH]];return
    hid=f>=CUT[2]
    if hid:
      for l in leg:l(Lp.pose(150)[0],True)
      body((0,0,0),True,Mx.Identity(3));[setattr(o,'hide_render',True) for o in(BA,BH)];[setattr(o,'hide_render',False) for o in HO+[UA]];return
    yaw=[0,0];up=[0,0]
    for a,b,j,y0,y1 in FORD:
      if f>=a:u=ss((f-a)/(b-a));yaw[j]=y0+(y1-y0)*u;up[j]=math.sin(math.pi*min(1,(f-a)/(b-a)))*.045
    yb=sum(ss((f-a+3)/(b-a+6))*(y1-y0) for a,b,j,y0,y1 in FORD)/2;C_=V((DX-.02,-1.24-.25*ss((f-205)/26),Lp.INZ));ny=ss((f-222)/14)*(1-ss((f-242)/24));le=math.radians(5+9*ny);hp=C_+V((-.06*ny,.0,.80-.03*ny))
    for j in(0,1):
      y=math.radians(yaw[j]);p=C_+Y3(y)@V(((-.115,.115)[j],(.0,.03)[j],0))+V((0,0,up[j]));an=p+Y3(y)@V((0,-.035,.13));h=hp+Y3(math.radians(yb))@V(((-.09,.09)[j],0,.10));d=h-an;l=d.length;u=d/l;a,b=Lp.LEN;l2=min(l,a+b-.004);x=(a*a-b*b+l2*l2)/(2*l2);fw=Y3((math.radians(yb)+y)/2)@V(((-.25,.25)[j],1,0));n=(fw-u*fw.dot(u)).normalized();k=an+u*x+n*math.sqrt(max(0,a*a-x*x));leg[j]((p,0,0,an,k,h,y),False)
    rot=(Y3(math.radians(yb))@Mx.Rotation(-le,3,'X')).to_4x4().to_3x3();body(hp,False,rot);[setattr(o,'hide_render',False) for o in HO+[UA,BA,BH]]
    Q=rot.to_4x4();Q.translation=hp+V((0,0,.10));SZ[0].matrix_world=SZ[1].matrix_world=Q;SZ[2].matrix_world=Q@Mx.Translation((0,.232,.072))
    S=lambda x:hp+V((0,0,.10))+rot@V((x,.03,.70));sr,sl=S(.22),S(-.22);gr=Rw(op(f))@V(P(GX,-1.60,gz));u=ss((f-224)/(FOG-224));lo=hp+rot@V((.29,.10,.12));g=lo.lerp(gr,u);x=(g-sr);x.z-=.10*(1-u)
    # könyök: a felkar 0,32 m, a könyök és a fogás közt 0,53 m
    d=g-sr;l=min(d.length,.83);n=d.normalized();a=(.32**2-.53**2+l*l)/(2*l);h=math.sqrt(max(0,.32**2-a*a));dn=V((-.35,.1,-1));dn=(dn-n*dn.dot(n)).normalized();el=sr+n*a+dn*h;kez(g,g-el,(0,0,1) if u>.02 else rot@V((-1,.2,0)),sr)
    wl=sl+rot@V((-.05,.10,-.50));pts(BA,[sl,sl.lerp(wl,.35)+rot@V((-.03,-.03,0)),sl.lerp(wl,.7),wl]);BH.location=wl+V((0,0,-.05))
  def u(f):
    a=op(f);M=Rw(a);q.matrix_world=Rr(a);D.matrix_world=M;z=zar(f);th=A1+(A0-A1)*z;ro=(th-A0);h=V(P(0,0,0));w.matrix_world=M@Mx.Translation(h)@Mx.Rotation(2.2*ro,4,'Y')@Mx.Translation(-h)@OM;K.rotation_euler=(0,2.2*ro*0+ro,0)
    for d,e,g in RU:
      sl=cr(th)-cr(A0);e.location=V(P(0,0,0))+V((d[0]*sl,0,d[1]*sl));ba=math.atan2(d[1],d[0]);pin=V((r*math.cos(ba+th),0,r*math.sin(ba+th)));to=V((d[0]*cr(th),0,d[1]*cr(th)))-pin;g.location=V(P(0,0,0))+pin;g.rotation_euler=(0,-math.atan2(to.z,to.x),0)
    v=ss((f-ZAR[0]-14)/20) if f>150 else 1-ss((f-RES)/4);NE.rotation_euler=(0,math.radians(-110+190*v+(4*math.sin(f*1.7) if .02<v<.98 else 0)),0)
    DE.hide_render=not CUT[1]<=f<CUT[2]
    alak(f);[setattr(o,'hide_render',f<CUT[2]) for o in BENT]
    if f>=CUT[2]:
      an=math.radians(232)-ro;gp=V(P(.150*math.cos(an),-1.60,.17*math.sin(an)));ta=V((math.sin(an),0,-math.cos(an)));e=ss((f-CUT[2])/9);vi=1-ss((f-KATT-4)/12);gp=gp+V((-.10,.20,-.12))*(1-min(e,vi));kez(gp,(.30,-.90,.25),ta if ta.z>0 else -ta,V(P(-.62,-.55,-.10)))
  c=F.ck(N,((DX+2.2,-5.3,wz),(DX,-2.2,wz)),((DX+1.8,-5.0,wz),(DX,-2,wz)),58,3.6,am=.012,L2=50);c.animation_data_clear();c.data.animation_data_clear()
  def cu(f):
    nz=F.nz;f_=f-LAB;c.data.dof.use_dof=True;fs=2.8
    if f<CUT[1]:# a kerék közelijéből a kamera lejjebb és hátrébb ereszkedik a várakozó lábakhoz, aztán velük emelkedik az ajtóig
      e=ss(f/84);pa=V((DX+1.05-.25*e,-4.35+.25*e,cz+.16));ga=V((DX-.22,-1.95,cz-.03))
      W=[(lambda a,b:(max(-2.9,(a[1]+b[1])/2),min(a[2],b[2])))(Lp.foot(0,min(f_,140)+k)[0],Lp.foot(1,min(f_,140)+k)[0]) for k in range(-14,15)];y=min(-2.1,sum(w_[0] for w_ in W)/29);z=min(sum(w_[1] for w_ in W)/29,wz);e=ss((f_-112)/44);z+=.24+.34*e;pb=V((DX+2.1-.9*e,y-3.0-.1*e,z+.14));gb=V((DX-.05*e,y+.3*e,z));v=ss((f-66)/42);p=pa.lerp(pb,v)+V((.25,-.55,0))*math.sin(math.pi*v)*.6;g=ga.lerp(gb,v);L=44+(44-44)*v
    elif f<CUT[2]:e=ss((f-CUT[1])/88);p=V((DX+.72-.12*e,-4.75+.30*e,wz+.86));g=V((DX-.20,-1.95,wz+.735));L=40
    else:e=ss((f-CUT[2])/64);p=V((DX+.36-.05*e,-.60-.10*e,cz+.13));g=V((DX+.03+.03*e,-1.68,cz+.015));L=25;fs=4
    g=g+V((nz(f,14,.06),0,nz(f,16,.06)))*(.012 if f<CUT[2] else .004);c.data.lens=L;c.location=p;c.rotation_mode='QUATERNION';c.rotation_quaternion=(g-p).to_track_quat('-Z','Y');c.data.dof.focus_object=None;c.data.dof.focus_distance=(g-p).length;c.data.dof.aperture_fstop=fs
  F.film('k6',N,[u,cu],t)
