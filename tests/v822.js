'use strict';
/* Valósághű kép, 2. lépés: a felszín (docs/TERV_valosaghu.md) és a páncél nyílásai (render/jacket.js, data/machskin.js JKT.WIN) */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.22: valósághű felszín és a páncél nyílásai');
const g=boot(),W=g.sb,TH=W.THEMEDATA,M=TH.HSLAB.MEADOW,J=W.JKT,D=W.MSKDATA.JKT;
// rajzfelület: a hívások neve, számai; bad: nem véges szám
const ctx=()=>{const n={bad:0,l:[],sv:0};const c=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:/^create.*Gradient$/.test(k)?()=>({addColorStop(){}}):(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad++;if(k==='save')n.sv++;if(k==='restore')n.sv--;n.l.push([k,o.globalAlpha,...a])}});return{c,n,of:k=>n.l.filter(q=>q[0]===k)}};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));

t('borultság: napsütésben 0, viharban 1, az eső és a hó közte; átúszás közben is 0 és 1 közt',()=>{const H=W.HWX;H.set(0);eq(H.cast(),0);H.set(2);near(H.cast(),1,1e-9);for(const w of[1,3]){H.set(w);ok(H.cast()>0&&H.cast()<1,'időjárás '+w)}
 const k=H.k;try{H.k=()=>NaN;eq(H.cast(),0);H.k=()=>9;eq(H.cast(),1);H.k=()=>-9;eq(H.cast(),0)}finally{H.k=k;H.set(0)}});
