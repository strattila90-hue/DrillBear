# Forgó lánctalp: a modell egybefüggő futóművét összefüggő darabokra bontja; a láncszemek a hurok mentén járnak, a görgők forognak.
import bpy,collections,numpy as np
def split(o):
  me=o.data;n=len(me.vertices);co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3).astype(float)
  key={};p=np.arange(n)
  def f(a):
    while p[a]!=a:p[a]=p[p[a]];a=p[a]
    return a
  q=np.round(co,4)
  for i in range(n):
    k=tuple(q[i])
    if k in key:p[f(i)]=f(key[k])
    else:key[k]=i
  E=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',E)
  for a,b in E.reshape(-1,2):p[f(b)]=f(a)
  r=np.array([f(i) for i in range(n)]);G=collections.defaultdict(list)
  for i,k in enumerate(r):G[k].append(i)
  M={}
  for g in me.polygons:M.setdefault(r[g.vertices[0]],me.materials[g.material_index].name)
  return co,[(np.array(v),M.get(k,'')) for k,v in G.items()]
if __name__=='__main__':
  from PIL import Image,ImageDraw
  bpy.ops.wm.open_mainfile(filepath='out/m.blend')
  for o in bpy.data.objects:
    if o.type=='MESH' and o.data.name.startswith('trk'):
      s=o.matrix_world.to_scale();print(o.name,o.parent and o.parent.name,o.data.name,[round(x,3) for x in o.matrix_world.translation],[round(x,3) for x in s],[tuple(round(c,2) for c in r) for r in o.matrix_world.to_3x3()])
  for nm in('trkR','trkF'):
    o=next(o for o in bpy.data.objects if o.type=='MESH' and o.data.name==nm);co,P=split(o);lo,hi=co.min(0),co.max(0);print(nm,lo,hi)
    k=1700/(hi[0]-lo[0]);im=Image.new('RGB',(1720,int(k*(hi[2]-lo[2]))+20),'white');d=ImageDraw.Draw(im);C=dict(rust='#c40',steel_lt='#08c',truss='#0a0',dark='#000',brass='#ca0',iron='#808',chrome='#0cc',copper='#f8a')
    for v,m in P:
      c=co[v];a,b=c.min(0),c.max(0);d.rectangle([10+(a[0]-lo[0])*k,10+(hi[2]-b[2])*k,10+(b[0]-lo[0])*k,10+(hi[2]-a[2])*k],outline=C.get(m,'#888'))
    im.save('out/%s.png'%nm)
