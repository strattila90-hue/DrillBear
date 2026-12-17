/* Drill Up – folyadék-shader a PixiJS föld alatti réteghez (3–4. lépés): tó (víz), pokol-barlang (láva), külső mag (folyó fém).
   Egy közös zajtextúra (fx_noise) két, egymással szemben úszó mintavétele torzít és fényt ad. A minta a VILÁGHOZ rögzített
   (méterben számol: uOrigin = a világ (0 m, 0 m) pontja képpontban, uPPM = képpont / méter), így görgetéskor és nagyításkor
   nem csúszik. uMode 0: a szín a shaderből (felszín -> mélység színátmenet, csillogás, izzás); uMode 1: a bemeneti kép torzítása + izzás.
   Nyugodt kép: a hívó nem lépteti az időt (GWDATA.CALM_RATE = 0) – a kép áll. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxfluid');
const D=W.GWDATA;
const FRAG=`precision highp float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform sampler2D uNoise;
uniform vec4 inputSize;
uniform vec4 outputFrame;
uniform vec2 uOrigin;
uniform float uPPM;
uniform float uTime;
uniform float uScale;
uniform float uAmp;
uniform float uSpeed;
uniform float uGlow;
uniform float uMode;
uniform float uTop;
uniform float uDepth;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uHi;
uniform vec2 uA;
void main(){
 vec2 scr=vTextureCoord*inputSize.xy+outputFrame.xy;
 vec2 wm=(scr-uOrigin)/max(uPPM,1e-6);
 vec2 q=wm/max(uScale,1e-3);
 float t=uTime*uSpeed;
 vec4 n1=texture2D(uNoise,q+vec2(t,t*.6));
 vec4 n2=texture2D(uNoise,q*1.7-vec2(t*.8,-t*.5));
 vec2 off=(vec2(n1.r,n2.g)-.5)*2.0*uAmp;
 vec4 src=texture2D(uSampler,clamp(vTextureCoord+off*inputSize.zw,vec2(0.),inputSize.xy*inputSize.zw));
 float n=(n1.b+n2.r)*.5;
 if(uMode<.5){
  float a=texture2D(uSampler,vTextureCoord).a;
  float v=clamp((wm.y-uTop)/max(uDepth,1e-3),0.,1.);
  vec3 c=mix(uC0,uC1,v);
  float caus=smoothstep(.55,.8,n)*(1.-v);
  float rim=1.-smoothstep(0.,.05,v);
  c=mix(c,uHi,clamp(caus*.55+rim*.45,0.,1.));
  c+=uHi*uGlow*smoothstep(.4,.9,n)*.6;
  float al=mix(uA.x,uA.y,v)*a;
  gl_FragColor=vec4(clamp(c,0.,1.)*al,al);
 }else{
  vec3 c=src.rgb+uHi*uGlow*smoothstep(.45,.95,n)*src.a;
  gl_FragColor=vec4(clamp(c,0.,1.),src.a);
 }
}`;
const rgb=(h,o)=>{const v=parseInt(String(h).slice(1),16)||0;o[0]=(v>>16&255)/255;o[1]=(v>>8&255)/255;o[2]=(v&255)/255;return o};
const GFL={
 FRAG,
 // új szűrő egy folyadékfajtához (csak barlang vagy réteg létrehozásakor, nem képkockánként)
 make(P,kind,noise){const F=D.FLUID[kind]||D.FLUID.water,u={uNoise:noise,uOrigin:new Float32Array(2),uPPM:1,uTime:0,uScale:F.scale,uAmp:F.amp,uSpeed:F.speed,uGlow:F.glow,uMode:F.mode,
   uTop:0,uDepth:1,uC0:rgb(F.c0||'#000000',new Float32Array(3)),uC1:rgb(F.c1||'#000000',new Float32Array(3)),uHi:rgb(F.hi||'#ffffff',new Float32Array(3)),uA:new Float32Array([F.a0||1,F.a1||1])};
  const f=new P.Filter(undefined,FRAG,u);f.padding=0;f.resolution=1;f.kind=kind;return f},
 // képkockánkénti frissítés: csak számok a meglévő tömbökbe
 set(f,ox,oy,ppm,t,top,depth,noise){const u=f.uniforms;u.uOrigin[0]=ox;u.uOrigin[1]=oy;u.uPPM=ppm;u.uTime=t;u.uTop=top;u.uDepth=depth;if(noise&&u.uNoise!==noise)u.uNoise=noise}
};
W.GFL=GFL;
})(typeof window!=='undefined'?window:globalThis);
