'use strict';
/* v7.51: nukleáris jellegű robbanás elkopott fúrófejnél (core/physics/blast.js, js/nuke.js, render/nukefx.js) v8.20: üreg nem marad utána (tests/boom.js). */
const fs=require('fs'),path=require('path');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const at=(d,o={})=>{const g=boot(o),S=g.T.S;g.engineOn();S.depth=d;S.tr=[['D',d]];S.tn=[[0,0,0,d]];S.fuel=800;S.st='idle';S.max=d;S.t0=1;g.frames(10);return g};
const blow=g=>g.sb.DMG.explode(g.sb.CDN.TX.why,g.sb.NUK.info());
group('Z166) v7.51: nukleáris jellegű robbanás ');
t('BLAST.real: a lassított idő monoton, a két villanást lefedi; hibás bemenet véges',()=>{const B=boot().sb.BLAST,o={};B.pulse(o,1);let p=-1;for(let u=0;u<=1;u+=.01){const s=B.real(1,u);ok(s>p);p=s}ok(B.real(1,0)<o.minS/10);ok(B.real(1,1)>o.maxS*5);
 let pk=0,up=false,l0=0;for(let u=0;u<=1.0001;u+=.004){const l=B.light(1,B.real(1,u));if(l>l0+1e-6)up=true;else if(up&&l<l0-1e-6){pk++;up=false}l0=l}eq(pk,2,'pontosan két villanás');for(const a of[NaN,-1,Infinity,undefined])for(const v of[B.real(a,.5),B.real(1,a)])ok(Number.isFinite(v)&&v>=0)});
t('BLAST.room: a megmaradó üreg a határok közt; sekélyen nem szakad be a felszín; 0 és hibás mélységnél nincs',()=>{const X=boot().sb,B=X.BLAST,K=X.WRECK;const a=B.room(.2,2700,420);ok(a>4&&a<9,String(a));ok(B.room(20,2700,3000)<=K.CAV_R_MAX);ok(B.room(20,12900,6371e3)>=0);for(const d of[5,8,12,20,40]){const r=B.room(20,2700,d);ok(r===0||d-r>=K.CAV_ROOF_M-1e-9,d+' '+r)}for(const d of[0,-5,NaN,undefined])eq(B.room(1,2700,d),0);eq(B.room(0,2700,500),0)});
t('sekély robbanásnál a kamera felemelkedik, a jelenet végén visszaáll; a megsemmisült gép nem világít',()=>{const g=at(14);g.T.S.u.f=0;blow(g);g.frames(5,30);ok(!g.sb.DMG.gone());g.frames(150,30);ok(g.sb.LOOK.py>=0);g.frames(400,30);eq(g.sb.LOOK.py,0);eq(g.sb.LOOK.z,1);ok(/light\(c\)\{if\(W_gone/.test(rd('js/vlight.js')))});
t('BLAST.heat: a kőzet fényessége 1-ről folyamatosan 0 felé hűl',()=>{const B=boot().sb.BLAST;eq(B.heat(0),1);let p=2;for(let s=0;s<20;s+=.1){const h=B.heat(s);ok(h<p&&h>=0);p=h}ok(B.heat(12)<.1);ok(Number.isFinite(B.heat(NaN)))});
t('a jelenet végigfut hiba nélkül, a gép eltűnik, majd új játék, csak a sírkő marad',()=>{for(const rm of[false,true]){const g=at(420,{rm});g.T.S.u.f=2;blow(g);eq(g.sb.DMG.B.kind,'nuke');ok(!g.sb.DMG.gone());eq(g.T.S.bb.k,'core');eq(g.frames(130,30),[]);ok(g.sb.DMG.gone());eq(g.frames(400,30),[]);ok(!g.sb.DMG.busy());const S=g.T.S,b=S.tb[0];eq(S.depth,0);eq(S.tb.length,1);eq(b.w,420);ok(!('r'in b),'üreg nem marad')}});
t('félbeszakadt robbanás (újratöltés): a végkifejlet akkor is lezajlik',()=>{const g=at(420);blow(g);g.frames(20);g.sb.DMG.B=null;g.frames(3,30);eq(g.T.S.depth,0);eq(g.T.S.tb.length,1);eq(g.T.S.tb[0].w,420)});
t('a visszaszámlálás lejárta ezt a robbanást indítja; más haláloknál a közös jelenet jön',()=>{let g=at(420);g.T.S.hw=100;g.T.S.en=1;g.sb.CDN.start();ok(g.sb.CDN.left()>0);for(let i=0;i<14&&!g.sb.DMG.busy();i++){g.T.S.en=1;g.frames(60)}eq(g.sb.DMG.B&&g.sb.DMG.B.kind,'nuke');g=at(420);g.sb.DMG.explode('x',{k:'heat'});eq(g.sb.DMG.B.kind,'');g.frames(500,30);eq(g.T.S.tb.length,1)});
t('sekélyen (felszín a képen) és a legnagyobb mélységben is hibátlan',()=>{for(const d of[4,12,30,3000,6371e3]){const g=at(d);g.T.S.u.f=9;blow(g);eq(g.frames(700,30),[],String(d));ok(!g.sb.DMG.busy());eq(g.T.S.tb.length,1)}});
t('fekete doboz: a hatóerő és a magnitúdó a jelentésben',()=>{const g=at(420);g.T.S.u.f=0;blow(g);const a=g.sb.BB.analyze(g.T.S.bb);ok(a.why.concat(a.how||[]).some(s=>/0,2|0\.2/.test(s)&&/magnit/i.test(s)),JSON.stringify(a))});
t('a fizika nem foglal; a villanás „kevesebb mozgás” mellett tompított',()=>{ok(!/\bnew |\.map\(/.test(rd('core/physics/blast.js')));ok(/reduced\(\)/.test(rd('render/nukefx.js')))});
t('verzió: VER 7.51; az új fájlok mindkét listában',()=>{const h=rd('index.html'),s=rd('sw.js');ok(/VER='8\.65'/.test(h));for(const f of['js/nuke.js','render/nukefx.js'])ok(h.includes('src="'+f+'"')&&s.includes("'"+f+"'"),f)});
};
