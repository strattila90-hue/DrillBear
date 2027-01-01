'use strict';
/* v8.46: a főmenü gépe a térbeli modell felülnézete, süllyesztett indító gombbal (data/mmdrill.js, js/mmdrill.js, render/mmmach.js); takarékos képfrissítés magára hagyott telefonnál (data/saver.js, core/gfx/saver.js, js/mobfit.js). */
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z846) v8.46: a főmenü új gépe és a takarékos mód');
t('az indító gomb az elülső törzsben ül: a lap a kereten belül, az érinthető rész nem ér a mellette lévő gombokhoz, és telefonon legalább 44 képpontos',()=>{const g=boot().sb,D=g.MMDDATA,K=D.KEY,H=K.HIT;
 ok(K.Y-K.H/2>H[0]&&K.Y+K.H/2<H[0]+H[1]);ok(K.W/2<H[2]);for(const[y,h]of D.ROWS)for(const q of[y,y+h/2])ok(g.MMD.edge(q)>H[2]||q>80,'sor '+q);ok(H[0]+H[1]<=D.CONE.Y+D.CONE.H);
 const d=360/D.W*.78;ok(K.H*d>=44&&K.W*d>=44);const h=g.MMD.html('X','');ok(/class="m3gk"/.test(h)&&/id="m3go"/.test(h)&&/class="ar"/.test(h));ok(!/undefined|NaN/.test(h));ok(/ lg"/.test(g.MMD.html('JÁTÉK KEZDÉSE','')))});
t('a gép körvonala folytonos, lefelé csak szűkül, a hegynél nulla; hibás szám nem ad NaN-t',()=>{const g=boot().sb,M=g.MMD,D=g.MMDDATA;let p=1e9;for(let y=0;y<=100;y+=.25){const v=M.half(y);ok(v<=p+1e-9&&v>=0);if(p<1e8)ok(p-v<1);p=v}eq(M.half(D.CONE.Y+D.CONE.H),0);for(const v of[NaN,Infinity,undefined])ok(Number.isFinite(M.half(v)))});
t('kormányhengerek: nulláról indul és nullára tér vissza, a legnagyobb nyúlás JOINT.S; hibás idő nem ad NaN-t; a gép rajza kinyúlva is véges számokkal dolgozik',()=>{const g=boot().sb,M=g.MMD,J=g.MMDDATA.JOINT;near(M.ext(0),0,1e-9);near(M.ext(J.T/2),J.S,1e-9);near(M.ext(J.T),0,1e-9);near(M.ext(99),0,1e-9);for(const v of[NaN,-1,Infinity])ok(Number.isFinite(M.ext(v))&&M.ext(v)>=0);
 for(const e of[0,1,J.S,9,NaN]){let bad=0;const x=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))bad++;return{addColorStop(){}}},set:(o,k,v)=>{o[k]=v;return true}});g.MMMACH.draw(x,300,900,8,1,.5,1,false,e);eq(bad,0)}});
t('a nyomólap képe megvan, kicsi, az előtöltésben is benne van; a sziklák és a törmelék képe ugyanazzal a fél szélességgel készül, mint a menü adatai',()=>{const D=boot().sb.MMDDATA;ok(fs.statSync(R+'assets/menu/key.webp').size<2e4);ok(rd('sw.js').includes("'assets/menu/key.webp'"));for(const f of['menu_eye','menu_fill'])eq(+rd('tools/'+f+'.py').match(/half = lambda v: ([\d.]+)/)[1],D.HULL,f)});
t('takarékos mód: érintés után és rövid szünetnél nincs korlát, később egyre ritkább; meleg telefonnál hamarabb; hibás idő nem korlátoz',()=>{const g=boot().sb,C=g.SAVC,D=g.SAVERD;for(const w of[false,true]){let p=1e9;eq(C.fps(0,w,false,D),0);eq(C.fps(10,w,false,D),0);for(let t=0;t<900;t+=5){const f=C.fps(t,w,false,D)||1e8;ok(f<=p);p=f;const h=C.fps(t,w,true,D)||1e8;ok(h<=f)}ok(p>=5&&p<=15);for(const v of[NaN,-5,undefined])eq(C.fps(v,w,true,D),0)}
 ok(C.fps(60,true,false,D)>=C.fps(60,false,false,D),'fúrás közben simább, mint állva')});
const draws=(M,t0,ms)=>{let n=0;for(let t=t0;t<t0+ms;t+=1000/120)if(M.due(t))n++;return n};
t('magára hagyva fúrás közben is ritkul a rajz, az első érintésre azonnal teljes; nyomva tartott gombnál, zuhanásnál, filmnél nem ritkul',()=>{const g=boot(),sb=g.sb,S=g.T.S,M=sb.MOB;const z=()=>{S.st='D';S.set.fps=60;sb.NET.falling=false;M.inT=0;M.mvT=0;M.sv=0;M.dn=false;M.rs=false;M.acc=0;M.last=0};
 z();let n=draws(M,1e4,1000);ok(n>=58,'játék közben '+n);n=draws(M,6e4,1000);ok(n>=28&&n<=32,'1 perc után '+n);n=draws(M,3e5,1000);ok(n>=13&&n<=17,'5 perc után '+n);eq(sb.DLOG.target(),M.sv,'a napló sem jelez hamis fps-esést');
 M.inT=301010;ok(M.due(301020));eq(M.sv,0);n=draws(M,301021,1000);ok(n>=58,'érintés után '+n);
 for(const f of[()=>{M.dn=true},()=>{sb.NET.falling=true},()=>{sb.DIAG.busy=true}]){z();sb.DIAG.busy=false;f();ok(draws(M,3e5,1000)>=58)}sb.DIAG.busy=false;
 z();S.st='idle';n=draws(M,3e5,1000);ok(n<=8,'állva 5 perc után '+n);S.st='D'});
t('felhők: a napszak színe sima 2D-rajzzal kerül rájuk, a Pixi-kép csak egyszer készül',()=>{const s=rd('render/skybake.js'),b=s.slice(s.indexOf(' bakeC(dq)'),s.indexOf(' // a holdsarló'));ok(/r\.ok&&Math\.abs\(r\.k\/kk-1\)<\.25/.test(b)&&/'multiply'/.test(b)&&/'destination-in'/.test(b));eq((b.match(/SKB\.grab\(/g)||[]).length,1)});
};
