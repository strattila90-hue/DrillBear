'use strict';
/* Újradizájn F2 (1. rész): az ikonkészlet egy adatforrásból (data/icons.js) – SVG és vászon (Path2D) ugyanabból a path-adatból. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
group('Z79) Újradizájn F2: ikonkészlet – egy forrás, három állapot, vászon zero-GC');
t('ICONDATA: legalább 140 ikon, mind csak path-adat (s / f), 24-es rácson; minden emoji-megfeleltetés létező ikonra mutat',()=>{const g=boot(),D=g.sb.ICONDATA;
 ok(D&&Object.isFrozen(D.I)&&Object.isFrozen(D.EMO));const n=Object.keys(D.I);ok(n.length>=140,'ikonok: '+n.length);
 for(const k of n){const o=D.I[k];ok(o.s||o.f,k);for(const d of[o.s,o.f])if(d){ok(/^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-]+$/.test(d),'csak path-parancsok: '+k);ok(!/z\s*m/.test(d),'z után nincs relatív m (rossz kiindulópont): '+k)}}
 for(const e in D.EMO)ok(D.I[D.EMO[e]],'EMO '+e+' → '+D.EMO[e]);
 const src=rd('data/icons.js');ok(!/<circle|<rect|<path/.test(src),'nincs SVG-elem, csak path-adat')});
t('ICN: ugyanaz a jelölés (svg.icn, currentColor), állapotosztály átadható; ismeretlen név → tartalék ikon; a régi nevek megmaradtak',()=>{const g=boot(),I=g.sb.ICN;
 const s=I('gear','is-on');ok(/^<svg class="icn is-on" viewBox="0 0 24 24" aria-hidden="true"><path d="/.test(s));ok(I('nincs-ilyen').includes('<path'));
 for(const k of['play','gear','refresh','share','install','lock','trash','star','drill','wrench','box','train','book','menu','chart','engine','bolt','up','down','left','right','home','stop','rig','film','grid','eye','cap','bulb','pin','brake','depth','coin','core','shield','fuel','track','list','close','zin','zout','github','check','helm'])ok(I.has(k),'régi név: '+k)});
t('ICN.draw: vásznon Path2D-vel; a Path2D ikononként egyszer készül, a további rajzolás zero-GC (nincs new / closure / tömb)',()=>{const g=boot(),I=g.sb.ICN;let n=0;
 g.sb.Path2D=function(d){n++;this.d=d};const ops=[];const x={save(){ops.push('save')},restore(){ops.push('restore')},translate(){},scale(a){ops.push('k'+a)},stroke(p){ops.push('s:'+!!p.d)},fill(p){ops.push('f:'+!!p.d)}};
 ok(I.draw(x,'warn',0,0,48,'#fff'));const n1=n;eq(n1,2,'vonal + kitöltés');I.draw(x,'warn',5,5,24,'#fff');eq(n,n1,'gyorsítótárból');ok(ops.includes('k2')&&ops.includes('s:true')&&ops.includes('f:true'));
 ok(!I.draw(x,'nincs-ilyen',0,0,24,'#fff'));const b=I.draw.toString();ok(!/\bnew\b|=>|\[\]|\{\}/.test(b.replace(/^function\([^)]*\)\{/,'')),'zero-GC')});
t('bekötés: data/icons.js a js/icons.js előtt, mindkettő az sw.js előtöltésében; ikontábla a docs-ban',()=>{const h=rd('index.html');ok(h.indexOf('data/icons.js')>0&&h.indexOf('data/icons.js')<h.indexOf('js/icons.js"'));
 ok(rd('sw.js').includes("'data/icons.js','js/icons.js'"));ok(fs.existsSync(path.join(__dirname,'..','docs/redesign/ikonok.html')))});
};
