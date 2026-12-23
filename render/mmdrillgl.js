/* DrillBear – a főmenü fúrófejének 3D-s rajza (WebGL): csiszolt acél csigamenet, keményfém lapkák, szálcsiszolt bronz fej, izzó hegy. A háló: core/mesh/drillmesh.js,
   az adatok: data/mmdrill.js (GL). Egyetlen vászon él végig (MMGL.cv), a menü minden kirajzolásakor visszakerül a helyére (js/mmdrill.js paint).
   Ha nincs WebGL vagy elvész a kapcsolat, a sík rajz (render/mmdrill.js) marad. Képkockánként nincs foglalás. */
(function(W){'use strict';
const D=W.MMDDATA,M=D&&D.GL;if(!D||!M)return;
const VS=`attribute vec3 p,q,e;uniform vec4 V;uniform vec2 T;uniform float A;varying vec3 N,O,E;varying float h;
void main(){float a=e.y>.5?A:0.,c=cos(a),s=sin(a);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 P=R*p,m=R*q;O=p;E=e;h=P.y;
N=vec3(m.x,m.y*T.x+m.z*T.y,-m.y*T.y+m.z*T.x);vec3 Q=vec3(P.x,P.y*T.x+P.z*T.y,-P.y*T.y+P.z*T.x);gl_Position=vec4(Q.x*V.x,1.-(Q.y+V.z)*V.y,-Q.z*.01,1.);}`;
// a tükröződő környezet: nagy lámpa balról, keskeny peremfény jobbról, meleg és hideg él hátulról, alul a láva fénye
const FS=`precision highp float;varying vec3 N,O,E;varying float h;uniform float H,Yt,Yb;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float bx(float x,float c,float w,float s){return smoothstep(c-w-s,c-w,x)*(1.-smoothstep(c+w,c+w+s,x));}
vec3 env(vec3 r,float s){float az=atan(r.x,r.z),el=-r.y,k=smoothstep(-1.,-.5,el);vec3 c=mix(vec3(.10,.10,.11),vec3(.34,.36,.41),smoothstep(-.5,.9,el));
c+=vec3(1.,.97,.92)*2.9*bx(az,-.80,.30,.25+s)*(.35+.65*k);c+=vec3(.75,.86,1.)*1.5*bx(az,.62,.09,.12+s)*(.4+.6*k);
c+=vec3(1.,.62,.3)*1.5*bx(az,1.75,.22,.3+s);c+=vec3(.6,.75,1.)*.55*bx(az,-2.1,.25,.35+s);return c+vec3(1.,.36,.08)*(.35+H*1.2)*smoothstep(.25,1.,-el);}
void main(){vec3 n=normalize(N);if(n.z<0.)n=normalize(vec3(n.xy,.02));float m=E.x,a=atan(O.z,O.x),br=ns(vec2(a*3.,O.y*9.))-.5,gr=ns(vec2(O.y*2.3+a*6.,length(O.xz)*1.6))-.5,ro=.10;vec3 f=vec3(.60,.63,.67);bool bz=m>3.5&&m<4.5;
if(m>.5&&m<1.5){f=vec3(.86,.88,.90);ro=.04;}else if(m>1.5&&m<2.5){f=vec3(1.,.74,.36);ro=.05;}else if(m>2.5&&m<3.5){f=vec3(.74,.77,.81);ro=.08;}else if(bz){f=vec3(.93,.64,.30);ro=.16;}else if(m>4.5){f=vec3(.12,.11,.10);ro=.4;}
n=normalize(n+vec3(gr*.03,br*(m>3.5?.10:.05),0.));vec3 r=reflect(vec3(0.,0.,-1.),n);float az=atan(r.x,r.z);vec3 c;
if(bz){vec3 q=r;if(abs(n.y)<.6)q=vec3(sin(az*.62),r.y,cos(az*.62));c=mix(env(q,.55),vec3(1.05,1.,.9)*smoothstep(2.3,0.,abs(az+.35)),.55);}else c=env(r,ro);
c*=mix(f,vec3(1.),pow(1.-clamp(n.z,0.,1.),5.)*.6);c+=f*(.05+.13*max(0.,dot(n,normalize(vec3(-.5,-.6,.6)))));c*=E.z*(.93+gr*.22);c*=1.-.45*exp(-max(0.,h-Yt)*.35)*step(Yt-.2,h);
float w=max(.05,H*1.05),k=clamp((clamp((h-Yt)/(Yb-Yt),0.,1.)-1.+w)/w,0.,1.);k=E.y>.5?k*k:0.;c+=mix(vec3(.75,.06,0.),mix(vec3(1.5,.45,.05),vec3(2.,1.6,.9),k),k)*k*1.25;
c=c*(1.+c*.12)/(1.+c*.55);gl_FragColor=vec4(pow(c,vec3(.8)),1.);}`;
// fénykör a hegynél: a háttérhez hozzáadódó fény
const GV='attribute vec2 p;uniform vec4 V;uniform vec3 G;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*G.x*V.x,1.-(G.y+p.y*G.x+V.z)*V.y,0.,1.);}',
 GF='precision highp float;varying vec2 u;uniform vec3 G;void main(){float d=clamp(1.-length(u),0.,1.);gl_FragColor=vec4((vec3(1.,.42,.08)*d*d+vec3(1.,.8,.5)*pow(d,6.))*G.z,0.);}';
let gl=null,P1=null,P2=null,B=null,I=null,Q=null,cnt=0;const U={},L={};
const MMGL={cv:null,bad:false,on:false,
 prog(v,f){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(gl.getShaderParameter(o,gl.COMPILE_STATUS)!==true)return null;gl.attachShader(p,o)}gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)===true?p:null},
 // egyszer: vászon, árnyalók, háló; hamis, ha a gép nem tudja
 init(){if(MMGL.on)return true;if(MMGL.bad)return false;MMGL.bad=true;try{if(!W.DMESH||typeof document==='undefined')return false;const c=MMGL.cv||document.createElement('canvas');gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
   if(!gl||typeof gl.createProgram!=='function'||gl.isContextLost&&gl.isContextLost()===true)return false;P1=MMGL.prog(VS,FS);P2=P1&&MMGL.prog(GV,GF);if(!P1||!P2)return false;const m=MMGL.mesh||(MMGL.mesh=DMESH.build(D));
   B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);I=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);cnt=m.i.length;
   Q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,Q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   for(const k of['p','q','e'])L[k]=gl.getAttribLocation(P1,k);for(const k of['V','T','A','H','Yt','Yb'])U[k]=gl.getUniformLocation(P1,k);L.g=gl.getAttribLocation(P2,'p');U.gV=gl.getUniformLocation(P2,'V');U.gG=gl.getUniformLocation(P2,'G');
   if(!MMGL.cv){c.id='m3dr';c.setAttribute('aria-hidden','true');c.addEventListener('webglcontextlost',e=>{e.preventDefault();MMGL.on=false;MMGL.bad=true});c.addEventListener('webglcontextrestored',()=>{MMGL.bad=false});MMGL.cv=c}
   MMGL.bad=false;MMGL.on=true;return true}catch(e){return false}},
 // w,h: a vászon mérete (px), s: px/egység, ph: elfordulás (rad), heat: 0…1, t: idő (s)
 draw(w,h,s,ph,heat,t){const c=MMGL.cv;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const vx=2*s/w,vy=2*s/h;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P1);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I);
  gl.enableVertexAttribArray(L.p);gl.vertexAttribPointer(L.p,3,gl.FLOAT,false,36,0);gl.enableVertexAttribArray(L.q);gl.vertexAttribPointer(L.q,3,gl.FLOAT,false,36,12);gl.enableVertexAttribArray(L.e);gl.vertexAttribPointer(L.e,3,gl.FLOAT,false,36,24);
  gl.uniform4f(U.V,vx,vy,D.SHAFT,0);gl.uniform2f(U.T,Math.cos(M.TILT),Math.sin(M.TILT));gl.uniform1f(U.A,ph);gl.uniform1f(U.H,heat);gl.uniform1f(U.Yt,D.CONE.Y);gl.uniform1f(U.Yb,M.Y1+2);gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_SHORT,0);
  gl.useProgram(P2);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disableVertexAttribArray(L.q);gl.disableVertexAttribArray(L.e);gl.bindBuffer(gl.ARRAY_BUFFER,Q);gl.enableVertexAttribArray(L.g);gl.vertexAttribPointer(L.g,2,gl.FLOAT,false,8,0);
  gl.uniform4f(U.gV,vx,vy,D.SHAFT,0);gl.uniform3f(U.gG,6+heat*26+Math.sin(t*5)*.5,M.Y1+1,Math.min(1,.3+heat*.6));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
};
W.MMGL=MMGL;
})(typeof window!=='undefined'?window:globalThis);
