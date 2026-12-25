'use strict';
/* v7.68: szemes főmenü – a háttér képei (assets/menu), a gombok sziklái és a csákányos bányász sziluettje (js/mm2.js, render/mmsil.js, data/mmdrill.js EYE, SIL). */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('Z191) szemes főmenü (v7.68)');
t('a háttér képei megvannak, kicsik, és bekerülnek az előtöltésbe (így az APK-ba is)',()=>{const m=rd('sw.js').match(/A=\[([^\]]*)\]/)[1];for(const k of['eye','rock','ledge']){const f='assets/menu/'+k+'.webp';ok(fs.statSync(R+f).size<120e3,f);ok(m.includes("'"+f+"'"),f+' hiányzik a sw.js listájából')}ok(m.includes("'render/mmsil.js'"))});
t('a sziklapárkányok a gombok alatt vannak: a képet előállító program ugyanazokkal a sorokkal dolgozik, mint a menü',()=>{const D=boot().sb.MMDDATA,p=rd('tools/menu_eye.py'),q=p.match(/ROWS, GAP = \[(.*?)\], ([\d.]+)/);eq(q[1].replace(/[() ]/g,''),D.ROWS.map(r=>r.join(',')).join(','));eq(+q[2],D.GAP);
 const n=p.match(/\nW, H = (\d+), (\d+)/),l=p.match(/LX, LY, LW, LH = (\d+), (\d+), (\d+), (\d+)/);eq(+n[1],D.EYE.W);eq(+n[2],D.EYE.H);eq(+l[2],D.EYE.LEDGE.Y);eq(+l[3],D.EYE.LEDGE.W);eq(+l[4],D.EYE.LEDGE.H)});
t('a bányász minden mozdulata véges számokkal rajzolódik, csak a sötét színnel',()=>{const g=boot(),M=g.sb.MMSL,P=g.sb.MMRD,D=g.sb.MMDDATA;let n=0,bad=0;const col=new Set(),x=new Proxy({canvas:{width:80,height:80}},{get:(o,k)=>k==='canvas'?o.canvas:k in o?o[k]:(...a)=>{n++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))bad++},set:(o,k,v)=>{if(k==='fillStyle')col.add(v);o[k]=v;return true}});
 for(const[ti,h,w,c]of[[0,0,0,false],[3.3,1,0,false],[5,.5,0,false],[7,0,.6,false],[1e4,0,D.RIDER.WAVE_S,false],[NaN,NaN,NaN,true]])M.draw(x,3,40,40,P.pose(ti,h,w,c,P.o),D.SIL.C);ok(n>200);eq(bad,0);eq([...col].join(),D.SIL.C)});
};
