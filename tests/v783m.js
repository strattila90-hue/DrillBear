'use strict';
/* v7.83: Műhely, Gépészet – nagy kártya és nyolc alkatrész-kártya saját, szintenként más anyagú rajzzal (ui/screens/wsparts.js, data/wsparts.js). */
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({t,ok,eq,group,boot})=>{
group('v7.83) Műhely: alkatrész-kártyák, szintrajzok, átalakulás');
t('minden szinthez van rajz, együtt 2,5 MB alatt; a lista az előtöltésben és a csomagokban is benne van',()=>{const D=boot().sb.WSPART,m=rd('sw.js').match(/WS_PRE=\[([^\]]*)\]/)[1];let n=0,sum=0;
 for(const k in D.LV)for(let i=1;i<=D.LV[k];i++){const f=D.DIR+k+i+D.EXT;ok(fs.existsSync(R+f),f);ok(m.includes("'"+f+"'"),f);const b=fs.readFileSync(R+f);eq(b.toString('ascii',8,12),'WEBP');sum+=b.length;n++}
 eq(n,65);eq((m.match(/'/g)||[]).length,130);ok(sum<2.5e6,'méret '+sum);ok(/WS_PRE/.test(rd('tools/webfiles.js')));ok(/OPT=\[[^\]]*WS_PRE/.test(rd('sw.js')))});
t('a rajzok száma egyezik a katalógus szintjeivel, és minden szint rajza más',()=>{const g=boot(),D=g.sb.WSPART,BP=g.sb.BP;for(const p of BP.parts)eq(D.LV[p.k],p.t().length,p.k);eq(D.LV.l,g.sb.TRK.MAT.length);
 for(const k in D.LV){const h=new Set();for(let i=1;i<=D.LV[k];i++)h.add(rd(D.DIR+k+i+D.EXT));eq(h.size,D.LV[k],k)}});
t('rajz és méret: normál, 0 és szélső szint, hibás bemenet',()=>{const P=boot().sb.WSP;eq(P.src('d',0),'assets/ws/d1.webp');eq(P.src('d',9),'assets/ws/d10.webp');eq(P.src('d',99),'assets/ws/d10.webp');eq(P.src('l',-3),'assets/ws/l1.webp');eq(P.src('t',NaN),'assets/ws/t1.webp');ok(P.sc('d',0)<P.sc('d',5)&&P.sc('d',5)<P.sc('d',9));eq(P.sc('d',9),1)});
t('nyolc kártya; megvehető: zöld, különben sáv; legfelső szinten MAX',()=>{const g=boot(),S=g.T.S,BP=g.sb.BP;S.depth=0;S.x=0;BP.sub='g';BP.all=false;BP.sel='d';S.cash=0;let h=BP.html();
 eq((h.match(/class="du-tile wpc/g)||[]).length,8);eq((h.match(/du-tile wpc[^"]* ok"/g)||[]).length,0);ok(/<u><u style="width:0%">/.test(h));ok(!/NaN|undefined|Infinity/.test(h));
 S.cash=1e15;S.mt.m={'Vasérc':1e4,'Rézérc':1e3};h=BP.html();ok((h.match(/du-tile wpc[^"]* ok"/g)||[]).length>=7);
 for(const p of BP.parts){S.u[p.k]=p.t().length-1;BP.sel=p.k;const q=BP.html();ok(/Maximális szint/.test(q)&&/MAX/.test(q)&&!/wpnx/.test(q),p.k);ok(!/NaN|undefined|Infinity/.test(q),p.k)}});
t('fejlesztés: a régi rajz a kártyán marad az átalakulásig; pénz nélkül nincs átalakulás; „kevesebb mozgás” mellett sincs',()=>{const g=boot(),S=g.T.S,BP=g.sb.BP,P=g.sb.WSP;BP.all=false;S.depth=0;S.x=0;BP.sub='g';BP.sel='h';S.cash=1e9;S.mt.m={'Rézérc':100};const i=S.u.h;BP.buy();eq(S.u.h,i+1);const h=BP.html();ok(/wpold/.test(h)&&/wpsk/.test(h));ok(h.includes('assets/ws/h'+(i+1)+'.webp'));
 g.sb.NAT.reduced=()=>true;ok(!/wpold/.test(BP.html()));g.sb.NAT.reduced=()=>false;S.cash=0;BP.buy();eq(S.u.h,i+1);eq(P.up,null);ok(!/wpold/.test(BP.html()));
 const css=rd('ui/screens/wsparts.css');for(const n of['wpFl','wpSk'])ok(css.includes('@keyframes '+n)&&rd('js/appshell.js').includes("'"+n+"'"),n)});
t('lánctalp: saját kártya és csere a Gépészet fülről',()=>{const g=boot(),S=g.T.S,BP=g.sb.BP;BP.all=false;S.depth=0;S.x=0;S.cash=1e9;BP.sel='l';ok(/BP\.trk2\(1\)/.test(BP.html()));const c=S.cash;BP.trk2(1);eq(g.sb.TRK.st().m,1);ok(S.cash<c);ok(/2\/5/.test(BP.html()))});
t('Teljes gép: a számozott rajz a nagy kártyán; Részletek: az összevető tábla; alkatrészre koppintva visszaáll',()=>{const g=boot(),BP=g.sb.BP;BP.sub='g';BP.whole();let h=BP.html();ok(h.includes('id="bpdC"')&&h.includes('id="bpdM"')&&/wpal sel/.test(h));BP.pick('f');h=BP.html();ok(!h.includes('id="bpdC"')&&h.includes('id="bpdM"'));BP.more();ok(/class="bpt/.test(BP.html())&&/Fúrófej élessége/.test(BP.html()));BP.more();ok(!/class="bpt/.test(BP.html()))});
t('a millió rövid alakja más nyelven a pénznem mögött áll',()=>{const I=boot({store:{du_lang:'en'}}).sb.I18N;eq(I.tr('150 M Ft'),'$150 M');eq(I.tr('80 Mrd Ft'),'$80 B')});
t('verzió',()=>{ok(/VER\s*=\s*'8\.21'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v357'"));ok(rd('index.html').includes('data/wsparts.js')&&rd('index.html').includes('ui/screens/wsparts.js')&&rd('index.html').includes('ui/screens/wsparts.css'))});
};
