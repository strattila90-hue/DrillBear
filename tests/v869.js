'use strict';
/* v8.69 – ÁLL gomb: rövid, látható fékezés a felszínen; az ellenkező nyíl nyomva tartva végigfékez */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.69) ÁLL gomb, fékezés');
const W=boot().sb,D=W.DRVC,DD=W.DRIVEDATA,fin=Number.isFinite;
t('fékezés képlete: egyenletesen nulláig, a lépésköztől függetlenül; a 3. fokozatból is legfeljebb 1 mp; 0, negatív, NaN, óriási lépés',()=>{
 const T=k=>{let n=0;while(k>0&&n<1e4){const q=D.brake(k,1/60);ok(q<k&&q>=0);k=q;n++}return n/60};for(const g of[1,2,3])ok(T(DD.GEAR[g])<=1,'fokozat '+g);ok(T(DD.GEAR[3])>.6,'látszik, hogy fékez');
 let a=1.7,b=1.7;for(let i=0;i<30;i++)a=D.brake(a,1/60);for(let i=0;i<5;i++)b=D.brake(b,.1);near(a,b,1e-9);
 eq(D.brake(1,0),1);eq(D.brake(0,.1),0);eq(D.brake(-3,.1),0);eq(D.brake(NaN,.1),0);eq(D.brake(1,NaN),0);eq(D.brake(1,-1),0);eq(D.brake(1,3600),0);eq(D.brake(Infinity,.1),0)});

const rig=()=>{const g=boot({pace:1}),S=g.T.S;for(const k of['d','h','t','c','f'])S.u[k]=4;S.set.auto=0;S.set.ep=0;S.x=60;S.depth=0;S.tn=[];S.tr=[];S.st='idle';g.engineOn();S.fuel=g.T.tank();return g};
const run=(g,n,f)=>{for(let i=0;i<n;i++){const S=g.T.S;g.engineOn();const e=g.frames(1,16.7);if(e.length)throw new Error(e[0]);if(f&&f(i))return i+1}return n};
const tap=(g,d)=>{g.sb.JOY.press(d);g.sb.JOY.release()},go3=(d)=>{const g=rig();for(let i=0;i<3;i++)tap(g,d||'R');run(g,300);return g};
const speeds=(g,n)=>{const v=[];let x=g.T.S.x;run(g,n,()=>{v.push(Math.abs(g.T.S.x-x));x=g.T.S.x;return g.T.S.st==='idle'});return v};

t('a 3. fokozatból egyetlen ÁLL megállít: fokozatosan, 1 mp-en belül, és állva is marad',()=>{const g=go3(),S=g.T.S,J=g.sb.JOY;ok(J.rolls(),'gurul');const a=S.x;tap(g,'U');eq(S.st,'R','még gurul');ok(J.br);const v=speeds(g,120);eq(S.st,'idle');ok(v.length<=62&&v.length>=40,'képkocka: '+v.length);
 for(let i=2;i<v.length;i++)ok(v[i]<=v[i-1]+1e-9,'nem gyorsul '+i);ok(v[3]>v[v.length-3]*2,'látható lassulás');ok(S.x>a);eq(J.g,0);eq(J.dir,null);eq(J.br,false);eq(J.act(),null);const x=S.x;run(g,60);eq(S.x,x);eq(S.st,'idle')});
t('bármelyik fokozatból, balra is; kétszer megnyomva sem indul el és nem zavarja meg',()=>{for(const d of['L','R'])for(const n of[1,2]){const g=rig(),S=g.T.S;for(let i=0;i<n;i++)tap(g,d);run(g,300);tap(g,'U');tap(g,'U');run(g,70);eq(S.st,'idle',d+n);eq(g.sb.JOY.g,0)}});
t('ellenkező nyíl: röviden egy fokozatot lassít, nyomva tartva végigfékez; az 1. fokozatról is megáll',()=>{let g=go3(),S=g.T.S,J=g.sb.JOY;tap(g,'L');eq(J.g,2);run(g,60);eq(S.st,'R');ok(!J.br);
 J.press('L');eq(J.g,1);run(g,10);ok(!J.br,'rövid nyomás még nem fékez');run(g,10);ok(J.br,'tartva fékez');run(g,60);eq(S.st,'idle');J.release();run(g,30);eq(S.st,'idle','nem indul el visszafelé');
 g=go3('L');S=g.T.S;J=g.sb.JOY;for(let i=0;i<3;i++)tap(g,'R');eq(S.st,'L','fékezve áll meg');ok(J.br);run(g,70);eq(S.st,'idle')});
