'use strict';
/* v7.80: Verne-beszámolók (data/verne.js) a Beszámolók listájában (js/story.js) */
module.exports=({group,t,eq,ok,boot})=>{
group('Z201) v7.80: Verne-beszámolók');
const lit=O=>O.DB.filter(e=>e.id>24);
t('a régi beszámolók azonosítója változatlan, a nyolc új a 25–32.; a lista mélység szerint nő',()=>{const O=boot().sb.STO;eq(O.DB.length,32);const by=id=>O.DB.find(e=>e.id===id);
 eq([by(1).d,by(8).d,by(17).d,by(19).d,by(24).d],[20,970,12262,35e3,6e6]);eq(lit(O).map(e=>e.id),[25,26,27,28,29,30,31,32]);for(let i=1;i<O.DB.length;i++)ok(O.DB[i].d>O.DB[i-1].d,'sorrend: '+O.DB[i].t);
 for(const e of lit(O))ok(e.k==='{i:book}'&&e.d<6371e3,e.t)});
t('a mélység elérésekor jelenik meg, egyszer; a Tudás fülön a legendák közé kerül',()=>{const g=boot(),S=g.T.S,O=g.sb.STO;S.depth=850;g.frames(3,30);ok(!O.has(25));O.cur=null;O.gap=0;O.Q.length=0;S.depth=905;O.check(.05);ok(O.has(25));eq(O.cur&&O.cur.id,25);
 const n=S.sty.length;O.cur=null;O.gap=0;O.check(.05);eq(S.sty.length,n);ok(!O.cur);const e=g.sb.LOGB.entries().find(x=>x.k==='st:25');eq([e.kind,e.cat],['myth','mythic'])});
t('régi mentés: a megtaláltak megmaradnak, a kihagyott új kártyákból csak a legmélyebb ugrik fel; 0 és hibás mélység ártalmatlan',()=>{const g=boot(),S=g.T.S,O=g.sb.STO;S.sty=[];for(let i=1;i<=22;i++)if(i!==21&&i!==22)S.sty.push(i);const old=S.sty.slice();S.depth=148e3;O.cur=null;O.gap=0;O.Q.length=0;O.check(.05);
 for(const i of old)ok(O.has(i));eq(S.sty.length,old.length+7);eq(O.cur.id,31);eq(O.Q.length,0);const n=S.sty.length;for(const b of[0,NaN,Infinity]){S.depth=b;O.check(.05)}eq(S.sty.length,n)});
t('a középpont kártyája az utolsó kilométeren jön',()=>{const g=boot(),S=g.T.S,O=g.sb.STO;S.depth=6369e3;O.check(.05);ok(!O.has(32));S.depth=6370.5e3;O.check(.05);ok(O.has(32))});
t('mind a 12 nyelven megjelenik, a mértékegység és a szám sértetlen',()=>{for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const g=boot({store:{du_lang:l}}),I=g.sb.I18N,E=boot({store:{du_lang:'en'}}).sb.I18N;for(const e of lit(g.sb.STO)){const a=I.tr(e.t),b=I.tr(e.s);ok(a!==e.t&&b!==e.s,l+': '+e.t);if(l!=='en')ok(a!==E.tr(e.t)&&b!==E.tr(e.s),l+' angolul maradt: '+e.t);for(const n of e.s.match(/\d+/g)||[])ok(b.replace(/[.,\s\u00a0]/g,'').includes(n)||n==='28'||n==='40',l+' szám: '+n+' – '+b)}}});
t('kinyitott kártya: nincs négysoros levágás; a fájl a szkript- és az sw-listában',()=>{const rd=f=>require('fs').readFileSync(require('path').join(__dirname,'..',f),'utf8');ok(/#stoCard\.open \.stb\{-webkit-line-clamp:none\}/.test(rd('ui/screens/hud.css')));const h=rd('index.html');ok(h.indexOf('data/verne.js')>0&&h.indexOf('data/verne.js')<h.indexOf('js/story.js'));ok(rd('sw.js').includes("'data/verne.js'"))});
};
