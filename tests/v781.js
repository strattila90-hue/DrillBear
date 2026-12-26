'use strict';
/* v7.81: Gro'Mor és a nyitófilm új jelenetei (coil, rise, maw). Egyetlen fej van: assets/story/gm.webp. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),sb=boot().sb,D=sb.GROMOR,S=sb.SERP,F=sb.FILM;
group("v7.81) Gro'Mor");
t('csavarvonal: 1,3 kör, a farok vékony, a nyak vastag, folytonos; 0, NaN és szélső érték véges',()=>{const o=[0,0,0,0],q=[0,0,0,0];S.at(0,o);ok(o[3]<D.TH*.2);S.at(1,o);near(o[3],D.TH,1e-9);let w=0,p=null;for(let i=0;i<=400;i++){S.at(i/400,o);const a=Math.atan2(o[0]/(D.RHO0+(D.RHO1-D.RHO0)*i/400),o[2]);if(p!==null){let d=a-p;d-=Math.round(d/(2*Math.PI))*2*Math.PI;ok(Math.abs(d)<.05);w+=d}p=a}near(w/(2*Math.PI),D.TURNS,1e-6);for(const v of[NaN,-5,9,Infinity,undefined]){S.at(v,o);ok(o.every(Number.isFinite),String(v))}S.at(-1,o);S.at(0,q);eq(o,q)});
t('arányok: a tulajdonos 10 000 km-es lénye 1,3-szor éri körbe a belső magot; hossz : vastagság 1 : 20–30; 0 sugárra is véges',()=>{near(S.wraps(F.EARTH.ICB),1.3,.02);near(D.TURNS,S.wraps(F.EARTH.ICB),.02);const r=D.LEN_KM/D.THICK_KM;ok(r>=20&&r<=30);ok(Number.isFinite(S.wraps(0))&&Number.isFinite(S.wraps(NaN)))});
t('egyetlen fej: a fej képét csak a közös rajzoló használja, a metszeten ugyanennek a kicsinyített tónusrajza áll; nincs fog',()=>{const A=fs.readdirSync(path.join(ROOT,'render/film'));for(const f of A){const s=rd('render/film/'+f);if(f!=='gromor.js')ok(!/'g[uj]'/.test(s),f);ok(!/FANG|JAW=\[|SKULL/.test(s)||f==='act_myth.js',f+': másik fej')}ok(/D\.HEAD/.test(rd('render/film/wyrm.js')));ok(/G\.gromor\(/.test(rd('render/film/act_rise.js')));eq(D.HEAD.length,36);ok(D.HEAD.every(r=>/^\d{27}$/.test(r)))});
t('ütemterv: zuhanás → a mag körül → felemelkedés → torok → szem; Gro\'Mor három jelenete 16,8 mp; a zene mindben szól',()=>{const i=F.ID.indexOf('coil');eq(F.ID.slice(i-1,i+4),['dive','coil','rise','maw','eye']);near(F.SC[i+1]-F.SC[i],4.8,1e-9);near(F.SC[i+2]-F.SC[i+1],7.2,1e-9);near(F.SC[i+3]-F.SC[i+2],4.8,1e-9);const E=sb.FNOTES.list('');for(const k of[i,i+1,i+2])ok(E.filter(e=>e[0]>=F.SC[k]&&e[0]<F.SC[k+1]).length>30,F.ID[k])});
};