t('fékezés közben: ugyanaz a nyíl elengedi a féket, a másik irány és a LE a megállás után indul',()=>{let g=go3(),S=g.T.S,J=g.sb.JOY;tap(g,'U');run(g,15);tap(g,'R');ok(!J.br);eq(J.g,1);run(g,120);eq(S.st,'R');near(J.rv,DD.GEAR[1],1e-6);
 g=go3();S=g.T.S;J=g.sb.JOY;tap(g,'U');run(g,10);tap(g,'L');eq(S.st,'R','előbb megáll');run(g,90);eq(S.st,'L');eq(J.g,1);
 g=go3();S=g.T.S;J=g.sb.JOY;tap(g,'U');run(g,10);tap(g,'D');eq(S.st,'R');run(g,90);eq(S.st,'D')});
t('FEL vagy ÁLL: állva, felállításkor és a föld alatt FEL, gurulás közben ÁLL; állva az ÁLL helye nem indít',()=>{const g=rig(),S=g.T.S,J=g.sb.JOY;eq(J.rolls(),false);J.press('U');eq(S.st,'idle');J.release();tap(g,'R');eq(J.rolls(),true);S.st='D';eq(J.rolls(),false);S.st='H';eq(J.rolls(),true);S.st='R';S.depth=40;eq(J.rolls(),false);S.depth=0;S.st='idle';eq(J.rolls(),false)});
t('szélső esetek: épp megforduló vagy még nem mozduló gép azonnal áll; hosszú kimaradás; elfogyó üzemanyag; külső parancs; lecsúszó ujj',()=>{let g=rig(),S=g.T.S,J=g.sb.JOY;tap(g,'R');tap(g,'U');eq(S.st,'idle','még nem mozdult');eq(J.br,false);
 g=go3();S=g.T.S;J=g.sb.JOY;J.brake();eq(J.k(3600),0);eq(S.st,'idle');eq(J.br,false);
 g=go3();S=g.T.S;J=g.sb.JOY;J.brake();run(g,3);S.st='idle';run(g,2);eq(J.br,false);eq(J.nx,null);tap(g,'R');run(g,60);eq(S.st,'R');
 g=go3();S=g.T.S;J=g.sb.JOY;J.brake();run(g,3);g.T.go('L');run(g,3);eq(J.br,false);eq(S.st,'L');
 g=go3();S=g.T.S;J=g.sb.JOY;J.press('U');run(g,5);const k=J.rv;ok(k>.5);J.abort();eq(S.st,'R','fékezve áll meg, nem rántva');ok(J.br);run(g,70);eq(S.st,'idle')});
t('billentyűzet: a Szóköz fékez, az ellenkező nyíl nyomva tartva végigfékez',()=>{const key=(g,c,up)=>{const e={code:c,preventDefault(){}};if(up!==1)g.sb.KB.down(e);if(up!==0)g.sb.KB.up(e)};let g=rig();g.sb.performance={now:()=>g.now()};let S=g.T.S,J=g.sb.JOY;for(let i=0;i<3;i++)key(g,'KeyD');run(g,300);eq(J.g,3);key(g,'Space');eq(S.st,'R');ok(J.br);run(g,70);eq(S.st,'idle');
 for(let i=0;i<3;i++)key(g,'KeyD');run(g,300);key(g,'KeyA',0);run(g,10);ok(!J.br);run(g,10);ok(J.br);key(g,'KeyA',1);run(g,70);eq(S.st,'idle');
 key(g,'KeyD');key(g,'KeyD');run(g,200);key(g,'KeyA');eq(J.g,1);run(g,60);eq(S.st,'R','rövid nyomás után nem fékez')});
