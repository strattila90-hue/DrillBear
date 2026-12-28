'use strict';
/* v8.07: fúrás közben is a domború fej látszik (js/grind.js, data/gfxmach.js), és számítógépen sincs akadás (render/machbake.js, js/base.js Gov) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('v8.07) Domború fej fúrás közben, egyenletes kép számítógépen');
t('törmeléksáv: a kontúr a domború fej valódi körvonala; a csúcson előre, oldalt kifelé mutat; szimmetrikus, véges',()=>{const X=boot().sb,C=X.JTDATA.CONE,c=X.GRD.cont,at=s=>[...c(s)];
 const tip=at(0);near(tip[0],C[C.length-1][0],1e-6);near(tip[1],0,1e-9);near(tip[2],1,1e-6);near(tip[3],0,1e-6);const w=at(1),mx=Math.max(...C.map(q=>q[1]));near(w[1],mx,1e-6,'a legszélesebb pont');
 const rad=x=>{for(let i=1;i<C.length;i++)if(x<=C[i][0]){const f=(x-C[i-1][0])/(C[i][0]-C[i-1][0]);return C[i-1][1]+(C[i][1]-C[i-1][1])*f}return 0};
 let px=9;for(let i=0;i<=100;i++){const a=at(i/100),b=at(-i/100);ok(a.every(Number.isFinite));near(a[0],b[0],1e-9);near(a[1],-b[1],1e-9);near(a[3],-b[3],1e-9);near(Math.hypot(a[2],a[3]),1,1e-6);ok(a[0]<=px+1e-9,'hátrafelé halad');px=a[0];ok(Math.abs(a[1]-rad(a[0]))<.06||i<4,'a fej felszínén: '+i);ok(a[2]>=-.35&&a[3]>=-1e-9,'kifelé')}
 for(const s of[1.5,-1.5]){const q=at(s);ok(q[0]<w[0]);near(Math.abs(q[1]),mx,1e-6)}});
t('a fej képe: nagy fordulaton és kevés képkockánál sincs rámosott kúp; egy hőfokon legfeljebb SPIN_N kép kell',()=>{const D=boot().sb.GMDATA;eq(D.SPIN_BLUR_A,0);ok(/SPIN_BLUR_A>0\?C\.q\(bl,D\.BLUR_Q\):0/.test(rd('render/machbake.js')));ok(D.GLOW_STEPS>=8&&D.GLOW_STEPS<=32)});
t('sütés: a Pixi-vászonról másol, a visszaolvasás csak tartalék (ha a kép nem fér el)',()=>{const s=rd('render/machbake.js'),X=boot().sb;eq(X.MBKDATA.COPY,true);ok(s.indexOf('g.drawImage(V,0,0,w,h,0,0,w,h)')>0&&s.indexOf('g.drawImage(V,0,0,w,h,0,0,w,h)')<s.indexOf('extract.canvas(RT)'));ok(/w<=V\.width&&h<=V\.height/.test(s))});
const G0=(w,h,d,tch)=>{const X=boot().sb,G=X.Gov;X.innerWidth=w;X.innerHeight=h;X.devicePixelRatio=d;G.setNat(false);G.setMode('a');G.tch=!!tch;return G};
t('felbontás-lépcső számítógépen: átlagos monitoron (1×) is ténylegesen csökken a képpontszám; telefonon a régi',()=>{const G=G0(1920,1080,1);eq(G.rs,0);eq(G.dpr(1),1);G.rs=1;const a=G.dpr(1);G.rs=2;const b=G.dpr(1);ok(a<1&&b<a&&b>=G.PX_MIN,a+' '+b);near(a*a*1920*1080,G.PX[1],1);
 G.natV=true;eq(G.dpr(1),1,'kényszerített natív');G.natV=false;const S=G0(800,500,1);S.rs=2;eq(S.dpr(1),1,'kis ablak: nincs mit csökkenteni');const T=G0(412,915,3,true);T.rs=1;eq(T.dpr(3),2);T.rs=2;eq(T.dpr(3),1.5);
 eq(G0(3840,2160,1).rs,1,'4K monitor: egy lépcsővel lejjebbről');eq(G0(NaN,0,1).dpr(1),1)});
t('nagyon lassú képnél fele idő alatt lép',()=>{const n=ms=>{const G=G0(1920,1080,1);let T=0;while(!G.rs&&T<2e4){G.frame(ms);T+=ms}return T};const a=n(24),b=n(60);ok(b<a*.75,a+' '+b)});
t('kiadás: VER 8.07, drillup-v343',()=>{ok(/VER='8\.07'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v343'"))});
};
