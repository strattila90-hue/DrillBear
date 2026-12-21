'use strict';
/* v7.25.1 (docs/TERV_v7251.md): hőizzás minden szerkezeti elemen (GLOWP/GLW), szintszínek (LVCOL/LVT, a Műhely-rajz is),
   a kilógó részek behúzása a furat-sugáron belülre (tolólap, fékkar), a forgás és a darálás mechanikus rajza (GRMP/GRM), lassabb kifutás (SPIN) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');b=b.replace(/catch\s*\(\w*\)\s*\{\s*\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
/* burkoló-rögzítő: transzformáció-verem és vágás; a gépi koordinátájú pontok |y| legnagyobb értéke */
const env=()=>{const M=[];let m=[1,0,0,1,0,0],path=[],cb=null;const CB=[];let my=0;
 const tp=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]],mul=(a,b,c,d,e,f)=>{m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]]};
 const em=P=>{for(const p of P){if(!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;if(cb&&(p[0]<cb[0]-1e-6||p[0]>cb[2]+1e-6||p[1]<cb[1]-1e-6||p[1]>cb[3]+1e-6))continue;my=Math.max(my,Math.abs(p[1]))}};
 const g={addColorStop(){}},o={canvas:{width:800,height:600},globalAlpha:1,lineWidth:1,
  save(){M.push(m.slice());CB.push(cb)},restore(){if(M.length){m=M.pop();cb=CB.pop()}},translate(a,b){mul(1,0,0,1,a,b)},scale(a,b){mul(a,0,0,b,0,0)},
  rotate(t){const c=Math.cos(t),s=Math.sin(t);mul(c,s,-s,c,0,0)},transform(a,b,c,d,e,f){mul(a,b,c,d,e,f)},setTransform(a,b,c,d,e,f){m=[a,b,c,d,e,f]},resetTransform(){m=[1,0,0,1,0,0]},
  getTransform(){return{a:m[0],b:m[1],c:m[2],d:m[3],e:m[4],f:m[5]}},beginPath(){path=[]},moveTo(x,y){path.push(tp(x,y))},lineTo(x,y){path.push(tp(x,y))},closePath(){},
  rect(x,y,w,h){path.push(tp(x,y),tp(x+w,y),tp(x,y+h),tp(x+w,y+h))},roundRect(x,y,w,h){o.rect(x,y,w,h)},arc(x,y,r){path.push(tp(x-r,y),tp(x+r,y),tp(x,y-r),tp(x,y+r))},
  ellipse(x,y,rx,ry){path.push(tp(x-rx,y),tp(x+rx,y),tp(x,y-ry),tp(x,y+ry))},quadraticCurveTo(a,b,x,y){path.push(tp(a,b),tp(x,y))},bezierCurveTo(a,b,c,d,x,y){path.push(tp(a,b),tp(c,d),tp(x,y))},
  fill(){em(path)},stroke(){em(path)},clip(){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of path){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}cb=cb?[Math.max(cb[0],x0),Math.max(cb[1],y0),Math.min(cb[2],x1),Math.min(cb[3],y1)]:[x0,y0,x1,y1]},
  fillRect(x,y,w,h){em([tp(x,y),tp(x+w,y),tp(x,y+h),tp(x+w,y+h)])},strokeRect(x,y,w,h){o.fillRect(x,y,w,h)},clearRect(){},drawImage(){},fillText(){},strokeText(){},measureText(){return{width:0}},
  createLinearGradient(){return g},createRadialGradient(){return g},createPattern(){return null},setLineDash(){},getLineDash(){return[]}};
 return{x:new Proxy(o,{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}}),my:()=>my}};
