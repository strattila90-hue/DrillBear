'use strict';
/* v7.40 – átállás párhuzamos járatba koppintásra: S-kanyar (core/terrain/grid.js GRID.lane, js/gridnav.js, js/arc.js slegs, js/blade.js oldalváltás) */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z156) v7.40: S-kanyaros átállás a párhuzamos járatba');
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1};
t('GRID.lane: 4,5 / 9 / 18 / 27 m-re az S vége a járat tengelyén van; 18 m fölött egyenes a két ív között; a tervek végesek',()=>{const G=boot().sb.GRID,o={};
 for(const [p,F,mid] of[[4.5,11.906,0],[9,15.588,0],[18,18,0],[27,18,9]])for(const c of['R','L'])for(const s of[1,-1]){const sg=VX[c];eq(G.lane(o,0,200,c,200+s*p,-90,90,sg*40),0);eq(o.type,G.T_LANE);near(o.s1,0,1e-9);near(o.mid,mid,1e-6);near(F+o.s2,Math.abs(o.ex),.01);near(o.ed,200+s*p,1e-9);eq(o.d2,s>0?'D':'U');
  const L=boot.ARC||(boot.ARC=boot().sb.ARC),q=L.slegs(o);let x=0,d=200;for(const l of q){ok(l[1]>=0&&Number.isFinite(l[1]));x+=VX[l[0]]*l[1];d+=VY[l[0]]*l[1]}near(x,sg*F,.01);near(d,o.ed,1e-6);
  const B=new Float32Array(144),n=G.path(B,o);ok(n>10&&n<=72);near(B[n*2-2],o.ex,.01);near(B[n*2-1],o.ed,.01);for(let i=0;i<n*2;i++)ok(Number.isFinite(B[i]))}});
t('GRID.lane: hátsó koppintás vagy túl rövid járat elutasítva (1), túl közeli koppintásnál az S végén áll meg; később kezdődő járatnál előbb egyenesen megy; a megállás a járat végén belül marad; hibás bemenet elutasítva',()=>{const G=boot().sb.GRID,o={};
 eq(G.lane(o,0,200,'R',209,-90,90,-30),1);eq(o.type,G.T_NONE);eq(G.lane(o,0,200,'R',209,-90,90,0),1);
 eq(G.lane(o,0,200,'R',209,-90,90,9),0);near(o.ex,15.588,.01);near(o.s2,0,1e-9);
 eq(G.lane(o,0,200,'R',209,30,90,45),0);near(o.s1,30-15.588,.01);near(o.ex,45,1e-9);eq(G.lane(o,0,200,'R',209,-90,40,60),0);near(o.ex,40,1e-9);eq(G.lane(o,0,200,'R',209,-90,10,40),1);
 eq(G.lane(o,0,200,'R',200,-90,90,40),1);eq(G.lane(o,NaN,200,'R',209,-90,90,40),1);eq(G.lane(o,0,200,'',209,-90,90,40),1);eq(G.lane(o,0,200,'R',Infinity,-90,90,40),1)});
// valódi játékciklus: a gép az S.tn[1] járat végén áll / halad, koppintás a párhuzamos járatra
function world(cur,p,o={}){const g=boot({seed:1,oldv:1}),T=g.T,S=T.S;S.u.f=T.HD.length-1;S.u.d=9;S.u.h=8;S.u.t=5;g.engineOn();S.set.sc=1;S.set.grid=1;S.set.arc=0;S.fuel=1e6;S.st='idle';S.ahd=cur;S.cg={};g.sb.on('step',()=>{S.cg={}});
 const v=VY[cur]!==0,sg=v?VY[cur]:VX[cur],a0=v?700:9*sg,px=v?9:0,pd=v?0:670.5,P=(a,b)=>v?[px+b,a]:[a,pd+b],seg=(a,b,c)=>[...P(a,c),...P(b,c)];
 [S.x,S.depth]=P(a0,0);S.tn=[seg(a0-60*sg,a0,0),seg(a0+(o.from||-60)*sg,a0+90*sg,p)].concat(o.tn?o.tn(P,a0,sg):[]);S.tr=[[cur,60]];
 return{g,T,S,P,sg,a0,v,F:n=>g.frames(n,1000/30),al:()=>((v?S.depth:S.x)-a0)*sg,of:()=>v?S.x-px:S.depth-pd}}