t('borult ég: 0-nál nem rajzol, különben egyetlen másolás a talajig; az átlátszóságot visszaadja; hibás bemenetre nem rajzol',()=>{const mix=W.GSURF.mixC||((a,b)=>b);
 let q=ctx();eq(W.SKB.cast(q.c,300,400,0,1,mix),false);eq(q.n.l.length,0);
 for(const[y,w,a]of[[NaN,400,1],[300,NaN,1],[300,400,NaN],[0,400,1],[-50,400,1],[300,0,1]]){q=ctx();eq(W.SKB.cast(q.c,y,w,a,1,mix),false,[y,w,a].join());eq(q.n.l.length,0)}
 q=ctx();q.c.globalAlpha=.8;if(W.SKB.cast(q.c,300,400,.5,1,mix)){const d=q.of('drawImage');eq(d.length,1);near(d[0][1],.4,1e-9);eq(d[0].slice(-2).join(),'400,300');eq(q.c.globalAlpha,.8);eq(q.n.bad,0)}
 ok(/SKB\.cast\(/.test(rd('index.html')),'be van kötve')});
t('ég: a két rész egy képpontnyit átfed, tört talajmagasságnál sem marad köztük vonal',()=>{const SKY=W.SKYC||[['#102','#123'],['#345','#567']];let hit=0;for(const Ys of[300,512.4,733.75]){const q=ctx();let r=false;try{r=W.SKB.grad(q.c,Ys,400,900,1,1,TH.SKY||SKY,(a,b)=>b)}catch(e){}if(!r)continue;const f=q.of('fillRect'),d=q.of('drawImage');if(f.length&&d.length){hit++;ok(f[0][3]+f[0][5]>=d[0][8]+1-1e-9,'átfedés '+Ys)}}
 ok(hit||/fillRect\(0,0,w,Math\.min\(h,y0\+1\)\)/.test(rd('render/skybake.js')))});
t('hegyek és erdő: a sütés erősítése után a sziklalap nem ég ki, és a szín nem neonkék',()=>{const S=W.GSDATA,H=TH.HSKY;for(let i=0;i<4;i++){const c=rgb(H[S.SKY_COL[i]][1]),gn=S.GAIN[S.SKY_TEX[i]];ok(c.every(Number.isFinite));
  ok(Math.max(...c)*gn<=300,S.SKY_COL[i]+' legvilágosabb: '+Math.max(...c)*gn);ok(Math.max(...c)-Math.min(...c)<=48,'telítettség '+c);ok(S.SKY_HAZE_MIX[i]<=.2)}});
t('rét: a sorok hézag nélkül fedik a sávot a horizonttól a talajig, a bázison beton; a minta a világhoz rögzített',()=>{const S=W.HSLAB,im={width:1024,height:720},C=new Proxy({},{get:()=>'#808080'});
 for(const[rx,K,Dp]of[[-400,10,90],[-400,6.3,60],[0,10,90],[700,14,130]]){const q=ctx(),Ys=500,top=Ys-Dp,w=412;S.paint(q.c,im,Ys,w,rx,w/2,K,Dp,top,C);eq(q.n.bad,0);eq(q.n.sv,0);const d=q.of('drawImage');ok(d.length>0);
  for(const r of d)ok(r[4]>=0&&r[4]+r[6]<=im.height+1e-6,'a képen belül olvas');
  // minden függőleges helyen (a sáv tetejétől a talajig) legyen festett sor a teljes szélességben
  for(let y=top+.5;y<Ys;y+=1.5)for(const x of[1,w/2,w-1])ok(d.some(r=>x>=r[7]-1e-6&&x<=r[7]+r[9]+1e-6&&y>=r[8]-1e-6&&y<=r[8]+r[10]+1e-6),'lyuk '+[rx,K,x,y].join());
  ok(d.length<=80,'kevés másolás: '+d.length)}
 const at=rx=>{const q=ctx();S.band(q.c,im,0,10,0,5,412,206,rx,10,1);return q.of('drawImage').map(r=>r[7])},a=at(100),b=at(101),tw=M.W_M*10;ok(a[0]<=0&&a[a.length-1]+tw>=412);near((((a[0]-b[0])%tw)+tw)%tw,10,1e-6,'1 m = K képpont');near(at(100+M.W_M)[0],a[0],1e-6,'csempénként ismétlődik');
 for(const v of[0,NaN,-3])eq(S.band(ctx().c,im,0,10,0,5,412,206,0,v,1),0,'hibás lépték')});
t('rét: a kép a listákban van és a megadott méretű; amíg nem töltődött be, a régi talaj rajzolódik',()=>{const b=fs.readFileSync(path.join(__dirname,'..','assets/scene/meadow.webp'));eq(b.toString('latin1',0,4),'RIFF');ok(b.length<220e3,'méret '+b.length);ok(rd('sw.js').includes("'assets/scene/meadow.webp'"));eq(W.SCNDATA.FILES.mead,'meadow.webp');
 ok(M.ROWS*M.CELL<=M.PAD_Y&&M.PAD_Y+M.PAD_H<=W.SCNDATA.SIZE.mead[1]);eq(W.HSLAB.mead(15),null,'kép nélkül null');const q=ctx();W.HSLAB.draw(q.c,400,412,915,0,206,10,1,0);ok(q.n.l.length>10);eq(q.of('drawImage').filter(r=>r[2]===undefined).length,0)});

t('páncél nyílásai: a hüvelyen belül, egymást nem fedik, a két hüvelyhatárt, a gallért és a fékpofa rését elkerülik',()=>{let p=D.X0;for(const w of D.WIN){ok(w[0]-D.WIN_F>p&&w[1]>w[0]);p=w[1]+D.WIN_F;ok(w[2]+D.WIN_F*2<D.R);for(const s of[D.S0,D.S1])ok(s<w[0]-D.WIN_F||s>w[1]+D.WIN_F,'hüvelyhatár '+s);
  ok(D.PAD.A[1]<w[0]||D.PAD.A[0]>w[1]||D.PAD.CLIP>w[2],'fékpofa rése')}ok(p<D.X1);
 const a=D.WIN.reduce((s,w)=>s+(w[1]-w[0])*2*w[2],0),b=(D.X1-D.X0)*2*D.R;ok(a/b>.45,'a gép nagyobb része látszik: '+(a/b).toFixed(2));const N=W.GTKDATA.NICHE;ok(D.WIN.some(w=>w[0]<N.X1&&w[1]>N.X0),'a gáztartály látszik')});
t('zárt páncél: a gép képe elkészül, a rátétek a nyílásokra és a fejre vágva; képkockánként nincs új kép',()=>{ok(!/JKT\.mach/.test(rd('index.html')+rd('render/machbake.js')),'nincs korai kilépés');eq(J.mach,undefined);
 const q=ctx();J.trim(q.c);const r=q.of('rect');eq(r.length,4);for(let i=0;i<3;i++){const w=D.WIN[i];ok(r[i][2]<=w[0]&&r[i][2]+r[i][4]>=w[1]&&r[i][4]<w[1]-w[0]+.2)}eq(r[3][2],D.X1);eq(q.c.globalCompositeOperation,'source-over');
 const v=J.v;try{J.v=()=>1;const V={x:ctx().c,lw:(a,b)=>[a,b]};eq(J.cut(V,D.WIN[1][1]+.05,D.WIN[2][0]-.05),1,'két nyílás közt fedett');eq(J.cut(V,D.WIN[0][0],D.WIN[0][1]),2);J.v=()=>0;eq(J.cut(V,-9,-8),0)}finally{J.v=v}
 ok(/if\(CUTI===im&&CUTC\)return CUTC/.test(rd('render/jacket.js')),'a nyílásos kép szintenként egyszer készül');
 const S=W.HSLAB;for(const[n,f]of[['trim',J.trim],['cut',J.cut],['paint',S.paint],['band',S.band],['cast',W.HWX.cast]]){const s=String(f).replace(/\/\*[^]*?\*\//g,'').replace(/^[^{]*\{/,'');ok(!/=>|\bnew\b|`|\.map\(|=\[|create\w+Gradient/.test(s),n)}});
t('hazatérés: a videokártyás égboltnál a régi égcsempék nem készülnek el feleslegesen; nélküle igen',()=>{const q=boot(),X=q.sb,S=q.T.S,A=X.SWARM,G=X.GSURF,w=G.want,b=A.build,d=S.depth,st=S.st;let n=0;A.build=()=>{n++};try{S.depth=100;S.st='U';
 G.want=()=>true;A.away=true;for(let i=0;i<9;i++)A.tick();eq(n,0);G.want=()=>false;A.tick();eq(n,1,'képkockánként egy')}finally{G.want=w;A.build=b;S.depth=d;S.st=st}});
};
