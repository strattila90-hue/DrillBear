'use strict';
/* v8.34: a diagnosztika négy pontja – fekete háttér és lebegő ásványok, melegedés, vulkáni hő, zöld lépcsők és mérőeszközök. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
group('Z834) v8.34: elhúzott kamera, domboldali ásványok, melegedés, vulkáni hő, diagnosztika');

t('takarás: sík vagy emelkedő talajnál 1, a levegőbe kerülő darabnál 0, közte folyamatos; hibás bemenetre véges',()=>{const G=boot().sb.GLN,F=boot().sb.GNDDATA.COVER_M;
 eq(G.cover(0,5,0),1);eq(G.cover(2,1,-30),1);eq(G.cover(10,1,20),0);eq(G.cover(21,1,20),0);near(G.cover(21+F/2,1,20),.5,1e-9);eq(G.cover(40,1,20),1);
 for(const a of[[NaN,1,5],[1,NaN,5],[1,1,NaN],[0,0,0]]){const v=G.cover(...a);ok(v>=0&&v<=1,a+'')}});
t('ásványdarab a lejtő fölött nem rajzolódik, a talajban igen; a fényudvar is követi',()=>{const g=boot(),O=g.sb.ORB,H=g.sb.HILL;H.e0=H.E(775);
 let m=0;for(let x=775;x>600;x--)if(H.e0-H.E(x)>18){m=x;break}ok(m>0);ok(H.cov(m,6,1)===0,'levegőben');ok(H.cov(m,40,1)===1,'mélyen a talajban');eq(H.cov(775,6,1),1);
 const vis=O.vis,okf=O.ok,img=O.img;O.ok=()=>true;O.img=[{}, {}, {}, {}];O.vis=()=>{O.n=0;O.gn=0;O.put(m,6,0,2,1,0,1,0,0,1);O.put(m,40,0,2,1,0,1,0,0,1);O.GX[0]=m;O.GD[0]=6;O.GS[0]=2;O.gn=1;return O.n};
 let n=0;const x={save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(){n++},globalAlpha:1};O.c2d(x,200,300,775,0,10,400,600);eq(n,1);n=0;O.gsp={};O.glow(x,200,300,775,0,10,400,600);eq(n,0);O.vis=vis;O.ok=okf;O.img=img});
t('homokcsempék: a látható tartomány akkor is teljes, ha a kamera közepe a képen kívül van',()=>{const C=boot().sb.YRDC,D=boot().sb.YARDDATA;
 for(const cx of[-900,-300,0,200,400,900,1500])for(const rx of[-124,749]){const w=400,K=10,a=C.first(rx,cx,K)*D.TILE,b=(C.last(rx,cx,w,K)+1)*D.TILE;for(const f of[1,C.fz(D.ZT)]){ok(a<=rx-cx/(K*f)+1e-9,'bal '+cx);ok(b>=rx+(w-cx)/(K*f)-1e-9,'jobb '+cx)}}});
t('ránagyított gép: húzás után is a kirajzolt képen belül marad a látható rész, a világ az ujjal együtt mozog',()=>{const g=boot(),Z=g.sb.ZM,L=g.sb.LOOK,w=400,h=600,x={setTransform(){}};Z.au=1.7;Z.z=1.7;Z.t=1;
 for(const px of[0,229,459,-459])for(const py of[0,300,-300]){L.px=px;L.py=py;Z.mcx=168+px;Z.apply(x,1,w/2+px,h/2+py,w,h);const l=-Z.atx/Z.az,r=(w-Z.atx)/Z.az,t0=-Z.aty/Z.az,b=(h-Z.aty)/Z.az;ok(l>=-1&&r<=w+1&&t0>=-1&&b<=h+1,[px,py,l,r,t0,b].join(' '))}
 L.px=L.py=0;L.zo=1;L.W0=w;L.H0=h;L.pan(17,0);near(L.px,10,1e-9);L.reset();Z.au=Z.z=1;Z.az=1});
t('melegedés: „kijelző saját” mellett is 60 fps a túlterhelt vagy meleg telefonon; lehűlve vagy új választásnál vissza',()=>{const g=boot(),X=g.sb,G=X.Gov,H=X.HEAT;g.T.S.set.fps=0;X.DLOG.P.hz=120;G.setMode('a');eq(X.MOB.fps(),0);G.rs=G.RS.length-1;for(let i=0;i<700;i++)G.frame(14.5);eq([G.c60,G.lr,X.MOB.fps()],[1,0,60]);for(let i=0;i<700;i++)G.frame(30);eq(G.lr,0,'30-ra kézi 0 mellett nem esik');
 X.MOB.set('fps',0);eq(X.MOB.fps(),0);H.set({temp:39.9,status:0},1);eq(X.MOB.fps(),0);H.set({temp:40.2,status:0},2);eq(X.MOB.fps(),60);H.set({temp:38.5,status:0},3);eq(X.MOB.fps(),60,'hiszterézis');H.set({temp:37,status:0},4);eq(X.MOB.fps(),0);H.set({temp:30,status:2},5);eq(X.MOB.fps(),60);H.set({temp:NaN,status:0},6);eq(X.MOB.fps(),60,'hibás mérés nem vált');H.hot=false;
 g.T.S.set.fps=30;H.hot=true;eq(X.MOB.fps(),30);H.hot=false});
t('domboldal: a homokkal takart, üres WebGL-menet kimarad; a bázis és az úton lévő vonat közelében nem',()=>{const X=boot().sb,B=X.GBASE,V={rx:745,cx:200,w:400,K:10};const A=X.SYARD.A;X.SYARD.A=1;const tp=X.DEP.trainPhase;X.DEP.trainPhase=()=>null;eq(B.bare(V),true);eq(B.bare({...V,rx:345}),false);X.DEP.trainPhase=()=>({f:.4});eq(B.bare(V),false);X.DEP.trainPhase=()=>null;X.SYARD.A=.5;eq(B.bare(V),false);X.SYARD.A=A;X.DEP.trainPhase=tp});
t('vulkáni hő: sekélyen korlátozott kopás, lefelé folytonosan erősödik; a mélység saját hőjére és nyomására a régi képlet; 0, NaN, ∞ véges',()=>{const X=boot().sb,V=X.VHT,D=X.VHTDATA;
 near(V.rate(1.36,3,false),.02+.2*1.36,1e-12);eq(V.rate(0,3,true),0);eq(V.rate(-1,3,true),0);near(V.rate(1.36,0,true),D.CAP,1e-12);near(V.rate(.05,3,true),.03,1e-12,'a kisebb kopás marad');near(V.rate(9,D.SOFT_M,true),V.rate(9,D.SOFT_M,false),1e-12);
 let p=0;for(let d=0;d<=70;d+=1){const v=V.rate(5,d,true);ok(v>=p);p=v}for(const a of[[NaN,3,true],[Infinity,3,false],[2,NaN,true],[2,Infinity,true]])ok(Number.isFinite(V.rate(...a)),a+'');
 ok(V.vol(925,3,20,105,0));ok(!V.vol(925,3,200,105,0));ok(!V.vol(925,3,20,105,1.2));ok(!V.vol(925,80,20,105,0));
 let hp=100,s=0,d=0;while(hp>0&&s<200){const dt=1/60;d+=dt;s+=dt;hp-=V.rate(1.36,d,true)*60*dt}ok(s>=18,'1 m/s-mal folyamatosan lefelé: '+s.toFixed(1)+' mp');
 ok(/VHT\.rate/.test(rd('index.html'))&&/VHT\.rate/.test(rd('js/warn.js')),'a számláló és a kopás közös képlet')});
t('forró talaj: a felszínen előre figyelmeztet, koppintásra elhallgat, elhagyva újra él; biztonságos helyen és Sandboxban nincs',()=>{const g=boot(),X=g.sb,S=g.T.S,W=X.WRN;S.u.h=0;S.depth=0;S.st='idle';S.x=925;const v=W.soil();ok(v&&v.T>v.lim);const p=W.pick();eq([p.k,p.lv],['soil',3]);ok(/FORRÓ TALAJ/.test(p.t));W.cur=p;ok(W.act());eq(W.soil(),null);S.x=200;eq(W.soil(),null);S.x=925;ok(W.soil());S.sbx=1;eq(W.soil(),null);S.sbx=0;S.x=-1000+800;eq(W.soil(),null);
 for(const l of['de','sk','cs','uk','ru','ar','zh','ja','hi','es']){const T=boot({store:{du_lang:l}}).sb.I18N.tr,s=T('{i:flame} HOT GROUND: 248 °C, your armor withstands 105 °C. Do not drill down here!');ok(!/HOT GROUND/.test(s)&&/248/.test(s)&&/105/.test(s),l+': '+s)}});
t('diagnosztika: az értékelés a beállított célhoz mér; az új Depónál nem a régi számai állnak; az (f) képkockánként egy egységet öblít',()=>{const X=boot({dp2:1}).sb,D=X.DIAG;ok(/Kiváló/.test(D.verdict(60,'hu',60)));ok(/nem éri el/.test(D.verdict(60,'hu',120)));ok(/Kiváló/.test(D.verdict(117,'hu',120)));ok(/Lassú/.test(D.verdict(20,'hu',120)));ok(/Kiváló/.test(D.verdict(57,'hu')));
 eq(D.d2(),true);eq(boot().sb.DIAG.d2(),false);const tx=D.text(D.report(),'hu');ok(/Depó 2\.0/.test(tx),"d2");ok(!/— Depó \(GDEP\) —/.test(tx),"gdep");
 const P=X.FPR;P.start();P.fl=true;P.fx={canvas:{}};let n=0;const f0=P.flush;P.flush=()=>{n++};const a=P.slot('a!'),b=P.slot('b!');for(let i=0;i<40;i++){P.enter(P.top);P.enter(a);P.enter(b);P.leave();P.leave();P.leave()}P.flush=f0;ok(n>40&&n<=84,'öblítés: '+n+' / 40 képkocka');const r=P.stop();P.fl=false;ok(r.gpu.length<=14)});
};
