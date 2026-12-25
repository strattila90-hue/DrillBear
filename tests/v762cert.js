'use strict';
/* v7.62: az EGYETEMES OKLEVÉL (data/cert.js, render/cert.js, ui/screens/cert.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const mk=(lang)=>{const g=boot(Object.assign({pace:1},lang?{store:{du_lang:lang}}:{})),S=g.T.S;return{g,S,C:g.sb.CERT,R:g.sb.CERTR,D:g.sb.CERTD,F:g.sb.FAR}};
group('Z185) v7.62: egyetemes oklevél a túloldalra feljutóknak');
t('áttörés előtt nincs oklevél és kártya; az áttöréskor egyszer jár, az adatai rögzülnek, mentés és betöltés megőrzi',()=>{const q=mk(),{S,C}=q;eq(C.st(),null);eq(C.card(),'');eq(C.open(),false);
 S.disc={Fosszília:1,Meteorit:1};q.F.st().sd=1;q.F.out();const c=C.st();ok(c&&c.t>0);ok(c.f>=2);ok(c.d>=1);eq(c.n,'');eq(C.grant(),false);ok(/CERT\.open/.test(C.card()));S.disc.X=1;eq(C.st().f,c.f);
 c.n='Kovács Anna';q.g.T.save();const h=boot({pace:1,store:q.g.store,now:q.g.now()+5e3});eq(h.sb.CERT.st().n,'Kovács Anna');eq(h.sb.CERT.st().f,c.f)});
t('a név: legfeljebb 24 betű, jelölő és irányváltó jelek nélkül; sérült mentés javul',()=>{const{C,S,D}=mk();eq(C.clean('  Anna   Kiss '),'Anna Kiss ');eq([...C.clean('á'.repeat(99))].length,D.NAME_MAX);ok(!/[<>\u202e]/.test(C.clean('<b>\u202eX</b>')));eq(C.clean(null),'');eq(C.clean(undefined),'');
 S.ct={n:5,t:NaN,d:-3,f:'x'};const q=C.st();eq(q.n,'5');ok(q.t>0);eq(q.d,1);eq(q.f,0);for(const v of[5,'x',[],null]){S.ct=v;eq(C.st(),null)}});
t('projektnap: a határidő órája a középpontig, utána a naptár; visszaállított óra nem csökkenti',()=>{const{C,S,g}=mk();S.pc={t:86400*10.5};eq(C.day(),11);S.far={sd:1,c:g.now()-3*86400e3};eq(C.day(),14);S.far.c=g.now()+9e9;eq(C.day(),11);S.pc=null;S.far=null;eq(C.day(),1)});
t('minden nyelven teljes a szöveg; a sortörés egy szót sem veszít el, és tartja a szélességet',()=>{const hu=mk();hu.C.grant();const H=hu.C.texts();for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const q=mk(l);q.C.grant();const T=q.C.texts();for(const k of['title','for','did','body','cont','dated'])ok(T[k]&&T[k]!==H[k],l+' '+k);
  if(l!=='en')ok(!/achievements|people of/.test(T.body+T.for),l);const x={measureText:s=>({width:[...s].length*10})},L=q.R.wrap(x,T.body,600),j=/ja|zh/.test(l)?'':' ';eq(L.join(j),T.body);ok(L.every(s=>[...s].length<=62),l)}
 eq(hu.R.wrap({measureText:s=>({width:s.length})},'',10).length<=1,true)});
t('a két lemezkép megvan és kicsi, a gyorsítótárban is benne van; a fénysáv és a méretek végesek',()=>{const{D}=mk(),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');for(const f of D.IMG){ok(fs.statSync(path.join(root,f)).size<3e5,f);ok(sw.includes("'"+f+"'"),f)}for(const q of D.BAND)ok(q.every(Number.isFinite)&&q[1]>0);ok(D.SWEEP_S>0)});
};
