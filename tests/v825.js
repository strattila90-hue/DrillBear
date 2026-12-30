'use strict';
/* A bázis homokos udvara és távlata (docs/TERV_felszin_telep.md, 1. lépés); a barna üledékréteg */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.25: homokos udvar a bázison');
const g=boot(),W=g.sb,D=W.YARDDATA,C=W.YRDC,Y=W.SYARD,H=W.HILL;
const ctx=()=>{const n={bad:0,l:[]},q=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad++;n.l.push([k,...a])}});return{c:q,n,of:k=>n.l.filter(r=>r[0]===k)}};

t('távlat: a síkban teljes méret, hátrafelé kisebb és magasabban, a szemmagasság fölé sosem; a két képlet egyezik; hibás bemenet véges',()=>{eq(C.z(0),0);eq(C.f(0),1);near(C.f(D.D),.5,1e-9);near(C.z(D.D),D.H/2,1e-9);let p=-1;
 for(const y of[0,5,20,60,300,1e9]){const z=C.z(y);ok(z>=p&&z<=D.H);near(C.fz(z),Math.max(1e-3,C.f(y)),1e-6);p=z}for(const v of[NaN,-5,undefined]){eq(C.z(v),0);eq(C.f(v),1)}ok(C.fz(1e9)>0&&Number.isFinite(C.fz(NaN)))});
t('nyírás: a csempe minden sora oda kerül, ahová a távlat szerint való',()=>{for(const rx of[-40,0,151.3])for(const a of[-48,0,144])for(const z of[0,3,D.ZT])for(const m of[0,17,D.TILE]){const K=10,cx=206,f=C.fz(z);near(cx+(a-rx)*K+C.shear(a,rx)*(-z*K)+m*K*f,C.sx(a+m,rx,cx,K,f),1e-6)}eq(C.shear(NaN,NaN),0)});
t('láthatóság: a bázison teljes, messze semmi, a domb előtt véget ér, folytonos; hibás helyre 0',()=>{for(const rx of[-50,0,151,230])eq(C.alpha(rx,21),1,rx);for(const rx of[-200,-95,300,900,NaN])eq(C.alpha(rx,21),0,rx);
 for(const half of[21,64,96]){let p=0;for(let rx=-120;rx<=340;rx+=.5){const a=C.alpha(rx,half);ok(a>=0&&a<=1&&Math.abs(a-p)<.06);p=a;if(a>0)eq(H.vis(rx-half,rx+half),false,'domb '+rx)}}});
t('csempék: a teljes szélességet fedik telefonon és laptopon, kevés másolással',()=>{for(const[w,rx]of[[412,151],[412,-60.5],[1280,20],[1920,151]]){const cx=w/2,K=10,a=C.first(rx,cx,K),b=C.last(rx,cx,w,K),f=C.fz(D.ZT);ok(C.sx(a*D.TILE,rx,cx,K,f)<=0&&C.sx((b+1)*D.TILE,rx,cx,K,f)>=w);ok(b-a<14)}});
t('perem: a megadott mélység és aránya között, a csempével ismétlődik',()=>{for(let m=0;m<D.TILE;m+=.37){const d=C.edge(m);ok(d>=D.EDGE.D*D.EDGE.MIN-1e-9&&d<=D.EDGE.D+1e-9);near(d,C.edge(m+D.TILE),1e-6)}ok(Number.isFinite(C.edge(NaN)))});
t('árnyalat: nappal, tiszta időben fehér, éjjel és viharban sötétebb; a kulcsok nem ütköznek',()=>{const l=(d,c)=>Y.tint(C.key(d,c)).match(/\d+/g).map(Number);eq(l(1,0).join(),'255,255,255');ok(l(0,0).every((v,i)=>v<l(.5,0)[i]));ok(l(1,1).every(v=>v<200&&v>100));eq(l(NaN,NaN).join(),'255,255,255');
 const s=new Set();for(let i=0;i<=D.DQ;i++)for(let j=0;j<=D.CQ;j++)s.add(C.key(i/D.DQ,j/D.CQ));eq(s.size,(D.DQ+1)*(D.CQ+1))});