/* színtávolság (RGB, 0..441) két #rrggbb szín között – data/lvcol.js MIN_DE */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const dE=(a,b)=>{const p=rgb(a),q=rgb(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};

group('Z137) v7.25.1: hőizzás, szintszínek, behúzás a furatba, a forgás és a darálás mechanikája');
t('izzás (GLOWP): 525 °C alatt nincs, 1300 °C felett teljes, köztük fokozatos; NaN/∞ biztos; Nyugodt kép felez',()=>{
 const sb=boot().sb,P=sb.GLOWP,K=sb.GLOWDATA;ok(P&&K,'betölt');
 eq(P.amt(20,false),0);eq(P.amt(524,false),0);eq(P.amt(K.T_DRAPER_C,false),0);near(P.amt(1300,false),K.AMT_MAX,1e-9);near(P.amt(5000,false),K.AMT_MAX,1e-9);
 let pv=0;for(let T=525;T<=1300;T+=25){const a=P.amt(T,false);ok(a>=pv-1e-12,'monoton '+T);pv=a}ok(P.amt(900,false)>0&&P.amt(900,false)<K.AMT_MAX,'köztes');
 near(P.amt(1000,true),P.amt(1000,false)*K.CALM_K,1e-9);eq(P.shim(3.3,1,true),1);ok(Math.abs(P.shim(3.3,1,false)-1)<=K.SHIM_A+1e-9,'lüktetés korlátos');
 for(const v of[NaN,Infinity,-Infinity,undefined,null,'x']){ok(Number.isFinite(P.amt(v,false))&&Number.isFinite(P.col(v))&&Number.isFinite(P.lag(v,v,v,v)),'véges: '+v)}
 eq(P.amt(NaN,false),0);ok(P.col(0)>=K.IR0-1e-9&&P.col(9999)<=1+1e-9,'színskála IR0…1');
 noGC(P.amt.toString()+P.g.toString()+P.col.toString()+P.shim.toString()+P.lag.toString(),'GLOWP')});
t('izzás (GLOWP.lag): hőtehetetlenség – egy τ alatt nagyjából félúton, nem ugrik; dt = 0 nem változtat; nagy dt korlátos',()=>{
 const P=boot().sb.GLOWP;let T=20;for(let i=0;i<60;i++)T=P.lag(T,1200,1/60,2);ok(T>200&&T<1000,'1 s / τ 2 s után köztes: '+T.toFixed(0));
 eq(P.lag(500,1200,0,2),500);const b=P.lag(20,1200,1e9,2);ok(b<=1200&&b>20,'nagy dt: korlátos')});
t('izzás bekötve (GLW): a fej gyorsabban izzik, mint a test; kényszerített 1400 °C-on mind a négy elem izzik, levéve kihűl',()=>{
 const sb=boot().sb,G=sb.GLW;ok(G&&G.TE.length===4&&G.A.length===4,'4 elem (fej, test, lánctalp, futómű-váz)');G.reset();
 G.force(1400);for(let i=0;i<60;i++)G.upd(1/60,i/60);ok(G.TE[0]>G.TE[1],'a fej (τ kisebb) gyorsabban melegszik');
 for(let i=0;i<60*120;i++)G.upd(1/60,i/60);for(let i=0;i<4;i++)ok(G.A[i]>0,'izzik: '+i);ok(G.on,'GLW.on');ok(/^rgb\(/.test(G.css(1))&&Number.isFinite(G.hex(1)),'szín');
 G.force(NaN);for(let i=0;i<60*240;i++)G.upd(1/60,i/60);for(let i=0;i<4;i++)eq(G.A[i],0);ok(!G.on,'kihűlt');
 noGC(G.upd.toString()+G.ix.toString(),'GLW.upd')});
t('szintszínek (LVCOL): 10 fúrófej/páncél-szint és 5 lánctalp-anyag; a szomszédos szintek jól megkülönböztethetők',()=>{
 const sb=boot().sb,C=sb.LVCOL;eq(C.MAT.length,10);eq(C.TRK.length,5);
 for(const R of[C.MAT,C.TRK])for(let i=0;i<R.length;i++){const r=R[i];ok(/^#[0-9a-f]{6}$/i.test(r.fill)&&Number.isFinite(r.mul)&&r.n.length===2&&r.n[0]&&r.n[1],'sor '+i);
  if(i)ok(dE(R[i-1].fill,r.fill)>=C.MIN_DE,'ΔE '+(i-1)+'→'+i+': '+dE(R[i-1].fill,r.fill).toFixed(1))}
 ok(C.MAT[9].fx&&C.MAT[8].fx&&C.TRK[4].fx,'a csúcsszintek különleges anyaghatással');ok(!C.MAT[0].fx&&!C.MAT[0].a,'a rozsdás alapszint tompa, fény nélkül')});
t('szintszínek: a játék (LVT) és a Műhely-rajz (BPD) ugyanabból a táblából olvas; Nyugodt képben nincs színjáték',()=>{
 const g=boot(),sb=g.sb,L=sb.LVT,C=sb.LVCOL,B=sb.BPD,S=g.T.S;
 for(let lv=0;lv<10;lv++){eq(L.fill('h',lv),C.MAT[lv].fill);eq(L.fill('f',lv),C.MAT[lv].fill);eq(JSON.stringify(B.col('h',{lh:lv,lf:0,ll:0})),JSON.stringify(B.hex(C.MAT[lv].fill)))}
 for(let m=0;m<5;m++)eq(L.fill('l',m),C.TRK[m].fill);
 ok(L.name('h',0)&&L.name('l',4),'anyagnév HU/EN');
 sb.CALM.set(true);try{S.u.h=9;S.u.f=8;L.upd(1.234);eq(L.lv[1],9);eq(L.mul[1],C.MAT[9].mul);near(L.a[1],C.MAT[9].a,1e-6);eq(L.add[0],C.MAT[8].add)}finally{sb.CALM.set(false)}
 let mv=0;for(let k=0;k<40;k++){L.upd(k*.25);mv=Math.max(mv,Math.abs(L.a[1]-C.MAT[9].a))}ok(mv>1e-3,'nem Nyugodt képben lüktet');
 noGC(L.upd.toString(),'LVT.upd')});
t('behúzás: a tolólap és a fékkar a furat sugarán (BORE_R) belül; behúzott gép burka |y| ≤ BORE_R',()=>{
 const g=boot(),sb=g.sb,G=sb.GMDATA;ok(G.BORE_R===2.2&&G.PUSH_EXT_MAX>0,'adat');ok(1.55+G.PUSH_EXT_MAX+.28+.07<=G.BORE_R,'tolólap: henger + kitolás + lap + billegés ≤ BORE_R');
 /* fékkar teljes kitolással (e = f = 1), azonos lw-leképezéssel (gépi koordináta) */
 /* K = 100 px/m: a vonalvastagság és a csapok sugara (pxm, legalább 1 px) méterben is valós */const A=sb.ARM,Kp=100;A.e=1;A.f=1;const r=env();A.draw({x:r.x,lw:(a,b)=>[a*Kp,b*Kp],K:Kp});const ay=r.my()/Kp;ok(ay>1.6,'a kar kirajzolódott');ok(ay<=G.BORE_R+1e-6,'a fékkar a furaton belül: '+ay.toFixed(3));
 /* a teljes gép behúzva (cu = 0), mélyben fúrás közben, a játék TBM-formájában (Node alatt nincs kép: a VART-kapuk kényszerítve).
    A 4. szint alatti kazán gőzpamacsai füst, nem szerkezeti elem – ezért a gépház 4. és 9. szintjén mér. */
 const S=g.T.S,V=sb.VART,T=sb.TBM,sv=[V.ok,V.ok2,V.ok3,T.upd];S.depth=40;V.ok=V.ok2=V.ok3=()=>true;T.upd=()=>{T.u=0;T.cu=0;T.L=0;return 0};
 try{for(const d of[4,9]){S.u.d=d;const e=env();sb.mach(e.x,{glow:0,ts:1000,ph:1,sp:5,sk:.6,dr:true,act:true,lit2:false,lw:()=>[0,0],GL:[],lamp:()=>{},dep:1,heat:0,ht:S.u.f,stroke:.3,trk:1,pv:1,grip:1,main:1,hyd:.3,alarm:false,brk:0,bkT:0});
  ok(e.my()>1.5,'a gép kirajzolódott: '+e.my().toFixed(2));ok(e.my()<=G.BORE_R+.03,'behúzott burok |y| ≤ BORE_R (gépház '+d+'): '+e.my().toFixed(3))}}
 finally{V.ok=sv[0];V.ok2=sv[1];V.ok3=sv[2];T.upd=sv[3]}});
t('darálás (GRMP): egy áttétel a fej ω-jából; a darab a csiga menetével halad (Δφ/2π · menetemelkedés); 0 fordulaton nincs új darab',()=>{
 const sb=boot().sb,P=sb.GRMP,K=sb.GRMDATA;const s=P.mk();eq(P.count(s),0);eq(P.rate(.01,1.13,false),0);ok(P.rate(0,1.13,true)>=K.RATE_MIN,'fúrás közben legalább RATE_MIN');ok(P.rate(1e9,1,true)<=K.RATE_MAX,'korlát');
 for(let i=0;i<600;i++)P.step(s,1/60,0,5);eq(P.count(s),0);
 const om=6.28;let n=0;for(let i=0;i<60&&!n;i++)n=P.step(s,1/60,om,5);ok(n>0,'van darab');
 const H=P.HDR;let j=-1;for(let i=0;i<P.N;i++)if(s[H+i*4]>=0){j=i;break}const p0=s[H+j*4],a0=s[0],c0=s[1];P.step(s,.1,om,0);
 near(s[H+j*4]-p0,om*K.RATIO_AUG*.1/(2*Math.PI)*K.PITCH_M,1e-4);const da=((s[0]-a0)+2*Math.PI)%(2*Math.PI),dc=((s[1]-c0)+2*Math.PI)%(2*Math.PI);near(dc/da,K.RATIO_CR/K.RATIO_AUG,1e-3);
 for(let i=0;i<20000&&P.count(s);i++)P.step(s,.05,om,0);eq(P.count(s),0);
 for(const v of[NaN,Infinity,-1])ok(Number.isFinite(P.step(s,v,v,v)),'véges: '+v);const q=new Float32Array(2);P.at(1e9,q);ok(Number.isFinite(q[0]),'at');P.fall(NaN,q);ok(Number.isFinite(q[1]),'fall');
 const v=P.vis(s,1/60,1e6,.4),Pd=2*Math.PI/K.CR_N;ok(Number.isFinite(v)&&s[5]>.9,'nagy fordulaton elmosódás, a fázislépés korlátos');
 noGC(P.step.toString()+P.at.toString()+P.fall.toString()+P.vis.toString()+P.count.toString()+P.rate.toString(),'GRMP')});
t('forgás: a fej megálláskor lassabban fut ki (BIT_SPIN_TAU_DOWN_S), mint ahogy felpörög; a daráló vele lassul',()=>{
 const sb=boot().sb,SP=sb.SPIN,K=sb.PHYSDATA;ok(K.BIT_SPIN_TAU_DOWN_S>K.BIT_SPIN_TAU_S,'kifutás τ > felpörgés τ');SP.reset();
 for(let i=0;i<60;i++)SP.step(1/60,60);const up=SP.om/SP.omega(60);ok(up>.75,'1 s alatt felpörög: '+up.toFixed(2));for(let i=0;i<600;i++)SP.step(1/60,60);
 const o0=SP.om;for(let i=0;i<60;i++)SP.step(1/60,0);const dn=SP.om/o0;ok(dn>.45&&dn<.75,'1 s kifutás után még forog: '+dn.toFixed(2));
 for(let i=0;i<60*20;i++)SP.step(1/60,0);ok(SP.om<1e-3,'végül megáll')});
t('a darálás rajza (GRM.draw) és a tbm csiga-kihagyás: csak a fő gépen, véges rajz, nincs allokáció',()=>{
 const sb=boot().sb,G=sb.GRM;ok(G&&G.draw&&G.upd,'betölt');const e=env();G.draw(e.x,{main:0});eq(e.my(),0);G.upd(1/60);G.draw(e.x,{main:1});ok(e.my()>0&&e.my()<=sb.GMDATA.BORE_R,'a hajótesten belül');
 noGC(G.upd.toString(),'GRM.upd');ok(/W\.GRM/.test(rd('js/tbm.js')),'tbm: a régi csiga helyett a GRM rajza')});
t('bekötés: szkriptsor és sorrend, sw-lista, VER 7.25.1 és drillup-v248',()=>{
 const h=rd('index.html'),sw=rd('sw.js'),F=['data/lvcol.js','data/glow.js','data/grindmech.js','core/physics/glow.js','core/physics/grindmech.js','js/lvtint.js','js/glow.js','js/grindmech.js'];
 for(const f of F){ok(h.includes('<script src="'+f+'"></script>'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 const ix=f=>h.indexOf('src="'+f+'"');ok(ix('core/physics/guard.js')<ix('core/physics/glow.js'),'PHX a GLOWP előtt');ok(ix('data/lvcol.js')<ix('js/lvtint.js')&&ix('data/glow.js')<ix('js/glow.js')&&ix('data/grindmech.js')<ix('js/grindmech.js')&&ix('data/bridge.js')<ix('js/glow.js'),'az adat a bekötés előtt');
 ok(/VER\s*=\s*'7\.25\.1'/.test(h),'VER 7.25.1');ok(sw.includes("V='drillup-v248'"),'sw v248')});
};
