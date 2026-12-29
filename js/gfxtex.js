/* Drill Up – PixiJS textúra-nyilvántartás és betöltő (3–4. lépés).
   Minden kulcshoz előbb helyettesítő textúra tartozik; a GTX.load() megpróbálja betölteni az assets/gfx/ alatti végleges
   @2x PNG-t, és ha megvan, kicseréli (GTX.ver nő -> a rajzoló a következő képkockán átveszi). Hiányzó fájl: marad a helyettesítő.
   Kőzetrétegek helyettesítője: a Canvas2D ugyanazon csempéje (texP: klasszikus vagy Dioráma), így a két út képe egyezik.
   Procedurális helyettesítők (szürke, tintázható, varrat nélküli): wall (vágott fal), cave (barlangfal), vein (érc), noise (zaj).
   Bejegyzés: {tex, real, ppm (végleges: képpont/méter), src (helyettesítő forrása), tw (helyettesítő csempe világméretben)} */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxtex');
const D=W.GWDATA;
// determinisztikus hash-zaj (0..1)
const hh=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
// csempézhető értékzaj (periódus p cella), simított bilineáris
const vn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=(a)=>((a%p)+p)%p;
 const a=hh(m(i),m(j),s),b=hh(m(i+1),m(j),s),c=hh(m(i),m(j+1),s),d=hh(m(i+1),m(j+1),s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,p,s)=>vn(x,y,p,s)*.6+vn(x*2,y*2,p*2,s+1)*.3+vn(x*4,y*4,p*4,s+2)*.1;
const GTX={
 T:{},LA:[],ver:0,loading:0,P:null,
 // procedurális helyettesítő képek (vászon); egyszer készülnek
 canvas(k){const d=W.document;if(!d||!d.createElement)return null;const sz=D.PH[k],w=sz[0],h=sz[1],c=d.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext&&c.getContext('2d');if(!g||!g.createImageData)return c;const im=g.createImageData(w,h),p=im.data,S=D.PH_SEED;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;let r=128,gg=128,b=128,a=255;
   if(k==='noise'){r=fbm(x/w*8,y/h*8,8,S)*255;gg=fbm(x/w*8+3.7,y/h*8+1.3,8,S+9)*255;b=fbm(x/w*4,y/h*4,4,S+17)*255}
   else if(k==='cave'){const n=fbm(x/w*6,y/h*6,6,S+31),q=hh(x,y,S+5)>.985?60:0;r=gg=b=Math.min(255,70+n*120+q)}
   else if(k==='wall'){// x: 0 = a járat felőli (tömörödött, sötétebb) oldal -> kifelé elhalványul; y: vízszintes fúrónyomok
    const u=x/(w-1),sc=.5+.5*Math.sin(y/h*Math.PI*2*16+fbm(0,y/h*4,4,S+41)*6),n=fbm(x/w*4,y/h*8,4,S+43);
    r=gg=b=Math.min(255,90+sc*40+n*60);a=Math.round(255*Math.pow(1-u,1.6))}
   else if(k==='vein'){// x: az ér hossza mentén csempézhető; y: keresztmetszet. Érces kép: elágazó erecskék (fehér, tintázva = ásványszín),
    // köztük sötét meddő kőzet; csillogó fémszemcsék. A szél felé elvékonyodik és átlátszó lesz.
    const v=Math.abs(y/(h-1)*2-1),n=fbm(x/w*4,y/h*2,4,S+53),m=fbm(x/w*8+1.7,y/h*4,8,S+61),vl=1-Math.min(1,Math.abs(m-.5)*7),sp=hh(x,y,S+59)>.955?1:0,
     core=Math.max(0,1-Math.pow(v,1.2)),ore=Math.max(vl*core,core*core*.55);
    r=gg=b=Math.min(255,Math.round(55+ore*200+sp*90));a=Math.round(255*Math.min(1,core*(.35+.65*Math.max(ore,n*.5))+sp*core))}
   p[o]=r;p[o+1]=gg;p[o+2]=b;p[o+3]=a}
  g.putImageData(im,0,0);return c},
 /* v8.20: foltos tónus (GWDATA.MACRO): fekete csempe, az átlátszatlansága lassú, varrat nélküli zaj */
 macro(){const d=W.document,m=D.MACRO,n=m.PX;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=n;const g=c.getContext&&c.getContext('2d');if(!g||!g.createImageData)return null;
  const im=g.createImageData(n,n),p=im.data;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=fbm(x/n*4,y/n*4,4,D.PH_SEED+71),o=(y*n+x)*4;p[o]=p[o+1]=p[o+2]=0;p[o+3]=Math.round(255*m.A*Math.min(1,Math.max(0,v*1.8-.4)))}g.putImageData(im,0,0);return c},
 mk(P,src,rep){const t=P.Texture.from(src);if(rep&&t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return t},
 init(P){GTX.P=P;for(const k in D.FILES){if(GTX.T[k])continue;const c=GTX.canvas(k);GTX.T[k]={tex:c?GTX.mk(P,c,true):P.Texture.WHITE,real:false,ppm:0,src:c,tw:0}}
  for(let i=0;i<D.LAYER_FILES.length;i++){if(!GTX.T['L'+i])GTX.T['L'+i]={tex:null,real:false,ppm:0,src:null,tw:0};GTX.LA[i]=GTX.T['L'+i]}return GTX},
 get(k){return GTX.T[k]||null},
 // kőzetréteg helyettesítője a Canvas2D csempéből ({c,dp}); csak forrásváltáskor (téma, felbontás) készül új textúra
 layer(li,t){const e=GTX.LA[li];if(!e||e.real||!t||!t.c)return e;if(e.src!==t.c){const P=GTX.P;if(e.tex&&e.tex.destroy){try{e.tex.destroy(false)}catch(err){}}
   e.tex=GTX.mk(P,t.c,false);e.src=t.c;e.tw=(t.c.width||320)/(t.dp||1);GTX.ver++}return e},
 // a vágott fal képe a teljes kőoszlop (két szakadozott széllel); a sáv a jobb felét használja: x = 0 a járat felőli oldal,
 // kifelé a szakadozott perem (a bal falon a π-forgatás tükrözi). Egyszer, betöltéskor.
 half(k,im){const d=W.document;if(k!=='wall'||!D.WALL_HALF||!d||!d.createElement||!(im.width>1))return im;const hw=(im.width/2)|0,c=d.createElement('canvas');
  c.width=im.width-hw;c.height=im.height;const g=c.getContext&&c.getContext('2d');if(!g)return im;g.drawImage(im,-hw,0);return c},
 // a végleges képek betöltése; ami nincs meg (404 / hálózat), annál a helyettesítő marad
 load(){const d=W.document,P=GTX.P;if(!P||typeof W.Image!=='function'||GTX.loading)return 0;let n=0;
  const one=(k,f,rep)=>{const im=new W.Image();n++;GTX.loading++;
   im.onload=()=>{GTX.loading--;try{const e=GTX.T[k],t=P.Texture.from(GTX.half(k,im));if(rep&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;e.tex=t;e.real=true;e.ppm=D.PPM;e.src=null;GTX.ver++}catch(err){}};
   im.onerror=()=>{GTX.loading--};im.src=D.DIR+f};
  for(let i=0;i<D.LAYER_FILES.length;i++)one('L'+i,D.LAYER_FILES[i],false);
  for(const k in D.FILES)one(k,D.FILES[k],true);return n}
};
GTX.hh=hh;GTX.vn=vn;
W.GTX=GTX;
})(typeof window!=='undefined'?window:globalThis);