function run(cur,p,ahead,mv){const w=world(cur,p),{g,T,S,F}=w,G=g.sb.GRN,A=g.sb.ARC,LK=g.sb.LK;if(mv){T.go(cur);F(60)}const a=w.al(),[mx,md]=w.P(w.a0+(a+ahead)*w.sg,p),r={ok:G.target(mx,md),ab:0,fall:0,over:0,i:0,n0:S.tn.length};
 while(r.i<90*30&&(G.act||A.pl||r.i<5)){F(1);r.i++;r.ab|=LK.last.ab|(LK.st.ph===3&&LK.last.ab);if(g.sb.NET.falling)r.fall=1;r.over=Math.max(r.over,Math.abs(w.of())-Math.abs(p))}
 r.t=r.i/30;r.al=w.al()-a;r.of=w.of();r.st=S.st;r.ahd=S.ahd;F(90);r.al2=w.al()-a;r.of2=w.of();return r}
const chk=(r,cur,p,ah)=>{const m=JSON.stringify(r);ok(r.ok,'elfogadva '+m);eq(r.ab,0);eq(r.fall,0);eq(r.st,'idle');eq(r.ahd,cur);near(r.of,p,.05);ok(Math.abs(r.al-ah)<=2.3,'a koppintott pontnál '+m);near(r.al2,r.al,.05);near(r.of2,r.of,.05);ok(r.over<.05,'nem lő túl '+m);ok(r.t<60,m)};
for(const p of[4.5,9,20,45])t('átállás menet közben, jobbra, '+p+' m-rel lejjebb: a járat tengelyén, a haladási irányba nézve, a koppintott pontnál áll meg',()=>chk(run('R',p,36,1),'R',p,36));
t('átállás állóhelyből, balra, 9 m-rel feljebb',()=>chk(run('L',-9,30,0),'L',-9,30));
t('átállás függőleges aknák között lefelé: nem zuhan le, a koppintott mélységben megáll',()=>chk(run('D',9,36,1),'D',9,36));
t('átállás függőleges aknák között felfelé',()=>chk(run('U',-9,36,0),'U',-9,36));
t('elutasítás: a gép mögé koppintva, ill. másik üreg a két járat között – a gép nem indul el; más irányú járatra a régi célzás él',()=>{
 let w=world('R',18),G=w.g.sb.GRN;eq(G.lane(...w.P(w.a0-20,18)),1);eq(G.act,0);eq(w.S.st,'idle');ok(!w.g.sb.ARC.pl);
 w=world('R',18,{tn:(P,a0)=>[[a0+9,679.5,a0+9,679.6],[a0+4,679.5,a0+40,679.5]]});G=w.g.sb.GRN;eq(G.lane(...w.P(w.a0+36,18)),2);eq(G.act,0);eq(w.S.st,'idle');
 w=world('R',18,{tn:(P,a0)=>[[a0+27,650,a0+27,680]]});G=w.g.sb.GRN;eq(G.lane(w.a0+27,660),-1);eq(G.lane(w.a0-20,670.5),-1);eq(G.lane(w.a0+20,600),-1)});
t('beragadás-őr: ha az S-ben semmi sem marható ki, a forduló S_STALL_S után megszakad, és a gép továbbmegy (nem áll örökre)',()=>{const w=world('R',9),{g,S,F}=w,LK=g.sb.LK,D=g.sb.LKDATA;ok(g.sb.GRN.target(...w.P(w.a0+36,9)));g.sb.CUTP.carve=()=>0;let ab=0;const a=LK.abort;LK.abort=x=>{ab=ab||x;a(x)};for(let i=0;i<60*30&&g.sb.GRN.act;i++)F(1);eq(ab,4);eq(S.st,'idle');near(w.of(),9,.05)});
t('kézi irányparancs átállás közben átveszi a vezetést; az S terve a mentésből visszaáll',()=>{const w=world('R',9),{g,T,S,F}=w,G=g.sb.GRN,A=g.sb.ARC,LK=g.sb.LK;ok(G.target(...w.P(w.a0+36,9)));F(90);ok(A.pl&&A.pl.pd==='D');LK.save();const a=JSON.parse(JSON.stringify(S.apl));eq(a.pd,'D');ok(a.th>0);
 const pl=A.pl;A.pl=null;LK.kill();S.apl=a;ok(LK.restore());eq(A.pl.pd,'D');near(A.pl.th,pl.th,1e-9);eq(A.pl.legs.length,pl.legs.length);S.apl={...a,pd:'X'};A.pl=null;ok(!LK.restore());T.go('idle');eq(G.act,0)});
t('bekötés: a két üzenet minden nyelven megvan',()=>{const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),s=r('js/gridnav.js');for(const m of['Cannot change over here – tap the tunnel ahead of the machine, where it is long enough.','Another cavity lies in the way – the machine cannot change over here.']){ok(s.includes(m),m);for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru'])ok(r('lang/'+l+'.js').includes('"'+m+'":"'),l+': '+m)}})};
