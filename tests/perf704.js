'use strict';
/* v7.04: zuhanáskori akadás – automatikus motorválasztás a teljes képkockaidő alapján (js/gfxauto.js) és noGC a zuhanás útján
   (NET.eta előre lefoglalt munkaterülettel, a járatrács egész kulcsokkal, NET.free / NET.reach closure nélkül). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z82) v7.04: zuhanáskori akadás – noGC a zuhanás útján (v7.14: a motorválasztó megszűnt)');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(|Object\.assign/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
// v7.14 (tulajdonosi döntés): a Canvas2D játékmotor megszűnt – a v7.04-es automatikus motorválasztó (js/gfxauto.js) törölve
t('v7.14: nincs motorválasztó – a js/gfxauto.js törölve, nincs GA, a lassú Pixi-képkocka nem vált motort; a draw() nem hív GA-t',()=>{
 const h=rd('index.html'),sw=rd('sw.js');ok(!fs.existsSync(__dirname+'/../js/gfxauto.js'),'a fájl törölve');ok(!/gfxauto/.test(h)&&!/gfxauto/.test(sw),'listák');
 ok(!/GA\.raf|window\.GA\b/.test(h),'a draw() nem hív GA-t');const g=boot();eq(g.sb.GA,undefined,'nincs GA');
 const G=g.sb.GFX;let f=0;G.state='run';const of=G.fail;G.fail=r=>{f++};for(let i=0;i<2000;i++)g.sb.GW.slow(40);eq(f,0,'tartósan lassú beillesztés sem vált motort');G.fail=of;
 ok(/G\.state==='run'/.test(rd('js/gfxmach.js'))&&/state==='run'/.test(h),'a Pixi-ágak csak run állapotban')});
// ---------- NET: rács, keresés, előrejelzés ----------
const shaft=(tn,o={})=>{const g=boot();g.engineOn();const S=g.T.S;S.tn=tn;S.fuel=800;S.set.sc=1;S.set.abk=o.abk===undefined?1:o.abk;S.depth=o.d||0;S.x=o.x||0;S.tr=o.tr||(S.depth>0?[['D',S.depth]]:[]);S.cg={};g.sb.NET.idx=null;return g};
t('járatrács egész kulcsokkal: NET.free / floor / ahead ugyanazt adja, mint a teljes (rács nélküli) keresés – vízszintes, függőleges, hosszú és utolsó szakasz',()=>{
 const tn=[[0,0,0,400],[0,400,300,400],[300,400,300,900],[300,900,-50,900],[-50,900,-50,2600],[-50,2600,40,2600]],g=shaft(tn.map(a=>a.slice()),{d:10}),N=g.sb.NET;
 const brute=(x,d)=>tn.some(s=>N.hit(s,x,d,0));let n=0;
 for(let x=-60;x<=320;x+=7.3)for(let d=-3;d<=2610;d+=37.7){eq(N.free(x,d),brute(x,d),'free '+x+','+d);n++}ok(n>1000);
 near(N.floor(0,10),400+2.2,1e-6,'az első akna alja (a vízszintes járat alsó éléig)');near(N.floor(-50,1000),2600+2.2,1e-6);eq(N.ahead(0,100,0,1)>290,true);
 const src=rd('js/tunnels.js'),body=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);return src.slice(i,j)};
 noGC(body(' free(x,d){',' // a szabad téren'),'NET.free');noGC(body(' reach(x,d,dx,dd){',' floor(x,d)'),'NET.reach');noGC(body(' cell(x,d){',' each('),'NET.cell');ok(!/\+','\+/.test(body(' cell(x,d){',' each(')),'nincs szöveges kulcs')});
// a v7.03-as NET.eta() (closure-ök, állapotobjektumok) – referencia az egyenértékűséghez, ugyanazokkal a képletekkel
const etaRef=(g)=>{const sb=g.sb,N=sb.NET,S=g.T.S,G=9.81,AB=40,A=Math.PI*1.85*1.85,PIS=1+4*Math.pow(1.85/2.2,2),VTOL=[5,7,8.5,10,14,20,28,40,60,90],VMIN=1.6,SAFE=3,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 if(!N.falling)return null;const h=N.ETA_H,m=g.T.mass(),k=.6*A/m*PIS,fl=N.floor(S.x,S.depth),tol=VTOL[(S.u&&S.u.h)|0]||VTOL[0],vs=.6*tol*.97,hc=N.hcap(),co=N.cool(),in0=clamp(+N.bkIn||0,0,1);
 const dist=Math.max(0,fl-S.depth),v0=Math.max(0,+N.vz||0),base={dist,v:v0};if(S.set&&S.set.abk)return Object.assign(base,{auto:true,imp:v0>.5?dist/v0:null});
 const cp=s=>({d:s.d,v:s.v,bk:s.bk,fin:s.fin,T:s.T,fd:s.fd});
 const step=(s,tgt)=>{const eff=s.T<1?1:Math.max(.4,1-(s.T-1)*.5);s.bk+=(tgt-s.bk)*Math.min(1,h/.25);s.fin+=((s.bk>.03||tgt?1:0)-s.fin)*Math.min(1,h/.08);
  const ab=s.bk*AB*eff;let a=G-k*(1+.8*s.fin)*s.v*s.v-ab;if(s.v<=0&&a<0)a=0;const man=tgt>=.9&&s.bk>.85;let vN=Math.max(0,s.v+a*h);if(s.v>=VMIN&&vN<VMIN&&!man)vN=VMIN;
  const dd=(s.v+vN)/2*h;s.T=Math.max(0,s.T+m*ab*(s.v+vN)/2*h/hc-co*h);if(s.d+dd>=fl-1e-9){s.vi=Math.max(0,vN-2.2*clamp(s.bk*1.15,0,1));s.fd+=fl-s.d;s.d=fl;return 2}
  s.d+=dd;s.v=vN;s.fd+=dd;return man&&vN<=.05?1:0};
 const landOk=s=>s.fd<SAFE||s.vi<=vs;
 const brake=s0=>{const s=cp(s0);for(let i=0;i<10000;i++){const r=step(s,1);if(r===1)return{ok:true,db:s.d-s0.d};if(r===2)return{ok:landOk(s),db:s.d-s0.d}}return{ok:true,db:s.d-s0.d}};
 const s0={d:S.depth,v:v0,bk:+N.bk||0,fin:+N.fin||0,T:+N.bkT||0,fd:+N.fd||0};if(in0>=.9){const b=brake(s0);return Object.assign(base,{brk:true,safe:b.ok})}
 const P=[cp(s0)],s=cp(s0),NN=Math.round(60/h);let imp=null,hit=null;for(let i=0;i<NN;i++){const r=step(s,in0);if(r===2){imp=(i+1)*h;hit=s;break}if(r===1)break;P.push(cp(s))}
 const ok2=!!hit&&landOk(hit);if(ok2)return Object.assign(base,{ok:true,t:imp,imp});if(!brake(P[0]).ok)return Object.assign(base,{late:true,t:0,imp});
 let lo=0,hi=P.length-1;if(brake(P[hi]).ok){if(!hit){const L=P[hi],b=brake(L);return Object.assign(base,{t:hi*h+Math.max(0,fl-L.d-b.db)/Math.max(1,L.v),imp:null})}lo=hi}
 else while(hi-lo>1){const md=(lo+hi)>>1;if(brake(P[md]).ok)lo=md;else hi=md}return Object.assign(base,{t:lo*h,imp})};
t('NET.eta() noGC-változat: minden ágban (asszisztens, fékez, sértetlen, késő, visszaszámlál, 60 mp-en túl) pontosan a v7.03-as eredményt adja',()=>{
 const cases=[{len:700,v:9,h:0,bkIn:0,abk:0},{len:700,v:30,h:9,bkIn:0,abk:0},{len:700,v:60,h:0,bkIn:0,abk:0,near:30},{len:700,v:20,h:3,bkIn:1,abk:0},{len:700,v:20,h:3,bkIn:.5,abk:0},
  {len:6000,v:12,h:2,bkIn:0,abk:0},{len:6000,v:40,h:9,bkIn:.3,abk:0,bkT:2},{len:700,v:12,h:2,bkIn:0,abk:1},{len:700,v:3,h:0,bkIn:0,abk:0,near:2},{len:6000,v:0,h:5,bkIn:0,abk:0,depth:100},{len:700,v:9,h:9,bkIn:0,abk:0,near:30}];
 const kinds=new Set();
 for(const c of cases){const g=shaft([[0,0,0,c.len]],{abk:c.abk,d:c.depth||50}),sb=g.sb,N=sb.NET,S=g.T.S;S.u.h=c.h;S.hp=100;if(c.near)S.depth=c.len+2.2-c.near;
  N.falling=true;N.vz=c.v;N.bkIn=c.bkIn;N.bk=c.bkIn*.5;N.fin=c.bkIn?.5:0;N.bkT=c.bkT||0;N.fd=c.near?40:10;
  const want=etaRef(g),got=N.eta();eq(JSON.stringify(got),JSON.stringify(want),'eset '+JSON.stringify(c));
  kinds.add(got.auto?'auto':got.brk?'brk':got.ok?'ok':got.late?'late':got.imp===null?'tul':'cd');
  // kétszer egymás után: a munkaterület újrahasználata nem szivárog át
  eq(JSON.stringify(N.eta()),JSON.stringify(want),'ismételt hívás')}
 for(const k of ['auto','brk','ok','late','cd'])ok(kinds.has(k),'lefedett ág: '+k+' ('+[...kinds]+')');
 const src=rd('js/tunnels.js'),i=src.indexOf(' eta(){'),j=src.indexOf('W.NET=NET',i),b=src.slice(i,j);
 ok(!/cp\(|\.push\(|\{d:|Object\.assign|=>/.test(b),'az eta törzsében nincs állapotobjektum, closure és tömbnövelés');ok(/new Float64Array\(EMAX\*6\)/.test(src),'előre lefoglalt pálya')});
};
