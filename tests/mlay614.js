'use strict';
/* v6.14: a gép három rétege (js/mlayer.js) – statikus test gyorsítótárból → lánctalp → elülső mozgó réteg (Z64). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z64) v6.14: a gép három rétege');
// rajzművelet-rögzítő vászon: a festő műveletek neve + számai (+ a festés stílusa); állapot-műveletek nélkül
const rec=()=>{const L=[],grad={addColorStop(){}};const h={get(o,k){if(k==='L')return L;if(k==='canvas')return{width:100,height:100};if(k in o)return o[k];
  return(...a)=>{if(/^create/.test(k))return grad;if(k==='getTransform')return{a:40,b:0,c:0,d:40,e:0,f:0,inverse(){return this},multiply(){return this},scale(){return this}};if(k==='measureText')return{width:1};
   if(/^(save|restore|clip|beginPath|closePath|setLineDash)$/.test(k))return;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))L.bad=(L.bad||0)+1;
   const st=/^(fill|fillRect|fillText)$/.test(k)?'|'+String(o.fillStyle):/^(stroke|strokeRect)$/.test(k)?'|'+String(o.strokeStyle)+'|'+o.lineWidth:'';
   L.push(k+'('+a.map(v=>typeof v==='number'?v.toFixed(4):typeof v==='object'?'o':String(v)).join(',')+')'+st)}},set(o,k,v){o[k]=v;return true}};
 return new Proxy({globalCompositeOperation:'source-over',globalAlpha:1,fillStyle:'#000',strokeStyle:'#000',lineWidth:1},h)};
// a gép képekből (a teszt-környezetben a képek „betöltöttek”), rögzített futómű-állapottal
const rig=(o={})=>{const g=boot();const sb=g.sb,S=g.T.S;sb.Image=function(){this.complete=true;this.naturalWidth=8;this.naturalHeight=8};
 sb.TBM.upd=()=>sb.TBM.cu;sb.TBM.L=o.L||0;sb.TBM.cu=o.cu!=null?o.cu:1;if(o.h!=null)S.u.h=o.h;if(o.hp!=null)S.hp=o.hp;if(o.depth!=null)S.depth=o.depth;
 const mo=p=>Object.assign({glow:0,ts:12345,ph:1.3,sp:2.1,sk:1,dr:true,act:true,lit2:true,lw:(a,b)=>[a,b],GL:[],lamp:()=>{},dep:0,heat:.3,ht:S.u.f,stroke:.3,trk:1.7,pv:.5,grip:1,main:1,hyd:.4,alarm:false,brk:0,bkT:0},p||{});
 const run=(cur,p)=>{const x=rec();sb.MLAY.cur=cur;try{sb.mach(x,mo(p))}finally{sb.MLAY.cur=0}return x.L};return{g,sb,S,run,mo}};
const states=[['alap',{}],['éjjel nincs fény',{},{lit2:false}],['fúrás, löket, izzás',{},{stroke:.7,heat:.9,sp:5}],['kiemelt futómű',{L:1.1}],['lent, behúzott motor',{cu:0,depth:900}],['magas szint (csillanás)',{h:5}],['mozgó felületi minta (8)',{h:8}],['sérült',{hp:35}]];
t('semmi nem vész el és semmi sem keletkezik: a statikus + mozgó menet festő műveletei = a régi, teljes rajzé',()=>{let nst=0;
 for(const [nm,o,p] of states){const R=rig(o);ok(R.sb.VART.ok()&&R.sb.VART.ok2()&&R.sb.TBM.on(),nm+': pajzsos gép képekből');
  const F=R.run(0,p),S1=R.run(1,p),D2=R.run(2,p);ok(F.length>200&&S1.length>20&&D2.length>100,nm+': mindhárom menet rajzol');
  const sF=new Set(F),sU=new Set(S1.concat(D2));let lost=0,extra=0;for(const v of sF)if(!sU.has(v))lost++;for(const v of sU)if(!sF.has(v))extra++;
  eq(lost,0,nm+': elveszett művelet');eq(extra,0,nm+': kitalált művelet');ok(!F.bad&&!S1.bad&&!D2.bad,nm+': nincs NaN/Infinity');nst++}
 eq(nst,states.length)});
t('a statikus test időtől és mozgástól független (lánctalp, fúrófej, löket, legénység, csiga nincs benne)',()=>{for(const [nm,o] of [['alap',{}],['szint 5',{h:5}],['szint 6',{h:6}],['szint 9',{h:9}],['éjjel',{}]]){const R=rig(o);
 const A=R.run(1,{ts:1000,sp:.1,trk:.2,ph:.3,stroke:0,dep:0,heat:0,act:false,dr:false,pv:0}),B=R.run(1,{ts:98765,sp:7,trk:9,ph:4,stroke:.8,dep:.6,heat:1,act:true,dr:true,pv:1,hyd:1});
 eq(A.join('\n'),B.join('\n'),nm+': a statikus menet nem függ az időtől és a mozgástól')}});
t('a futómű minden mozgó alkatrésze a mozgó rétegben: lánctalp, futómű-lábak, csiga, tolólapok, legénység',()=>{const R=rig({L:1.1}),sb=R.sb,calls={};
 const spy=(o,k,n)=>{const f=o[k];o[k]=function(){calls[n+sb.MLAY.cur]=(calls[n+sb.MLAY.cur]||0)+1;return f.apply(this,arguments)}};
 spy(sb,'trackDraw0','trk');spy(sb.UCR,'draw','legs');/* v7.25.1: a fő gépen a csiga helyett a darálás mechanikus rajza (GRM.draw) */if(sb.GRM)spy(sb.GRM,'draw','screw');else spy(sb.TBM,'screw','screw');spy(sb.BG,'crew','crew');spy(sb.TBM,'engine','eng');spy(sb.TBM,'post','mast');
 R.run(1);R.run(2);for(const n of ['trk','legs','screw','crew','eng','mast']){ok(!calls[n+'1'],n+': nincs a statikus rétegben');ok(calls[n+'2']>0,n+': a mozgó rétegben van')}
 const a=R.run(2,{trk:.5}),b=R.run(2,{trk:2.5});ok(a.join()!==b.join(),'a lánctalp-fázis a mozgó rétegben változik')});