t('kép nélkül a régi felszín marad: nincs láthatóság, a fű megvan, a rajz nem fut',()=>{eq(Y.ok(),false);eq(Y.frame({K:10,w:412,cx:206,Ys:300,rx:151,zo:1,day:1}),0);eq(Y.A,0);eq(Y.grass(true),1);eq(Y.grass(false),1);const q=ctx();eq(Y.draw(q.c,300,412,800,151,206,10),false);eq(q.n.l.length,0)});
t('rajz: véges számok, a mentett állapot helyreáll, kevés másolás; hibás bemenetre és a képen kívül semmi',()=>{const L=Y.L,A=Y.A,im=(w,h)=>({c:{width:w,height:h},k:1,key:0});try{Y.L=[im(500,120),im(42,120),im(2048,288),im(1024,820)];
 for(const[a,rx,w]of[[1,151,412],[.5,-82,412],[1,20,1366]]){Y.A=a;const q=ctx();eq(Y.draw(q.c,300,w,800,rx,w/2,10),true);eq(q.n.bad,0);eq(q.of('save').length,q.of('restore').length);ok(q.of('drawImage').length<=45,q.of('drawImage').length);eq(q.c.globalAlpha,1)}
 Y.A=1;for(const[y,rx,K]of[[NaN,0,10],[300,NaN,10],[300,0,0],[-500,0,10],[5000,0,10]]){const q=ctx();eq(Y.draw(q.c,y,412,800,rx,206,K),false);eq(q.n.l.length,0)}}finally{Y.L=L;Y.A=A}
 for(const f of[Y.draw,Y.frame]){const s=String(f).replace(/\/\*[^]*?\*\//g,'').replace(/^[^{]*\{/,'');ok(!/=>|\bnew\b|`|\.map\(|=\[|create\w+Gradient/.test(s))}});
t('adat és képek: a tárgyak a lapon belül vannak, hátulról előre; a képek mérete egyezik, a listákban vannak, együtt 220 KB alatt',()=>{const Z=W.SCNDATA.SIZE,sw=rd('sw.js'),ix=rd('index.html');eq(Z.yg.join(),[D.GW+D.TW,D.GH].join());let p=1e9,b=0;
 for(const k in D.SPR){const s=D.SPR[k];ok(s[0]+s[2]<=Z.yp[0]&&s[1]+s[3]<=Z.yp[1],k);near(s[2]/s[3],s[5]/s[6],.03,k)}for(const q of D.PROPS){ok(D.SPR[q[0]]&&q[2]<=p&&C.z(q[2])<D.ZT);p=q[2]}
 for(const n of['ground','far','props']){const f='assets/scene/yard_'+n+'.webp',d=fs.readFileSync(path.join(R,f));eq(d.toString('latin1',0,4),'RIFF');b+=d.length;ok(sw.includes("'"+f+"'"),f)}ok(b<220*1024,b);
 for(const f of['data/yard.js','core/gfx/yard.js','render/yard.js'])ok(sw.includes("'"+f+"'")&&ix.includes('src="'+f+'"'),f);
 const T=rd('tools/yard/yard.py');for(const s of['H,D='+D.H+'.,'+D.D+'.','TILE,GW,GH,ZT='+[D.TILE+'.',D.GW,D.GH,D.ZT].join(),'TW,TM='+D.TW+','+D.TM+'.'])ok(T.includes(s),s)});
t('bekötés: a hegyek, az erdő és a fű a bázison kimarad; az üledék a tulajdonos kérésére a barna festmény',()=>{ok(/SYARD\.frame\(V\)/.test(rd('js/complex.js'))&&/1-SYARD\.A/.test(rd('render/skybake.js'))&&/SYARD\.grass/.test(rd('js/gfxbase.js'))&&/SYARD\.A>=1\)return/.test(rd('js/hd2dslab.js'))&&/SYARD\.draw\(/.test(rd('index.html')));
 ok(fs.readFileSync(path.join(R,'assets/gfx/layer_01_uledek.png')).equals(fs.readFileSync(path.join(R,'tools/sediment_src.png'))))});
};
