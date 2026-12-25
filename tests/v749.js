'use strict';
/* v7.49: pajzs-hőkamera (core/physics/shell.js, js/shield.js), fékautomata a pulton, visszaszámlálás kopott fejnél (js/coredown.js). */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),sb=()=>boot().sb,all=a=>{for(const v of a)if(!Number.isFinite(v))throw new Error('nem véges: '+v)};
const BIT=4,FRONT=3,REAR=0,F=()=>new Float64Array(5);
group('Z164) v7.49: pajzs-hőkamera, fékautomata a pulton, visszaszámlálás');
t('SHELL.target: álló gép minden eleme kőzethőmérsékletű; fúráskor a fej a legmelegebb, a motor hátul fűt',()=>{const H=sb().SHELL,o=F();H.target(o,26,80,0,0);for(const v of o)eq(v,26);
 H.target(o,26,80,4e5,0);ok(o[BIT]>o[FRONT]&&o[FRONT]>o[REAR]);eq(o[REAR],26);H.target(o,26,80,0,4e6);ok(o[REAR]>o[FRONT]);eq(o[BIT],26)});
t('SHELL.target: a súrlódási hő egymagában nem viszi a hőtűrés fölé az elemet; forró kőzetben minden elem a határ felett',()=>{const H=sb().SHELL,o=F();H.target(o,26,80,1e12,1e12);for(const v of o)ok(v<=80,String(v));H.target(o,100,80,1e6,1e6);for(const v of o)ok(v>=100)});
t('SHELL.target: 0-ás, hibás és végtelen bemenet véges',()=>{const H=sb().SHELL,o=F();for(const a of[0,-5,NaN,Infinity,undefined]){H.target(o,a,80,1e5,1e5);all(o);H.target(o,26,a,1e5,1e5);all(o);H.target(o,26,80,a,a);all(o)}});
t('SHELL.relax: a célhoz tart, túllövés nélkül; a vékony fej gyorsabban melegszik; hosszú kihagyás után a cél',()=>{const H=sb().SHELL,a=F().fill(20),c=F().fill(80);H.relax(a,c,2);ok(a[BIT]>a[REAR]);for(const v of a)ok(v>20&&v<80);H.relax(a,c,1e6);for(const v of a)near(v,80,1e-6);
 const b=F().fill(NaN);H.relax(b,c,1);all(b);H.relax(a,c,NaN);all(a)});
t('SHD: fúrás közben az elemek melegszenek, a szerkezeti terhelés a pajzs romlásával nő; hibátlan képkockák',()=>{const g=boot(),S=g.T.S,D=g.sb.SHD;g.engineOn();S.depth=420;S.fuel=800;S.tr=[['D',420]];S.tn=[[0,0,0,420]];eq(g.frames(5),[]);const a=D.load();S.hp=40;ok(D.load()>a*2);g.T.go('D');eq(g.frames(600),[]);ok(D.T[BIT]>D.T[REAR]);all(D.T)});
t('SHD: betöltéskor és új játéknál a kőzethőmérsékletről indul, nem 0-ról',()=>{const g=boot(),S=g.T.S;S.depth=3000;S.tr=[['D',3000]];S.tn=[[0,0,0,3000]];g.frames(2);ok(g.sb.SHD.T[0]>80)});
t('fékautomata: AUTO gomb a pulton, egy koppintás vált és ment; a Beállításokból kikerült',()=>{const g=boot(),S=g.T.S,B=g.sb.BK;S.set.abk=1;ok(/id="bAbk"/.test(g.sb.CDK.dock()));ok(/aria-checked="true"/.test(B.autoBtn()));B.autoTog();eq(S.set.abk,0);ok(/aria-checked="false"/.test(B.autoBtn()));B.autoTog();eq(S.set.abk,1);
 ok(!vm.runInContext('setBody()',g.sb).includes('S.set.abk'))});
const drill=o=>{const g=boot(),S=g.T.S;g.engineOn();S.depth=300;S.tr=[['D',300]];S.tn=[[0,0,0,300]];S.fuel=800;S.hw=99.99;Object.assign(S,o||{});return g};
const wearOut=g=>g.sb.BIT.wear(5000,g.T.LY[2]);
t('visszaszámlálás: a fej elkopásakor 10 mp-ről indul, a motor leállítása megmenti a gépet',()=>{const g=drill(),S=g.T.S,C=g.sb.CDN;eq(C.left(),0);wearOut(g);near(C.left(),10,1e-9);g.frames(120);ok(C.left()<8.5&&C.left()>7.5,String(C.left()));C.stop();g.frames(3);eq(S.en,0);eq(C.left(),0);g.frames(900);ok(!g.sb.DMG.busy());eq(S.depth,300)});
t('visszaszámlálás: a pult saját motorkapcsolója is megállítja',()=>{const g=drill(),C=g.sb.CDN;wearOut(g);g.frames(30);g.sb.PW.toggleEng();g.frames(3);eq(C.left(),0);ok(!g.sb.DMG.busy())});
t('visszaszámlálás: ha a motor jár, 10 mp után robbanás; a fekete doboz megnevezi az okot',()=>{const g=drill(),C=g.sb.CDN;wearOut(g);g.frames(560);ok(!g.sb.DMG.busy());g.frames(80);ok(g.sb.DMG.busy());eq(g.T.S.bb.k,'core');const a=g.sb.BB.analyze(g.T.S.bb);ok(/fúrófej/i.test(a.title+a.what));ok(a.tips.length>0)});
t('visszaszámlálás: nincs, ha a szár tört el, ha a motor áll, távollét alatt, a felszínen, sandboxban',()=>{let g=drill();g.sb.SSL.brk();g.frames(3);eq(g.sb.CDN.left(),0);g=drill();g.T.S.en=0;wearOut(g);eq(g.sb.CDN.left(),0);g=drill();vm.runInContext('SIM_CU=1',g.sb);wearOut(g);eq(g.sb.CDN.left(),0);g=drill({depth:0});wearOut(g);eq(g.sb.CDN.left(),0);g=drill({sbx:1});wearOut(g);eq(g.sb.CDN.left(),0)});
t('visszaszámlálás: a főmenüben áll; hibás mentett érték ártalmatlan',()=>{const g=drill(),C=g.sb.CDN;wearOut(g);g.frames(10);const a=C.left();g.setMenu(true);C.menu=()=>true;g.frames(100);eq(C.left(),a);for(const v of[NaN,-3,'x',1e9,null]){g.T.S.cdn=v;ok(C.left()>=0&&C.left()<=10)}});
t('a pajzs feliratai mind a 8 fordításban megvannak',()=>{const w={};w.window=w;vm.createContext(w);vm.runInContext(rd('lang/en.js'),w);const need=['Hátsó test','Középső test','Csukló','Első pajzs','Pajzs','Pajzs állapota','Hő','Nyomás','Ép, bírja a mélységet.','MOTOR LEÁLLÍTÁSA'];
 for(const k of need)ok(w.I18N_DICT[k],k);for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const q={};q.window=q;vm.createContext(q);vm.runInContext(rd('lang/'+l+'.js'),q);for(const k of need)ok(q.I18N_PACK[w.I18N_DICT[k]],l+': '+k)}});
t('a v7.49 új fájlok mindkét listában',()=>{const h=rd('index.html'),s=rd('sw.js');for(const f of['data/shell.js','core/physics/shell.js','render/shieldfx.js','js/shield.js','js/coredown.js'])ok(h.includes('src="'+f+'"')&&s.includes("'"+f+"'"),f);ok(h.includes('ui/screens/shield.css')&&s.includes("'ui/screens/shield.css'"))});
};