t('a régi rajz (MLAY.cur 0) változatlan: ugyanaz a sorrend, mint rétegek nélkül',()=>{const R=rig();const A=R.run(0);delete R.sb.MLAY.cur;const sv=R.sb.MLAY;R.sb.MLAY=undefined;let B;try{const x=rec();R.sb.mach(x,R.mo());B=x.L}finally{R.sb.MLAY=sv}
 eq(A.join('\n'),B.join('\n'))});
t('gyorsítótár: az első képkockák a régi úton, utána rétegezve; állapotváltozásra újraépül, nyugalomban nem',()=>{const R=rig(),sb=R.sb,ML=sb.MLAY,D=sb.THEMEDATA.MLAY;ML.reset();
 const x=rec(),m={a:46,b:0,c:0,d:46,e:700,f:300},fr=p=>ML.px(x,c=>sb.mach(c,R.mo(p)),m,2,1,42,56,820,410,true);
 const r=[];for(let i=0;i<D.STABLE+3;i++)r.push(fr());eq(r.slice(0,D.STABLE).filter(Boolean).length,0,'előbb a régi út');ok(r.slice(D.STABLE).every(Boolean),'utána rétegezve');
 const b0=ML.st.build;eq(b0,1,'egyszer épült');for(let i=0;i<5;i++)fr();eq(ML.st.build,b0,'nyugalomban nincs újraépítés');
 fr({ts:99999,trk:9,sp:8,stroke:.6,heat:.8});eq(ML.st.build,b0,'mozgás/idő nem építi újra');
 fr({lit2:false});eq(ML.st.build,b0+1,'világítás-váltás újraépít');R.S.hp=40;fr({lit2:false});eq(ML.st.build,b0+2,'sérülés újraépít');
 const m2={a:46.002,b:0,c:0,d:46.002,e:701.3,f:300.4};ok(ML.px(x,c=>sb.mach(c,R.mo({lit2:false})),m2,2,1,43,56,820,410,true),'tűrésen belüli nagyítás és eltolás: marad');
 const m3={a:52,b:0,c:0,d:52,e:700,f:300};ok(!ML.px(x,c=>sb.mach(c,R.mo()),m3,2,1,42,56,820,410,true),'valódi nagyítás: a régi út, amíg meg nem nyugszik');
 ok(!ML.px(x,c=>sb.mach(c,R.mo()),{a:0,b:0,c:0,d:0,e:0,f:0},2,1,0,0,10,10,true),'0-s transzformáció: régi út');ok(!ML.px(x,c=>sb.mach(c,R.mo()),{a:NaN,b:0,c:0,d:1,e:0,f:0},2,1,0,0,10,10,true),'NaN: régi út');
 eq(ML.cur,0,'a rétegjelző mindig visszaáll')});
