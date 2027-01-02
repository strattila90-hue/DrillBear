/* A kanyarodás mérése a játék valódi főhurkával, böngésző nélkül (docs/TERV_kanyar.md).
   node tools/perf/turn.js <szint,szint> <mélység m> <a nyíl nyomásainak száma: 1,2,3 = 36, 18, 9 m> [v = képkockánkénti napló]
   Irány: FROM=D TO=R (D, U, L, R); másik mappa mérése: ROOT=<mappa>. 16,7 ms-os képkockákkal számol. */
const{boot}=require(require('path').resolve(process.env.ROOT||require('path').join(__dirname,'../..'),'tests/harness.js')),vm=require('vm');
const lvs=(process.argv[2]||'0').split(',').map(Number),dep=+process.argv[3]||671,taps=(process.argv[4]||'1,2,3').split(',').map(Number),V=process.argv[5]==='v';
const from=process.env.FROM||'D',to=process.env.TO||'R';
const deg=180/Math.PI,ev=(g,s)=>vm.runInContext(s,g.sb);
function rig(l){const g=boot({pace:1,seed:8}),S=g.T.S;for(const k in S.u)S.u[k]=l;S.hf=l;S.hw=0;S.pdl=+process.env.PDL||0;g.engineOn();S.set.auto=0;S.set.ep=0;S.set.grid=1;S.set.arc=0;S.x=0;S.depth=S.max=dep;S.tn=[[0,0,0,dep,1]];S.tr=[['D',dep]];if(from!=='D'){const q=from==='R'?60:-60;S.tn.push([0,dep,q,dep,1]);S.tr.push([from,60]);S.x=q}S.st='idle';S.ahd=from;return g}
for(const l of lvs)for(const nt of taps){const g=rig(l),S=g.T.S,X=g.sb,F=()=>{S.cg={};S.hw=0;S.hp=100;g.engineOn();S.fuel=g.T.tank();const e=g.frames(1,16.7);if(e.length)throw Error(e[0])};
 const tap=d=>{X.JOY.press(d);X.JOY.release()};tap(from);for(let i=0;i<90;i++)F();let x=S.x,y=S.depth;for(let i=0;i<60;i++)F();const v0=Math.hypot(S.x-x,S.depth-y);
 for(let i=0;i<nt;i++)tap(to);const R=X.ARC.pl&&X.ARC.pl.R,ap=X.ARC.pl&&X.ARC.pl.a1?X.ARC.pl.rem:0;const hz=()=>{const J=X.LKV.on?X.LKV.O:null;return J?Math.atan2(J[7],J[6])*deg:NaN};
 let bad=0,us=0,uc=0;const cap0=X.LK.cap;X.LK.cap=(a,b,c)=>{const t=process.hrtime.bigint(),r=cap0(a,b,c);const q=Number(process.hrtime.bigint()-t)/1e3;us+=q;uc++;return r};const rows=[];let n=0,px=S.x,py=S.depth,dx0=ev(g,'rx'),dy0=ev(g,'ry'),pa=ev(g,'ang')*deg,h0=null,ph=NaN;const t={v1:0,end:0,out:0};const arcL=()=>X.ARC.pl?1:0;let seen=0;
 while(n<60*200){F();n++;const d=Math.hypot(S.x-px,S.depth-py),rx=ev(g,'rx'),ry=ev(g,'ry'),dv=Math.hypot(rx-dx0,ry-dy0),a=ev(g,'ang')*deg,h=hz();px=S.x;py=S.depth;dx0=rx;dy0=ry;
  rows.push({n,d,dv,a,h,ja:X.LKV.ja*deg,ph:X.LK.st.ph,on:X.LK.on&&!X.LK.arm,pl:!!X.ARC.pl,lkv:X.LKV.on,eIn:X.LK.st.eIn,kv:X.LK.kv,st:S.st,wob:0});if(X.ARC.pl)seen=1;if(X.LK.on&&!X.LK.arm&&X.LK.st.ph==2){const e=X.LK.env,o=new Float64Array(12),t=new Float64Array(4),T2=new Float64Array(2);X.PDLG.locate(X.LK.P,X.LK.Lc,e.n,S.x,S.depth,T2);X.ART.pose(X.LK.P,X.LK.Lc,e.n,T2[0],e.A,o,t);if(!X.ART.bodyOK(e.AE,o,new Float64Array(128)))bad++}
  if(seen&&!X.ARC.pl&&!t.end)t.end=n;if(seen&&!X.ARC.pl&&!X.LK.on&&!X.LKV.on){t.out=n;break}}
 const arc=rows.filter(r=>r.pl),vv=arc.map(r=>r.dv*60),st=arc.filter(r=>r.d<1e-6).length;let run=0,mxr=0,runs=0;for(const r of arc){if(r.d<1e-6){run++;if(run===1)runs++;mxr=Math.max(mxr,run)}else run=0}
 const mean=vv.reduce((a,b)=>a+b,0)/vv.length,sd=Math.sqrt(vv.reduce((a,b)=>a+(b-mean)**2,0)/vv.length);
 // orr szöge (a pályáé): szögsebesség és rántás
 let w=[],p=null;for(const r of rows){if(!isFinite(r.h)){p=null;continue}if(p!==null){let d=r.h-p;while(d>180)d-=360;while(d<-180)d+=360;w.push(d*60)}p=r.h}
 const wa=w.map(Math.abs),wm=Math.max(...wa);let jk=0;for(let i=1;i<w.length;i++)jk=Math.max(jk,Math.abs(w[i]-w[i-1]));const wzero=wa.filter(q=>q<.5).length;
 // első látható fordulás
 const a0=rows[0].h,f=(q)=>{for(const r of rows)if(isFinite(r.h)&&Math.abs(r.h-(a0===a0?a0:90))>q)return r.n/60;return NaN};
 const turnSpan=rows.filter(r=>isFinite(r.h)&&Math.abs(Math.abs(r.h)-90)>2&&Math.abs(r.h)>2&&Math.abs(r.h)<178);
 console.log(`szint ${l}  ${dep} m  R${R} nekif ${ap.toFixed(1)} m | egyenesben ${v0.toFixed(2)} m/s | ív ${(arc.length/60).toFixed(1)} s (ideális ${((ap+R*Math.PI/2)/v0).toFixed(1)}) áll ${(st/arc.length*100).toFixed(0)}% ${runs}× max ${(mxr/60).toFixed(2)} s | rajzolt v átl ${mean.toFixed(2)} szórás ${(sd/mean*100).toFixed(0)}% | első 3°: ${f(3).toFixed(2)} s | ω max ${wm.toFixed(0)}°/s ugrás ${jk.toFixed(0)}°/s | csukló max ${Math.max(...rows.map(r=>Math.abs(r.ja))).toFixed(1)}° | farok kint ${(t.out/60).toFixed(1)} s megszakítva ${X.LK.last.ab} | test kőzetben ${bad} kép | kimarás ${X.LK.last.depth.toFixed(2)} m, ${X.LK.last.cells} cella, pajzs ${X.LK.last.maxIn.toFixed(2)} | LK.cap ${(us/uc).toFixed(0)} µs | fb ${X.LK.st.fb|0}`);
 if(V)for(const r of rows.filter((_,i)=>i%(+process.env.EV||6)===0))console.log((r.n/60).toFixed(2),'d',(r.d*60).toFixed(2),'dv',(r.dv*60).toFixed(2),'h',r.h.toFixed(1),'ang',r.a.toFixed(1),'ja',r.ja.toFixed(1),'ph',r.ph,'pl',+r.pl,'eIn',r.eIn.toFixed(2),'kv',r.kv.toFixed(2),r.st)}