t('föld alatt az ÁLL hívás azonnal megállít, mint eddig; állva nincs teendő',()=>{const g=rig(),S=g.T.S,J=g.sb.JOY;S.depth=90;S.tn=[[60,0,60,90,0]];S.tr=[['D',90]];S.ahd='D';tap(g,'D');run(g,10);eq(S.st,'D');ok(J.stop());eq(S.st,'idle');eq(J.stop(),false)});
t('a műhelyhez guruló gépet is fékezve állítja meg',()=>{const g=boot({erect:1,pace:1}),S=g.T.S,J=g.sb.JOY,B=g.sb.WBAY;g.engineOn();S.depth=0;S.x=150;S.tr=[];S.fuel=900;S.st='idle';S.set.ep=0;S.set.auto=0;run(g,3);B.ask(()=>{});ok(B.act);let n=0;while(n++<600&&!(B.spd()>3))run(g,1);ok(B.act&&B.spd()>3);eq(J.rolls(),true);tap(g,'U');eq(B.act,0);ok(J.br);ok(S.st!=='idle');const v=speeds(g,90);eq(S.st,'idle');ok(v.length>3&&v.length<62,'képkocka '+v.length)});
/* ---- együtt mozgó test ---- */
t('bólintás: a rátétek (gáztartály, orr, tető) leképezése pontosan a festett testét követi, tükrözve is; nyugalomban, hibás értéknél változatlan',()=>{const B=W.SUSPB,px=B.piv(),py=B.pivY(),at=(m,a,b)=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f];
 for(const sx of[14,-14])for(const r of[0,.12])for(const al of[.047,-.047]){const c=Math.cos(r),s=Math.sin(r),m={a:sx*c,b:sx*s,c:-14*s,d:14*c,e:206,f:330};B.al=al;const q=B.body(m);ok(q!==m);
  for(const [a,b] of[[-10.8,-.3],[-6,-.3],[-1,0],[-9,-2.1],[px,py]]){const C=Math.cos(al),Z=Math.sin(al),dx=a-px,dy=b-py,w=at(m,px+dx*C-dy*Z,py+dx*Z+dy*C),g=at(q,a,b);near(g[0],w[0],1e-9);near(g[1],w[1],1e-9)}
  const k=at(q,-1,0),n=at(m,-1,0);ok(Math.hypot(k[0]-n[0],k[1]-n[1])>5,'az orr valóban elmozdul')}
 const m={a:14,b:0,c:0,d:14,e:1,f:2};for(const al of[0,NaN,Infinity]){B.al=al;eq(B.body(m),m)}B.al=.04;eq(B.body(null),null);ok(B.body(m)===B.body(m),'nem foglal új objektumot');ok(B.body(m)!==B.mrot(m));B.al=0;
 ok(/BMX=bodyM\(x,B0,1,1\)\|\|BMX;if\(window\.SUSPB\)BMX=SUSPB\.body\(BMX\)/.test(rd('index.html')),'bekötve')});
t('bólintás: a fékpofák és a csukló rajza is a dőlt testen ül, és a vászon állapota utána változatlan',()=>{const A=W.JSK,B=W.SUSPB,J=W.JKT,h0=A.hw0,up=J&&J.up,log=[];let d=0;const x={save(){d++},restore(){d--},translate(a,b){log.push(['t',a,b])},rotate(a){log.push(['r',a])}};
 try{if(J)J.up=()=>0;A.hw0=()=>{log.push(['rajz',d])};B.cur=1;B.al=.03;A.hw(x,0,0);eq(d,0);eq(JSON.stringify(log),JSON.stringify([['t',B.piv(),B.pivY()],['r',.03],['t',-B.piv(),-B.pivY()],['rajz',1]]));
  log.length=0;B.al=0;A.hw(x,0,0);eq(JSON.stringify(log),'[["rajz",0]]');log.length=0;B.al=.03;B.cur=0;A.hw(x,0,0);eq(JSON.stringify(log),'[["rajz",0]]','a Műhely és a sütés rajza nem dől')}finally{A.hw0=h0;if(J)J.up=up;B.cur=0;B.al=0}});
t('a gomb: mindkét felirat benne van, a piros állapot csak osztályváltás; a forró ág nem foglal; a szöveg minden nyelven megvan',()=>{const J=W.JOY,h=J.btn('U');ok(/FEL|UP/.test(h)&&/ÁLL|STOP/.test(h)&&/\{i:stop\}/.test(h));ok(!/kpS/.test(J.btn('D')));const c=rd('ui/screens/dash.css');ok(/\.kpB\.stp\{/.test(c));
 const s=rd('js/joy.js');for(const nm of[' k(dt){',' rolls(){']){const i=s.indexOf(nm);ok(i>0,nm);const b=s.slice(i,s.indexOf('\n',i));ok(!/=>|\bnew\b|=\s*\[|\(\[/.test(b),nm)}
 for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru'])ok(rd('lang/'+l+'.js').includes('"STOP":"'),l)});
};
