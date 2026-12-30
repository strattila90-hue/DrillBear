from lib import *
s=init(spp=36,exp=.3);M=root()
W=s.world;W.use_nodes=True;t=W.node_tree;b=next(x for x in t.nodes if x.type=='BACKGROUND')
g=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');t.links.new(g.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[2],r.inputs[0]);t.links.new(r.outputs[0],b.inputs[0])
R=r.color_ramp;R.elements[0].position=0;R.elements[0].color=(1,.36,.1,1);R.elements[1].position=.6;R.elements[1].color=(.012,.03,.075,1)
for p,c in((.05,(.75,.3,.13,1)),(.13,(.25,.17,.16,1)),(.28,(.05,.075,.13,1))):e=R.elements.new(p);e.color=c
b.inputs[1].default_value=.8
gr=rocky((.055,.045,.038),.25,.5);terrain(500,500,260,lambda x,y:.5*noise.noise(V((x*.08,y*.08,0)))*min(1,max(0,(math.hypot(x,y)-9)/12))+.05*noise.noise(V((x*.9,y*.9,2)))-.02+max(0,(y-60))**1.0*.0,gr)
mt=rocky((.03,.032,.04),.02,1)
terrain(1600,260,300,lambda x,y:-20+130*max(0,1-abs(y-620)/130)*(0.35+1.1*noise.fractal(V((x*.006,y*.006,3)),1,2,6)+.3),mt,(0,620,0))
sun=light('SUN',(0,0,0),None,4,(1,.55,.28),.02);sun.rotation_euler=(V((-.25,-1,-.075))).to_track_quat('-Z','Y').to_euler()
d,_=mat('cloth',(.05,.045,.04),.9);d2,_=mat('cl2',(.09,.08,.07),.9)
man((9.9,-6.6,0),1.8,math.radians(125),d);man((10.75,-6.75,0),1.68,math.radians(118),d2,False,True)
fog((400,300,14),(0,60,6.4),.011,(1,.9,.8),.72)
light('SPOT',(4.6,0,5.8),(30,-6,0),9000,(1,.75,.45),.1,34,.4);light('POINT',(1,-3.2,3),None,60,(1,.6,.3),.3);light('POINT',(-5,-3.2,2.2),None,60,(1,.6,.3),.3)
cam((15,-20,1.5),(1.5,2,4.6),30);go('dawn.png',14)