t('mozgó téglalapok: véges, a pufferen belül; sérülésnél az egész gép',()=>{const R=rig(),ML=R.sb.MLAY;ML.reset();const x=rec(),m={a:46,b:0,c:0,d:46,e:700,f:300};
 for(let i=0;i<4;i++)ML.px(x,c=>R.sb.mach(c,R.mo()),m,2,1,42,56,820,410,true);const n=ML.n;ok(n>=8&&n<=R.sb.THEMEDATA.MLAY.MAXR,'téglalapok száma: '+n);
 for(let i=0;i<n;i++){const q=ML.rect(i);ok(q.every(Number.isFinite)&&q[0]>=0&&q[1]>=0&&q[2]<=ML.sw&&q[3]<=ML.sh&&q[2]>q[0]&&q[3]>q[1],'téglalap '+i)}
 R.S.hp=20;R.sb.DMG.st().m=.5;for(let i=0;i<2;i++)ML.px(x,c=>R.sb.mach(c,R.mo()),m,2,1,42,56,820,410,true);eq(ML.n,1,'sérült gép: egy, az egészet lefedő téglalap')});
t('téma-adat és bekötés: befagyasztott MLAY, a fájl az index.html-ben és a gyorsítótárban, a régi út érintetlen',()=>{const D=boot().sb.THEMEDATA.MLAY;ok(Object.isFrozen(D)&&D.ON===true);ok(D.LIN_Q>0&&D.LIN_Q<=1/256);ok(D.STABLE>=1&&D.STABLE<=5);
 const h=rd('index.html'),s=rd('sw.js');ok(h.indexOf('js/hd2dmach.js')<h.indexOf('js/mlayer.js')&&h.indexOf('js/mlayer.js')>0);ok(/'js\/mlayer\.js'/.test(s));
 ok(/function OUTLpx\([^)]*\)\{[^\n]*MLAY\.px\(x,draw,m,T,pk,bx,by,bw,bh\)\)return;/.test(h));ok(/MLAY\.px\(x,draw,m,T,1,Math\.floor\(bx\),Math\.floor\(by\),bw,bh,true\)\)return;/.test(h));
 const src=rd('js/mlayer.js');for(const fn of [' px(x,draw',' rects(o,sw,sh)',' add(x0,y0',' clip(g,',' build(draw',' key(K,o)']){const i=src.indexOf(fn);ok(i>0,fn);
  const rest=src.slice(i+5),k=rest.search(/\n (\/\*|[a-zA-Z]+\()/),body=k>0?rest.slice(0,k):rest;ok(body.length>40,fn+': törzs');
  ok(!/=>|new |\.push\(|\.concat\(|\.map\(|`/.test(body),fn+': nincs foglalás')}});
};
