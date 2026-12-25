/* DrillBear – a főmenü fúrófejének 3D-s rajza (WebGL): a logó gépének rajzolt stílusában: sötét körvonal, lépcsős árnyékolás,
   kopott, rozsdás acél, narancs fogak, sárga-fekete csík, izzó hegy. Két menet: előbb a normál mentén felfújt sötét háló (K = körvonal vastagsága, d), rá a színes. A háló: core/mesh/drillmesh.js,
   az adatok: data/mmdrill.js (GL). Egyetlen vászon él végig (MMGL.cv), a menü minden kirajzolásakor visszakerül a helyére (js/mmdrill.js paint).
   Ha nincs WebGL vagy elvész a kapcsolat, a sík rajz (render/mmdrill.js) marad. Képkockánként nincs foglalás. */
(function(W){'use strict';
const D=W.MMDDATA,M=D&&D.GL;if(!D||!M)return;
const VS=`attribute vec3 p,q,e;uniform vec4 V;uniform vec2 T;uniform float A,K;varying vec3 N,O,E;varying float h;
void main(){float a=e.y>.5?A:0.,c=cos(a),s=sin(a);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 P=R*p,m=R*q;O=p;E=e;h=P.y;
N=vec3(m.x,m.y*T.x+m.z*T.y,-m.y*T.y+m.z*T.x);vec3 Q=vec3(P.x,P.y*T.x+P.z*T.y,-P.y*T.y+P.z*T.x);Q.xy+=N.xy*K;gl_Position=vec4(Q.x*V.x,1.-(Q.y+V.z)*V.y,-Q.z*.01+K*.022,1.);}`;
// lépcsős fény (st), anyagszín (f), rozsdafoltok (r), figyelmeztető csík a fej alján
const FS=`precision highp float;varying vec3 N,O,E;varying float h;uniform float H,Yt,Yb,K;uniform vec4 S;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N);if(n.z<0.)n=normalize(vec3(n.xy,.02));if(K>0.){gl_FragColor=vec4(.055,.035,.02,1.);return;}
float m=E.x,a=atan(O.z,O.x),l=dot(n,normalize(vec3(-.55,-.45,.62))),R=length(O.xz);
vec3 f=vec3(.66,.67,.69);if(m>.5&&m<1.5)f=vec3(.92,.91,.87);else if(m>1.5&&m<2.5)f=vec3(.93,.36,.12);else if(m>2.5&&m<3.5)f=vec3(.80,.80,.79);else if(m>3.5&&m<4.5)f=vec3(.50,.49,.48);else if(m>4.5)f=vec3(.10,.09,.08);
float g=ns(vec2(a*5.,O.y*.55))*.6+ns(vec2(a*14.,O.y*1.7))*.4,sc=ns(vec2(a*2.,O.y*7.));
float st=smoothstep(-.06,.0,l)*.34+smoothstep(.40,.46,l)*.30+smoothstep(.80,.84,l)*.36;vec3 c=f*(.42+.78*st);
c+=vec3(.55,.30,.10)*.55*smoothstep(.80,.86,n.x)*step(l,.4);
if(m<1.5||m>2.5&&m<4.5){float r=smoothstep(.655,.69,g);c=mix(c,vec3(.42,.19,.07)*(.55+.7*st),r*.85);c*=1.-.16*smoothstep(.62,.66,sc);}
if(m>3.5&&m<4.5&&R>34.&&O.y>11.6){float z=fract(a*5.1+O.y*.16);c=mix(vec3(.07,.06,.05),vec3(.95,.66,.10),smoothstep(.48,.52,z))*(.45+.7*st)*(1.-.5*smoothstep(.56,.62,g));}
c*=mix(1.,E.z,.55);c*=1.-.4*exp(-max(0.,h-Yt)*.35)*step(Yt-.2,h);
float w=max(.05,H*1.05),k=clamp((clamp((h-Yt)/(Yb-Yt),0.,1.)-1.+w)/w,0.,1.);k=E.y>.5?k*k:0.;c=mix(c,S.rgb,S.a);c+=mix(vec3(.75,.12,0.),vec3(1.5,.75,.15),k)*k*1.1;gl_FragColor=vec4(min(c,vec3(1.)),1.);}`;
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
   for(const k of['p','q','e'])L[k]=gl.getAttribLocation(P1,k);for(const k of['V','T','A','H','Yt','Yb','K','S'])U[k]=gl.getUniformLocation(P1,k);L.g=gl.getAttribLocation(P2,'p');U.gV=gl.getUniformLocation(P2,'V');U.gG=gl.getUniformLocation(P2,'G');
   if(!MMGL.cv){c.id='m3dr';c.setAttribute('aria-hidden','true');c.addEventListener('webglcontextlost',e=>{e.preventDefault();MMGL.on=false;MMGL.bad=true});c.addEventListener('webglcontextrestored',()=>{MMGL.bad=false});MMGL.cv=c}
   MMGL.bad=false;MMGL.on=true;return true}catch(e){return false}},
 // w,h: a vászon mérete (px), s: px/egység, ph: elfordulás (rad), heat: 0…1, t: idő (s)
 draw(w,h,s,ph,heat,t){const c=MMGL.cv;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const vx=2*s/w,vy=2*s/h;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P1);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I);
  gl.enableVertexAttribArray(L.p);gl.vertexAttribPointer(L.p,3,gl.FLOAT,false,36,0);gl.enableVertexAttribArray(L.q);gl.vertexAttribPointer(L.q,3,gl.FLOAT,false,36,12);gl.enableVertexAttribArray(L.e);gl.vertexAttribPointer(L.e,3,gl.FLOAT,false,36,24);
  gl.uniform4f(U.V,vx,vy,D.SHAFT,0);gl.uniform2f(U.T,Math.cos(M.TILT),Math.sin(M.TILT));gl.uniform1f(U.A,ph);{const q=D.SIL&&D.SIL.RGB;gl.uniform4f(U.S,q?q[0]:0,q?q[1]:0,q?q[2]:0,q?1:0)}/* v7.68: sziluett a szem előtt */gl.uniform1f(U.H,heat);gl.uniform1f(U.Yt,D.CONE.Y);gl.uniform1f(U.Yb,M.Y1+2);if(!D.SIL){gl.uniform1f(U.K,M.LINE);gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_SHORT,0)}/* sziluetthez nem kell körvonal: sima az él */gl.uniform1f(U.K,0.);gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_SHORT,0);
  gl.useProgram(P2);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disableVertexAttribArray(L.q);gl.disableVertexAttribArray(L.e);gl.bindBuffer(gl.ARRAY_BUFFER,Q);gl.enableVertexAttribArray(L.g);gl.vertexAttribPointer(L.g,2,gl.FLOAT,false,8,0);
  gl.uniform4f(U.gV,vx,vy,D.SHAFT,0);gl.uniform3f(U.gG,6+heat*26+Math.sin(t*5)*.5,M.Y1+1,Math.min(1,.3+heat*.6));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
};
W.MMGL=MMGL;
})(typeof window!=='undefined'?window:globalThis);
