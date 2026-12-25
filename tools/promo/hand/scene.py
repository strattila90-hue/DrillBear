"""Blender (Cycles) jelenet: élethű kéz és ceruza; a papír csak árnyékot fog. A hegy az origóban, z a papír normálisa, cm=0,01 m helyett 1 egység = 1 cm."""
import bpy,numpy as np,math,os
from mathutils import Vector,Matrix
G=np.load(os.path.join(os.environ['OUT'],'grip.npz'))
def nt(m):
    m.use_nodes=True;t=m.node_tree;return t,t.nodes['Principled BSDF']
def build(W,H,cm_w,spp,rot,ctr=(0,0),tilt=(-.0,-.0,1)):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.use_adaptive_sampling=True;c.adaptive_threshold=.07
    sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.use_persistent_data=True
    # kéz
    me=bpy.data.meshes.new('k');me.from_pydata(G['P'].tolist(),[],[list(dict.fromkeys(map(int,f))) for f in G['F']]);uv=me.uv_layers.new(name='uv')
    for p in me.polygons:
        for j,l in enumerate(p.loop_indices):uv.data[l].uv=G['UV'][p.index][j]
    for p in me.polygons:p.use_smooth=True
    k=bpy.data.objects.new('k',me);sc.collection.objects.link(k);s=k.modifiers.new('s','SUBSURF');s.levels=s.render_levels=3
    # nyugalmi alak attribútumként: a bőr mintája az ujjakkal együtt mozog
    at=me.attributes.new('rest','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',G['P'].astype(np.float32).ravel())
    m=bpy.data.materials.new('bor');t,b=nt(m);N=t.nodes;L=t.links
    im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.environ['SKIN']);im.interpolation='Cubic'
    ra=N.new('ShaderNodeAttribute');ra.attribute_name='rest';ra=ra.outputs['Vector']
    def noise(sc_,det,rgh=.6):
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rgh;L.new(ra,n.inputs['Vector']);return n.outputs[0]
    hs=N.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.0;hs.inputs['Value'].default_value=.95;L.new(im.outputs[0],hs.inputs['Color'])
    # foltosság: pirosabb és sápadtabb részek
    r1=N.new('ShaderNodeValToRGB');r1.color_ramp.elements[0].position=.35;r1.color_ramp.elements[0].color=(1,.74,.66,1);r1.color_ramp.elements[1].position=.68;r1.color_ramp.elements[1].color=(1,1,.97,1);L.new(noise(.9,4),r1.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.8;L.new(hs.outputs[0],mx.inputs[6]);L.new(r1.outputs[0],mx.inputs[7]);L.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value=.28;b.inputs['Subsurface Radius'].default_value=(1,.32,.16);b.inputs['Subsurface Scale'].default_value=.35;b.inputs['Roughness'].default_value=.48;b.inputs['Specular IOR Level'].default_value=.4
    v=N.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=9;L.new(ra,v.inputs['Vector'])
    b1=N.new('ShaderNodeBump');b1.inputs['Strength'].default_value=.5;b1.inputs['Distance'].default_value=.02;L.new(v.outputs[0],b1.inputs['Height'])
    b2=N.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.6;b2.inputs['Distance'].default_value=.05;L.new(noise(3.2,6),b2.inputs['Height']);L.new(b1.outputs[0],b2.inputs['Normal']);L.new(b2.outputs[0],b.inputs['Normal']);me.materials.append(m)
    # erek a kézháton és az ízületek ráncai
    for nm in('BK','KN'):
        q=G[nm];q=np.pad(q,((0,0),(0,3-q.shape[1])));a_=me.attributes.new(nm,'FLOAT_VECTOR','POINT');a_.data.foreach_set('vector',q.astype(np.float32).ravel())
    def attr(nm):
        a_=N.new('ShaderNodeAttribute');a_.attribute_name=nm;x_=N.new('ShaderNodeSeparateXYZ');L.new(a_.outputs['Vector'],x_.inputs[0]);return a_.outputs['Vector'],x_.outputs
    def M_(op,a_,b_=0,c_=None):
        n=N.new('ShaderNodeMath');n.operation=op
        for i,q in enumerate((a_,b_) if c_ is None else (a_,b_,c_)):
            if isinstance(q,(int,float)):n.inputs[i].default_value=q
            else:L.new(q,n.inputs[i])
        return n.outputs[0]
    bk,bx=attr('BK');kn,kx=attr('KN')
    mpg=N.new('ShaderNodeMapping');mpg.inputs['Scale'].default_value=(.20,.52,0);L.new(bk,mpg.inputs[0]);ds_=N.new('ShaderNodeTexNoise');ds_.inputs['Scale'].default_value=.55;L.new(bk,ds_.inputs[0]);ad=N.new('ShaderNodeVectorMath');ad.operation='MULTIPLY_ADD';L.new(ds_.outputs[1],ad.inputs[0]);ad.inputs[1].default_value=(.9,.9,0);L.new(mpg.outputs[0],ad.inputs[2])
    ve=N.new('ShaderNodeTexVoronoi');ve.feature='DISTANCE_TO_EDGE';ve.inputs['Scale'].default_value=1;L.new(ad.outputs[0],ve.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHERSTEP';mr.inputs[1].default_value=0;mr.inputs[2].default_value=.085;mr.inputs[3].default_value=1;mr.inputs[4].default_value=0;L.new(ve.outputs[0],mr.inputs[0])
    ms=M_('MULTIPLY',M_('MAXIMUM',M_('MULTIPLY_ADD',bx[2],1.8,-.6),0),M_('MINIMUM',M_('MAXIMUM',M_('MULTIPLY_ADD',bx[0],-.4,3.6),0),1));vn=M_('MULTIPLY',M_('MINIMUM',ms,1),mr.outputs[0])
    vm=N.new('ShaderNodeMix');vm.data_type='RGBA';L.new(M_('MULTIPLY',vn,.13),vm.inputs[0]);L.new(mx.outputs[2],vm.inputs[6]);vm.inputs[7].default_value=(.30,.27,.30,1)
    # pirosabb ízületek, szeplők
    km=N.new('ShaderNodeMix');km.data_type='RGBA';km.blend_type='MULTIPLY';L.new(M_('MULTIPLY',kx[0],.55),km.inputs[0]);L.new(vm.outputs[2],km.inputs[6]);km.inputs[7].default_value=(1,.66,.58,1)
    fr=N.new('ShaderNodeMix');fr.data_type='RGBA';fr.blend_type='MULTIPLY';L.new(M_('MULTIPLY',M_('GREATER_THAN',noise(4.2,2),.69),.35),fr.inputs[0]);L.new(km.outputs[2],fr.inputs[6]);fr.inputs[7].default_value=(.62,.40,.27,1);L.new(fr.outputs[2],b.inputs['Base Color'])
    b3=N.new('ShaderNodeBump');b3.inputs['Strength'].default_value=.3;b3.inputs['Distance'].default_value=.12;L.new(vn,b3.inputs['Height']);L.new(b2.outputs[0],b3.inputs['Normal'])
    wa=M_('SINE',M_('ADD',M_('MULTIPLY',kx[1],19),M_('MULTIPLY',noise(1.6,3),13)));hg=M_('MULTIPLY',M_('POWER',M_('ABSOLUTE',wa),.45),kx[0]);b4=N.new('ShaderNodeBump');b4.inputs['Strength'].default_value=.75;b4.inputs['Distance'].default_value=.05;L.new(hg,b4.inputs['Height']);L.new(b3.outputs[0],b4.inputs['Normal']);L.new(b4.outputs[0],b.inputs['Normal'])
    pen=pencil(sc)
    # papír: árnyékfogó
    bpy.ops.mesh.primitive_plane_add(size=120);pl=bpy.context.object;pl.is_shadow_catcher=True;pm=bpy.data.materials.new('p');_,pb=nt(pm);pb.inputs['Base Color'].default_value=(.8,.7,.52,1);pb.inputs['Roughness'].default_value=.9;pl.data.materials.append(pm)
    def area(loc,sz,e,col,sh=True):
        l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=e;l.color=col;l.use_shadow=(sh);o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
    area((-26,30,42),17,30000,(1,.84,.62));area((40,-10,50),40,17000,(.75,.85,1),False)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.42,.34,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.sensor_fit='HORIZONTAL';cd.ortho_scale=cm_w;co=bpy.data.objects.new('c',cd);tl=Vector(tilt);co.location=Vector((ctr[0],ctr[1],0))+tl.normalized()*120;zc=tl.normalized();yc=(Vector((0,1,0))-zc*zc.y).normalized();xc=yc.cross(zc);co.rotation_euler=Matrix((xc,yc,zc)).transposed().to_euler();cd.clip_end=500;sc.collection.objects.link(co);sc.camera=co
    e=bpy.data.objects.new('kez',None);sc.collection.objects.link(e);k.parent=e;pen.parent=e;e.rotation_euler=(0,0,rot);return sc,me,pen,e
def mat(n,col,ro,**kw):
    m=bpy.data.materials.new(n);t,b=nt(m);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=ro
    for k,v in kw.items():b.inputs[k.replace('_',' ')].default_value=v
    return m,t,b
def pencil(sc,L=17.5,r=.36):
    """hatszögű, sárga lakkozott ceruza: grafit, faragott fakúp csipkés lakkszéllel, bádoggyűrű, radír"""
    import bmesh
    n=96;V=[];F=[];MI=[];hexr=lambda a:r*.93/max(math.cos((a+math.pi/6)%(math.pi/3)-math.pi/6),.88)
    tan=math.tan(math.radians(10.5));cut=[hexr(2*math.pi*i/n)/tan for i in range(n)]
    rings=[];
    def ring(f):
        rings.append(len(V))
        for i in range(n):
            a=2*math.pi*i/n;R_,z=f(i,a);V.append((R_*math.cos(a),R_*math.sin(a),z))
    ring(lambda i,a:(.012,0));ring(lambda i,a:(.03,.03));ring(lambda i,a:(.03+.075*1,.105/tan))
    for q in(.4,.7,1):ring(lambda i,a,q=q:((.105+(hexr(a)-.105)*q),(.105+(hexr(a)-.105)*q)/tan))
    ring(lambda i,a:(hexr(a)+.012,cut[i]+.012))
    for z in(3,6,9,12,L):ring(lambda i,a,z=z:(hexr(a)+.012,z))
    for j,(z,x) in enumerate([(L,.375),(L+.12,.375),(L+.18,.35),(L+.24,.375),(L+.8,.375),(L+.86,.35),(L+.92,.375),(L+1.1,.375),(L+1.1,.34),(L+1.85,.34),(L+2,.28),(L+2.03,.02)]):ring(lambda i,a,z=z,x=x:(x,z))
    ms=[0,0,1,1,1,2]+[2]*5+[3]*8+[4]*4
    for a in range(len(rings)-1):
        for i in range(n):F.append((rings[a]+i,rings[a]+(i+1)%n,rings[a+1]+(i+1)%n,rings[a+1]+i));MI.append(ms[a])
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);o=bpy.data.objects.new('ceruza',me);sc.collection.objects.link(o)
    g,_,_=mat('grafit',(.035,.035,.04),.38,Metallic=.5);f,t,b=mat('fa',(.62,.36,.17),.7);l,_,_=mat('lakk',(.80,.33,.012),.25,Coat_Weight=.6);bd,_,_=mat('badog',(.75,.66,.45),.28,Metallic=1.);rd,_,_=mat('radir',(.62,.18,.15),.8)
    wv=t.nodes.new('ShaderNodeTexNoise');mp=t.nodes.new('ShaderNodeMapping');tc=t.nodes.new('ShaderNodeTexCoord');mp.inputs['Scale'].default_value=(9,9,.7);wv.inputs['Scale'].default_value=2;t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],wv.inputs[0]);rr=t.nodes.new('ShaderNodeValToRGB');rr.color_ramp.elements[0].color=(.42,.21,.09,1);rr.color_ramp.elements[1].color=(.78,.52,.28,1);t.links.new(wv.outputs[0],rr.inputs[0]);t.links.new(rr.outputs[0],b.inputs['Base Color'])
    for m in(g,f,l,bd,rd):me.materials.append(m)
    for p,i in zip(me.polygons,MI):p.material_index=i;p.use_smooth=True
    md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(24);return o
ds=G['ds']
def pose(me,pen,dx,dy):
    """a rácspontok közt kétszeresen lineáris; dx,dy a kéz saját tengelyein, cm"""
    f=lambda v:(lambda u:(min(3,int(u)),u-min(3,int(u))))((min(max(v,ds[0]),ds[-1])-ds[0])/(ds[1]-ds[0]));(i,a),(j,b)=f(dx),f(dy);P=0;D=0
    for u,wu in((i,1-a),(i+1,a)):
        for v,wv in((j,1-b),(j+1,b)):P=P+wu*wv*G['GP'][u*5+v];D=D+wu*wv*G['GD'][u*5+v]
    me.vertices.foreach_set('co',P.astype(np.float32).ravel());me.update();x=min(max(dx,ds[0]),ds[-1]);y=min(max(dy,ds[0]),ds[-1]);pen.location=(x,y,0);pen.rotation_mode='QUATERNION';pen.rotation_quaternion=Vector(D).to_track_quat('Z','Y')
