'use strict';
/* A bázis tetős épületei (docs/TERV_felszin_telep.md, 2. lépés) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.26: tetős épületek a bázison');
const g=boot(),W=g.sb,D=W.SITEBD,C=W.SBLC,B=W.SITEB,Y=W.YARDDATA,id=k=>D.B.find(b=>b.id===k);
const ctx=()=>{const n={bad:0,l:[]},q=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad++;n.l.push([k,...a]);return k==='measureText'?{width:9}:{addColorStop(){}}}});return{c:q,n,of:k=>n.l.filter(r=>r[0]===k)}};
const view=(q,rx,w,o)=>Object.assign({x:q.c,K:10,w,h:800,cx:w/2,cy:400,Ys:330,rx,ry:0,day:1,ts:1234,zo:1,lit:true,GL:[],lamp(){},SX:m=>(m-rx)*10+w/2},o);
// kész lapok kép nélkül
const live=f=>{const L=B.L,ok0=B.ok,k0=B.key;try{B.L=[];B.init();for(const o of B.L){o.key=7;o.c={width:900,height:500}}B.ok=()=>true;B.key=()=>7;return f()}finally{B.L=L;B.ok=ok0;B.key=k0;B.on=false}};

t('távlat: a homlokzat síkjában teljes méret, hátrafelé kisebb; a tető nyírása és az oldalfal nyújtása pontosan a vetítést adja',()=>{for(const b of D.B){near(C.s(b,0),1,1e-9);ok(C.s(b,b.DP)<1&&C.s(b,b.DP)>.8);near(C.z(b,0,5),5,1e-9);const d=C.d(b),h=C.h(b),q=[0,0];
 for(const c of[-60,-7,0,22]){C.roof(b,c,q);for(const u of[0,.3,1]){const y=b.RF+(b.DP-b.RF)*u,z=b.H+b.RISE*u,s=d/(d+y),zi=h-(h-z)*s;near(q[0]+q[1]*zi,c*(1-s),1e-6)}
  const e=C.side(b,c),s=d/(d+b.DP);if(c<-b.W/2)near(e*D.SIDE*(1-s),(-c-b.W/2)*(1-s),1e-9);else if(c>b.W/2)ok(e<0);else eq(e,0)}}});
t('hibás bemenet: véges, semleges érték',()=>{const b=D.B[0],q=[0,0];for(const v of[NaN,undefined,Infinity]){ok(Number.isFinite(C.s(b,v))&&Number.isFinite(C.z(b,v,v))&&Number.isFinite(C.shift(b,v,v)));eq(C.side(b,v),0);C.roof(b,v,q);ok(q.every(Number.isFinite))}});
t('elrendezés: hátulról előre, egymást nem fedik; a méretek a régi épületekéi',()=>{let p=1e9;const e=[];for(const b of D.B){ok(b.Y<=p,b.id);p=b.Y;e.push([C.x0(b),C.x0(b)+b.W*b.K])}for(let i=1;i<e.length;i++)ok(e[i][0]>=e[i-1][1],i);
 const s=rd('js/complex.js');ok(s.includes('CC={x:68,w:'+id('cc').W+',h:'+id('cc').H+'}')&&s.includes('WH={x:92,w:'+id('wh').W+',h:'+id('wh').H+'}'));const S=W.CX2.ST,E=W.CX2.EN;eq([S.w,S.h,E.w,E.h].join(),[id('st').W,id('st').H,id('en').W,id('en').H].join());
 for(const q of Y.PROPS)for(const b of D.B)if(q[2]<b.Y+b.DP*b.K&&q[2]>b.Y-1){const m=Y.SPR[q[0]];ok(q[1]+m[4]>C.x0(b)+b.W*b.K-1||q[1]+m[4]+m[5]<C.x0(b)+1,q[0]+' '+q[1]+' a(z) '+b.id+' épületben')}});
t('kép nélkül a régi épületek maradnak, koppinthatóan',()=>{eq(B.ok(),false);const q=ctx();eq(B.begin(view(q,100,412)),false);eq(B.on,false);B.upto(q.c,0);eq(q.n.l.length,0);W.CX.world(view(q,100,1200));eq(W.CX.hit.map(h=>h.id).join(),'cc,wh');ok(q.n.l.length>50)});
t('rajz: véges számok, helyreálló állapot, kevés másolás; a négy épület koppintható területe a képen lévő helyükön van',()=>live(()=>{for(const day of[1,0])for(const[rx,w,ids]of[[76,412,'cc'],[107,1366,'cc,wh,st'],[151,412,'st'],[172,1366,'wh,st,en']]){const q=ctx(),V=view(q,rx,w,{day});eq(B.begin(V),true);B.upto(q.c,0);eq(q.n.bad,0,'x '+rx);
  eq(q.of('save').length,q.of('restore').length);ok(q.of('drawImage').length<=34,q.of('drawImage').length);near(q.c.globalAlpha,1,1e-9);const s=B.H.filter(h=>h.on&&h.x<w&&h.x+h.w>0).map(h=>h.id);for(const k of ids.split(','))ok(s.includes(k),rx+' '+k);
  for(const h of B.H)if(h.on){const b=id(h.id);near(h.w/h.h,b.W/b.H,1e-6);ok(h.y+h.h<V.Ys)}
  W.CX.world(V);eq(W.CX.hit.filter(h=>h.on).length,W.CX.hit.length);ok(!W.HSLAB.on)}}));
t('koppintás: az épület előtt álló létesítményé az elsőbbség',()=>live(()=>{const q=ctx();B.begin(view(q,40,412));const H=W.SRF.H;try{W.SRF.H=[{x:10,y:10,w:50,h:50}];eq(B.front(20,20),true);eq(B.front(300,20),false);B.on=false;eq(B.front(20,20),false)}finally{W.SRF.H=H}
 for(const f of['js/complex.js','js/complex2.js'])ok(/SITEB\.front\(px,py\)\)return/.test(rd(f)),f)}));
t('sütés: nappal nincs fényréteg, éjjel van; minden felirat a szótárban vagy orosz névtábla',()=>{const I=W.SCN.I;try{W.SCN.I={sd:{},sl:{}};B.L=[];B.init();for(const lit of[false,true]){const q=ctx(),o={g:q.c,c:{},key:-1};q.c.drawImage=undefined;const c=ctx();const oo={g:c.c,c:{},key:-1};B.L[D.B.length+D.THINGS.length]={g:ctx().c,c:{},key:-1};
  B.bake(oo,W.YRDC.key(lit?0:1,0)*32,D.SPR.cc.AT,'cc',0,0,lit);eq(c.n.bad,0);eq(c.of('drawImage').length,lit?3:1);eq(c.of('fillText').length,D.TXT.cc.length*2)}}finally{W.SCN.I=I;B.L=[]}
 const en=rd('lang/en.js');for(const k in D.TXT)for(const s of D.TXT[k])ok(/[А-Я]/.test(s[0])||s[0].length<11&&!/[ÁÉÍÓÖŐÚÜŰ]/.test(s[0])||en.includes('"'+s[0]+'"'),s[0])});
t('a képkocka útján nincs foglalás',()=>{for(const f of[B.begin,B.upto,B.bld,B.thing,B.shade,B.pt,B.vis,B.key,B.hit,B.front,C.roof]){const s=String(f).replace(/\/\*[^]*?\*\//g,'').replace(/^[^{]*\{/,'');ok(!/=>|\bnew\b|`|\.map\(|=\[|=\{|create\w+Gradient/.test(s),s.slice(0,60))}});
t('képek és listák: a kivágások a lapon belül, a fénylap fele akkora, együtt 700 KB alatt; a készítő számai egyeznek',()=>{const Z=W.SCNDATA.SIZE,sw=rd('sw.js'),ix=rd('index.html');eq(Z.sl.join(),[Z.sd[0]/2,Z.sd[1]/2].join());let n=0;
 for(const b of D.B){const s=D.SPR[b.id],a=s.AT;ok(a[0]+a[2]<=Z.sd[0]&&a[1]+a[3]<=Z.sd[1],b.id);for(const r of[s.F,s.R,s.L,s.Q,...s.T].concat(s.B?[s.B]:[]))ok(r[0]>=0&&r[1]>=0&&r[0]+r[2]<=a[2]&&r[1]+r[3]<=a[3],b.id+' '+r);near(s.F[2],(b.W+b.OL+b.OR)*D.PPM,1.5);near(s.F[3],(b.H+b.OB+b.FT)*D.PPM,1.5);near(s.R[2],(b.W+2)*D.PPM,1.5)}
 for(const f of['site_day','site_light']){const p='assets/scene/'+f+'.webp',d=fs.readFileSync(path.join(R,p));eq(d.toString('latin1',0,4),'RIFF');n+=d.length;ok(sw.includes("'"+p+"'"),p)}ok(n<700*1024,n);
 for(const f of['data/sitebld.js','core/gfx/sitebld.js','render/sitebld.js'])ok(sw.includes("'"+f+"'")&&ix.includes('src="'+f+'"'),f);
 const T=rd('tools/yard/site.py');ok(T.includes('PPM='+D.PPM+';')&&T.includes('SIDE='+D.SIDE+'.'));for(const b of D.B)ok(T.includes("'"+b.id+"':("+[b.W,b.H,b.Y,b.K].join()+','),b.id)});
};
