'use strict';
/* v6.15 B: a felállító talpkeretének dőlése a terepen, a HILL.tilt foglalásmentessége és a kútoszlop rétege (Z65). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z65) v6.15 B: felállító a terepen, kútoszlop a gép mögött');
// nézet: K képpont/m, a bázis talajvonala Ys-nél, a kép közepén rx világ-x
const view=(sb,rx,o={})=>({x:null,w:o.w||400,h:o.h||800,cx:200,Ys:o.Ys!=null?o.Ys:500,rx,ry:0,K:o.K!=null?o.K:12});

t('HYD.gy: a terep képernyő-magassága ugyanaz a képlet, mint a talaj rajza; sík bázison Ys; NaN-ra Ys',()=>{const sb=boot().sb,H=sb.HYD,HL=sb.HILL;
 HL.e0=0;const V=view(sb,0);near(H.gy(V,200),500,1e-9,'bázis közepe');near(H.gy(V,0),500,1e-9);
 eq(H.gy(V,NaN),500,'NaN képernyő-x');
 HL.e0=HL.E(600);const V2=view(sb,600);for(const px of[0,77,200,333,400]){const m=600+(px-200)/12;near(H.gy(V2,px),500-(HL.E(m)-HL.e0)*12,1e-6,'hegyen px='+px)}
 ok(Math.abs(H.gy(V2,0)-H.gy(V2,400))>20,'hegyen a két szél magassága eltér')});

t('talpkeret dőlése: sík talajon 0, lejtőn követi, korlátozott; 0 hossz, NaN → 0; a pontátváltás oda-vissza pontos',()=>{const H=boot().sb.HYD;
 eq(H.frameRot(100,100,80,.6),0,'sík');near(H.frameRot(100,120,80,.6),Math.atan(20/80),1e-12,'lejtő jobbra');near(H.frameRot(100,120,-80,.6),-Math.atan(20/80),1e-12,'lejtő balra');
 eq(H.frameRot(0,500,10,.6),.6,'meredek: korlát');eq(H.frameRot(0,-500,10,.6),-.6);eq(H.frameRot(1,2,0,.6),0,'0 hossz');eq(H.frameRot(NaN,2,5,.6),0,'NaN');
 const out=[0,0];H.loc([130,80],100,200,0,out);eq(out,[130,80],'0 szög: változatlan');
 // a keret elforgatott rendszeréből vissza a képernyőre: R(fr)·(loc−P)+P = p
 const fr=.37,p=[143.5,71.25];H.loc(p,100,200,fr,out);const c=Math.cos(fr),s=Math.sin(fr),dx=out[0]-100,dy=out[1]-200;near(100+dx*c-dy*s,p[0],1e-9);near(200+dx*s+dy*c,p[1],1e-9)});

t('HILL.tilt foglalásmentes: ugyanazt az objektumot adja, nem hoz létre closure-t, és az eredmény változatlan',()=>{const HL=boot().sb.HILL;HL.e0=HL.E(600);HL.rot=0;
 const a=HL.tilt(.05,600,1,0,0),r1=a.rot,d1=a.dy,b=HL.tilt(.05,600,1,0,0);ok(a===b,'újrahasznosított eredmény');ok(Number.isFinite(r1)&&Number.isFinite(d1));
 const s=rd('js/hill.js'),i=s.indexOf(' tilt(dt,'),j=s.indexOf('\n _tr:',i),body=s.slice(i,j);ok(i>0&&j>i,'tilt törzse');
 ok(!/=>/.test(body),'nincs closure a tilt-ben');ok(!/return\s*\{/.test(body),'nincs új eredmény-objektum');ok(!/\[\s*[^\]\s]/.test(body.replace(/\w\[/g,'')),'nincs tömb-literál')});

t('kútoszlop a hátsó rétegen (a gép mögött), elöl csak a tankolótömlő; a színátmenet egyszer készül',()=>{const sb=boot().sb,FV=sb.FV,S=sb.S||boot().T.S;
 const src=rd('js/fuelvis.js');ok(/on\('world\.back',V=>\{try\{FV\.back\(V\)/.test(src),'world.back');ok(/on\('world\.front',V=>\{try\{FV\.draw\(V\)/.test(src),'world.front');
 let grads=0,ops=0;const ctx=new Proxy({},{get(o,k){if(k in o)return o[k];return(...a)=>{if(k==='createLinearGradient'){grads++;return{addColorStop(){}}}ops++}},set(o,k,v){o[k]=v;return true}});
 const V={x:ctx,w:400,h:800,Ys:400,SX:m=>200+m*10,ts:1000};FV.t=0;FV._g=null;FV._gc=null;
 FV.back(V);FV.back(V);FV.back(V);eq(grads,1,'a színátmenet egyszer készül');ok(ops>10,'rajzol');
 const before=ops;FV.draw(V);eq(ops,before,'nyugalomban elöl semmi');FV.t=.8;V.lw=(a,b)=>[200+a*10,400+b*10];FV.draw(V);ok(ops>before,'tankoláskor a tömlő elöl');FV.t=0});

t('zero-GC: a felállító terepszámítása nem foglal (nincs tömb-, objektum-literál, closure, new)',()=>{const s=rd('js/hyd.js');
 for(const nm of[' gy(V,px){',' frameRot(ga,gb,dx,mx){',' loc(p,px,py,fr,out){',' press(){']){const i=s.indexOf(nm);ok(i>0,nm);let k=s.indexOf('{',i+nm.length-1),dep=0,j=k;for(;j<s.length;j++){if(s[j]==='{')dep++;else if(s[j]==='}'){dep--;if(!dep)break}}
  const b=s.slice(k+1,j);ok(!/=>|\bnew\b|function/.test(b),nm+': closure/new');ok(!/[=(,]\s*\[/.test(b),nm+': tömb-literál');ok(!/[=(,:]\s*\{/.test(b),nm+': objektum-literál')}});
};
