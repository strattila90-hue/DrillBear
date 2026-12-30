/* render/bpmach.js – v8.11: a Műhelyben a teljes gép képe (BPM). Nem tárolt kép: a játék mostani modelljéből sül (JTN.iso felvétele), ezért minden szintet,
   festést magától követ. Ugyanebből készül a tervrajz vonalas mása is, amelyet az átfutó röntgensáv mutat (mozgás: ui/screens/blueprint.css, csak CSS).
   Csak változáskor sül, nem képkockánként. WebGL nélkül a js/bpdraw.js sík rajza marad. Számok: data/bpmach.js, helyek: data/workshop.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bpmach');
const D=W.BPMDATA,w=()=>W.WSDATA,mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
let key='',ac=0,t0=0,open=false;
const M={pic:null,line:null,n:0,err:'',
 k(){return W.D2G?D2G.k():''},
 stale(){return M.k()!==key},
 // igaz, ha van kész kép; változáskor újrasüti
 sync(){if(typeof document==='undefined'||!W.D2G||!W.DEPOT2)return false;const J=W.JTN,k=M.k();if(k===key&&M.pic)return true;if(!J||!J.iso||!J.isoOk||!J.isoOk())return!!M.pic;
  try{if(M.bake(J)){key=k;M.n++}}catch(e){M.err=e.message||String(e)}return!!M.pic},
 bake(J){const d=w(),P=D.PPM,q=W.JTDATA.SRC,R=W.DEPOT2.RIG,B=R.BOX,t=mk(Math.ceil((q[2]-q[0])*R.K)+8,Math.ceil((q[3]-q[1])*R.K)+8),T=W.TBM,ms=T&&T.mast,
   dy=T&&Number.isFinite(T.LIFT)?T.LIFT:d.LIFT;// a felvételen a futómű alja áll helyben, a szerkezeti rajzon a test: a kiereszkedés a különbség
  if(ms)T.mast=function(x,o){const u=T.cu;T.cu=u*.7;try{ms.call(T,x,o)}finally{T.cu=u}};// rövidebbre tolt árboc: a teteje is a képen van
  try{if(!J.iso(t,R.K,[t.width/2,t.height/2],W.mach||mach,W.OUTL||OUTL))return false}finally{if(ms)T.mast=ms}
  const s=J.S.s,W0=Math.round((d.X1-d.X0)*P),H0=Math.round((d.Y1-d.Y0)*P),c=mk(W0,H0),x=c.getContext('2d');if(!x)return false;
  x.drawImage(J.cv,B[0]*s+J.S.ox,B[1]*s+J.S.oy,(B[2]-B[0])*s,(B[3]-B[1])*s,(B[0]-d.X0)*P,(B[1]+dy-d.Y0)*P,(B[2]-B[0])*P,(B[3]-B[1])*P);
  const X=a=>(a-d.X0)*P,Y=b=>(b+dy-d.Y0)*P,Q=R.SMOKE;for(let i=0;i<6;i+=3)x.clearRect(X(Q[i]),0,(Q[i+1]-Q[i])*P,Math.max(0,Y(Q[i+2])));
  // a festett talajárnyék lefelé eltűnik (a gép a tervlapon áll)
  const y0=Math.max(0,Math.round(Y(R.SHADE[0]))),f=(R.SHADE[1]-R.SHADE[0])*P,g=x.getImageData(0,0,W0,H0),p=g.data;
  for(let y=y0;y<H0;y++){const u=Math.max(0,1-(y-y0)/f);for(let i=y*W0*4+3,e=i+W0*4;i<e;i+=4)if(p[i]<235)p[i]*=u}M.alone(p,W0,H0,Math.round(X(D.CORE[0])),Math.round(Y(D.CORE[1])));x.putImageData(g,0,0);
  M.pic=c;M.line=M.lines(p,W0,H0);return true},
 // ami nem ér a géphez (a felvételen félbevágott füstpamacs), eltűnik: kitöltés a géptest egy pontjából
 alone(p,a,b,x,y){const s0=y*a+x;if(!(x>=0&&x<a&&y>=0&&y<b)||p[s0*4+3]<D.SOLID)return false;const on=new Uint8Array(a*b),q=new Int32Array(a*b);let n=1;q[0]=s0;on[s0]=1;
  const go=i=>{if(!on[i]&&p[i*4+3]>=D.SOLID){on[i]=1;q[n++]=i}};for(let k=0;k<n;k++){const i=q[k],c=i%a;if(c>0)go(i-1);if(c<a-1)go(i+1);if(i>=a)go(i-a);if(i<a*b-a)go(i+a)}
  for(let i=0;i<on.length;i++)if(!on[i])p[i*4+3]=0;return true},
 // tervrajz a képből: élkiemelés (Sobel) egyetlen világoskék színnel, a belseje halványan dereng
 lines(p,a,b){const c=mk(a,b),x=c.getContext('2d'),o=x.createImageData(a,b),q=o.data,L=new Float32Array(a*b),C=D.LINE,i0=D.INK[0],i1=D.INK[1];
  for(let i=0,j=0;i<L.length;i++,j+=4)L[i]=((p[j]*.3+p[j+1]*.59+p[j+2]*.11)*.8+50)*p[j+3]/65025;
  for(let y=1;y<b-1;y++)for(let X=1;X<a-1;X++){const i=y*a+X,gx=L[i-a+1]+2*L[i+1]+L[i+a+1]-L[i-a-1]-2*L[i-1]-L[i+a-1],gy=L[i+a-1]+2*L[i+a]+L[i+a+1]-L[i-a-1]-2*L[i-a]-L[i-a+1],
   e=Math.min(1,Math.max(0,(Math.sqrt(gx*gx+gy*gy)/4-i0)/(i1-i0))),j=i*4,v=Math.max(e,D.FILL*p[j+3]/255);if(v<=0)continue;q[j]=C[0];q[j+1]=C[1];q[j+2]=C[2];q[j+3]=v*255}
  x.putImageData(o,0,0);return c},
 put(id,s){const c=document.getElementById(id);if(!c||!s)return null;if(c.width!==s.width)c.width=s.width;if(c.height!==s.height)c.height=s.height;const x=c.getContext('2d');if(!x)return null;x.clearRect(0,0,c.width,c.height);x.drawImage(s,0,0);return x},
 // a Műhely vásznai: igaz, ha a valódi gép került ki. A kiválasztott alkatrész kivágása a felső, ragyogó vásznon
 paint(sel){if(!M.sync())return false;M.put('bpdC',M.pic);M.put('bpdL',M.line);M.put('bpdX',M.line);const c=document.getElementById('bpdS');
  if(c){const x=M.put('bpdS',M.pic),d=w(),P=D.PPM;if(x&&sel!=='h'){x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.beginPath();for(const z of d.ZONES)if(z[0]===sel)x.rect((z[1]-d.X0)*P,(z[2]-d.Y0)*P,(z[3]-z[1])*P,(z[4]-z[2])*P);x.fill();x.globalCompositeOperation='source-over'}}return true},
 // az élő rétegek; az időzítés a megnyitáshoz igazodik, így újrarajzoláskor nem ugrik vissza
 html(){return`<canvas id="bpdL" class="bpcvL" aria-hidden="true"></canvas><div class="bpsw" aria-hidden="true"><canvas id="bpdX"></canvas></div>`},
 css(){if(!open)M.start();const s=t0?Math.max(0,(Date.now()-t0)/1e3):0;return`--bt:${(-s).toFixed(2)}s;--bi:${D.INTRO_S}s;--bs:${D.SWEEP_S}s`},
 start(){t0=Date.now();open=true},
 // a Műhelybe lépve mindig a teljes gép látszik
 tick(){const on=tab===1;if(!on){if(open){open=false;if(W.BP){BP.all=true;BP.sheet=null;if(W.BTR)BTR.i=null}}return}if(!open)M.start();if(document.getElementById&&document.getElementById('bpdC')&&W.JTN&&JTN.isoOk&&JTN.isoOk()&&M.stale()&&W.BPD)BPD.paint()}
};
W.BPM=M;
if(W.on)on('frame',dt=>{ac+=dt||0;if(ac<D.CHECK_S)return;ac=0;try{M.tick()}catch(e){if(W.DBG)DBG.err='bpmach: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