def rig(track,names=None):
  """track(f) → megtett út (m); a két hátsó és két első lánctalp láncszemei és kerekei külön, képkockánként kulcsolt darabok"""
  import bmesh,math
  from mathutils import Matrix as M,Vector as V
  s=bpy.context.scene;A,B=s.frame_start,s.frame_end;Q=4.1e-4
  for nm in('trkR','trkF'):
    O=[o for o in bpy.data.objects if o.type=='MESH' and o.data.name.split('.')[0]==nm];o0=O[0];co,P=split(o0);Q=o0.matrix_world.to_scale().x or o0.scale.x
    bb=[(co[v].min(0),co[v].max(0)) for v,_ in P];ct=[(a+b)/2 for a,b in bb];sz=[b-a for a,b in bb];W=max(z[2] for z in sz)
    pl=[i for i,(v,m) in enumerate(P) if m=='rust' and sz[i][2]>.4*W and np.hypot(sz[i][0],sz[i][1])>330 and len(v)>30]
    # a talplemezek: a hosszú oldaluk a hurok mentén áll; sorrend a hurok mentén
    med=np.array([ct[i][:2] for i in pl]);k0=np.median([max(sz[i][0],sz[i][1]) for i in pl]);cx=(med.min(0)+med.max(0))/2;hx=(med[:,0].max()-med[:,0].min())/2-(med[:,1].max()-med[:,1].min())/2
    def par(p):# hurokhely: a két félkör közti stadion mentén
      R=(med[:,1].max()-med[:,1].min())/2;x,y=p[0]-cx[0],p[1]-cx[1]
      if x>hx:return 2*hx+R*(math.atan2(y,x-hx)+math.pi/2)
      if x<-hx:return 4*hx+R*math.pi+R*((math.atan2(-y,-(x+hx)))+math.pi/2)
      return x+hx if y<0 else 2*hx+R*math.pi+hx-x
    pl.sort(key=lambda i:par(ct[i]));c=[ct[i][:2] for i in pl];N=len(pl);per=sum(np.linalg.norm(c[(i+1)%N]-c[i]) for i in range(N))
    ang=[math.atan2(*(c[(i+1)%N]-c[i-1])[::-1]) for i in range(N)];print(nm,N,'szem',round(per*Q,2),'m; osztás',round(per/N*Q,3),'max',round(max(np.linalg.norm(c[(i+1)%N]-c[i]) for i in range(N))*Q,2))
    G={('b',i):[] for i in range(N)};R=(med[:,1].max()-med[:,1].min())/2
    # kerekek: a két nagy (hajtó, vezető) és a futógörgők
    big=[i for i in range(len(P)) if P[i][1] in('steel_lt','truss') and abs(sz[i][0]-sz[i][1])<60 and sz[i][0]>700 and sz[i][0]<2.2*R];ax=[]
    for i in sorted(big,key=lambda i:-sz[i][0]):
      if not any(np.linalg.norm(ct[i][:2]-a[0])<a[1]*.75 for a in ax):ax.append((ct[i][:2],sz[i][0]/2))
    for j in range(len(ax)):G[('w',j)]=[]
    fix=[]
    for i,(v,m) in enumerate(P):
      p=ct[i][:2];d=[np.linalg.norm(p-q) for q in c];k=int(np.argmin(d));j=next((j for j,(q,r) in enumerate(ax) if np.linalg.norm(p-q)<r*.97 and max(sz[i][:2])<=2.02*r and (np.linalg.norm(p-q)<20 or m in('dark','truss') or m=='brass' and max(sz[i][:2])<250)),None)
      if j is not None and not(m in('truss','brass') and np.linalg.norm(p-ax[j][0])<20 and False):G[('w',j)].append(v)
      elif d[k]<480 and (m=='rust' and max(sz[i][:2])<k0*1.15 or m=='steel_lt' and max(sz[i][:2])<150):G[('b',k)].append(v)
      else:fix.append(v)
    print(' tengelyek',[(np.round(a*Q,2).tolist(),round(r*Q,2)) for a,r in ax],'álló',len(fix))
    def cut(vs,name):
      me=o0.data.copy();b=bmesh.new();b.from_mesh(me);b.verts.ensure_lookup_table();keep=np.zeros(len(b.verts),bool)
      for v in vs:keep[v]=True
      bmesh.ops.delete(b,geom=[b.verts[i] for i in np.nonzero(~keep)[0]],context='VERTS');b.to_mesh(me);b.free();me.name=name;return me
    fr=lambda x,y,a:M.Translation((x,y,0))@M.Rotation(a,4,'Z')
    dm=bpy.data.materials.get('steel') or o0.data.materials[0];zm=(co[:,2].min()+co[:,2].max())/2;zc=(bb[pl[0]][0][2]+bb[pl[0]][1][2])/2
    def disc(j):# küllős keréktárcsa: a modellből hiányzik
      p,r=ax[j];b=bmesh.new();q=M.Translation((p[0],p[1],zc))
      bmesh.ops.create_cone(b,cap_ends=True,segments=40,radius1=r*.9,radius2=r*.9,depth=W*.25,matrix=q);bmesh.ops.create_cone(b,cap_ends=True,segments=24,radius1=r*.3,radius2=r*.26,depth=W*.72,matrix=q)
      for k in range(6):a=k*math.tau/6;bmesh.ops.create_cube(b,size=1,matrix=q@M.Rotation(a,4,'Z')@M.Translation((r*.55,0,0))@M.Diagonal((r*.75,r*.16,W*.42,1)))
      me=bpy.data.meshes.new('tarcsa');b.to_mesh(me);b.free();me.materials.append(dm);return me
    base=cut(fix,nm+'_all');par_=[];
    for key,vs in G.items():
      if not vs:continue
      me=cut(vs,'%s_%s%d'%(nm,*key))
      MM=[me]+([disc(key[1])] if key[0]=='w' else [])
      for o,me in [(a,b) for a in O for b in MM]:
        q=bpy.data.objects.new(me.name,me);s.collection.objects.link(q);q.parent=o;q.rotation_mode='QUATERNION';q.scale=(1,1,1);pq=None
        for f in range(A,B+1):
          D=track(f)/Q
          if key[0]=='b':
            i=key[1];u=i+D/(per/N)*1;k=math.floor(u);t=u-k;a,b=k%N,(k+1)%N;p=c[a]*(1-t)+c[b]*t;da=(ang[b]-ang[a]+math.pi)%math.tau-math.pi;m=fr(p[0],p[1],ang[a]+da*t)@fr(c[i][0],c[i][1],ang[i]).inverted()
          else:p,r=ax[key[1]];m=M.Translation((p[0],p[1],0))@M.Rotation(D/r,4,'Z')@M.Translation((-p[0],-p[1],0))
          l,ro,_=m.decompose()
          if pq and ro.dot(pq)<0:ro.negate()
          pq=ro;q.location=l;q.rotation_quaternion=ro
          if B>A:q.keyframe_insert('location',frame=f);q.keyframe_insert('rotation_quaternion',frame=f)
    for o in O:o.data=base
