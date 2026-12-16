'use strict';
/* v6.13 / 1. szakasz: natív felbontás fokozatos tartalékkal (Auto), „Natív felbontás kényszerítése”, gyorsabb gép-körvonal (Z59). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z59) v6.13: natív felbontás, felbontás-lépcső, körvonal');
t('Auto: natív DPR, teljes effektek; a világpuffer a vászon sűrűségén (csak memória-korlát)',()=>{const g=boot(),G=g.sb.Gov,T=g.sb.THEME,D=g.sb.THEMEDATA;G.setMode('a');G.rs=0;eq(G.q,2);eq(G.dpr(3),3);eq(G.dpr(1.25),1.25);
 near(T.pd(3,386,713),3,1e-9);G.rs=1;near(T.pd(G.dpr(3),386,713),2,1e-9);G.rs=0;const big=T.pd(3,3840,2160);ok(3840*2160*big*big<=D.FULL_BUF_PX*1.0001,'4K-n is korlátos');ok(D.FULL_BUF_PX>=8e6);
 for(const [d,w,h] of [[0,400,800],[NaN,400,800],[Infinity,1e9,1e9],[-1,-5,7]]){const v=T.pd(d,w,h);ok(isFinite(v)&&v>0)}});
t('Auto indulás: érintőképernyős telefonon 2×-ről, asztalon natívról',()=>{const g=boot(),G=g.sb.Gov;eq(G.RS.join(),'0,2,1.5');ok(G.guess()===0||G.guess()===1)});
t('natív felbontás kényszerítése: mindig a kijelző sűrűsége, eszköz-szinten megmarad, nincs felbontás-lépcső',()=>{const g=boot(),G=g.sb.Gov;G.setMode('a');G.rs=2;G.setNat(true);eq(G.rs,0);eq(G.dpr(3),3);eq(g.store.du_nat||g.sb.localStorage.getItem('du_nat'),'1');
 for(let i=0;i<600;i++)G.frame(45);eq(G.rs,0,'nem lép le');eq(G.dpr(3),3);G.setMode('1');eq(G.dpr(3),3,'kézi fokozatban is natív');G.setNat(false);eq(G.dpr(3),1.5);G.setMode('a')});
t('beállítás: kapcsoló magyarul és angolul; a teljesítmény-figyelő a felbontás-visszavételt is jelzi',()=>{const g=boot(),G=g.sb.Gov;ok(/Natív felbontás kényszerítése/.test(G.natHTML()));ok(/Gov\.setNat\(this\.checked\)/.test(G.natHTML()));
 ok(/Force native resolution/.test(rd('js/base.js')));ok(/Gov\.natHTML\?Gov\.natHTML\(\):''/.test(rd('index.html')));ok(/r>PF\.r/.test(rd('js/perf.js')))});
t('gép-körvonal: egész képpontos eltolás (tiszta másolás, nincs simító szűrés)',()=>{ok(/x\.drawImage\(olS,0,0,bw,bh,Math\.round\(bx\+Math\.cos\(q\)\*tq\),Math\.round\(by\+Math\.sin\(q\)\*tq\),bw,bh\)/.test(rd('index.html')))});
t('pixel-art gép: a sprite-rács egész szorzóval nagyítódik (3× → 2), 2×-en és klasszikus témában nincs nagyítás',()=>{const g=boot(),vm=require('vm'),T=g.sb.THEME,D=g.sb.THEMEDATA;eq(D.SPR_DP,1.5);const hd0=T.hd,dw0=T.dpw;
 T.hd=()=>true;T.dpw=3;eq(vm.runInContext('PXK()',g.sb),2);T.dpw=2;eq(vm.runInContext('PXK()',g.sb),1);T.dpw=2.625;eq(vm.runInContext('PXK()',g.sb),2);T.hd=()=>false;T.dpw=3;eq(vm.runInContext('PXK()',g.sb),1);T.hd=hd0;T.dpw=dw0;
 const h=rd('index.html');ok(/x\.imageSmoothingEnabled=false;x\.drawImage\(olF,0,0,OLP\.fw,OLP\.fh,bx-OLP\.fx\*pk,by-OLP\.fy\*pk,OLP\.fw\*pk,OLP\.fh\*pk\)/.test(h),'egyetlen simítás nélküli nagyítás');ok(/if\(pk>1\)\{OUTLpx\(x,draw,m,T,pk,Math\.floor\(bx\),Math\.floor\(by\),bw,bh\);return\}/.test(h))});
t('vetett árnyék és peremfény: a sziluett eltolva, lágyan, a gép alá; a peremfény a sprite része (grade)',()=>{const g=boot(),D=g.sb.THEMEDATA,h=rd('index.html');ok(D.CAST.A>0&&D.CAST.A<1&&D.CAST.DX>0&&D.CAST.DY>0);ok(/f\.globalAlpha=CA\.A;f\.drawImage\(olS,0,0,sw,sh,OLP\.fx\+OLP\.ox,OLP\.fy\+OLP\.oy,sw,sh\)/.test(h),'v6.13 5. szakasz: az árnyék a sprite-rácson, ugyanabban a pufferben');ok(h.indexOf('f.globalAlpha=CA.A')<h.indexOf("f.drawImage(olC,0,0,sw,sh,OLP.fx"),'az árnyék a gép előtt');ok(!/x\.globalAlpha=CA\.A;x\.imageSmoothingEnabled=true/.test(h),'nincs külön natív árnyék-másolás');ok(/HM\.grade\(c,sw,sh,OLM,olS\)/.test(h),'a sziluett a grade maszkja')});
t('fal-darabok: világhoz rögzített rács, egész képpontos másolás (nincs rés), változáskor újraépül, korlátos memória',()=>{const g=boot(),C=g.sb.TCH;ok(!!C);eq(C.SZ,512);ok(C.MAX>=6&&C.MAX<=32);
 const LY=g.sb.LY||require('vm').runInContext('LY',g.sb);ok(!C.same(3,10,LY));ok(C.same(3,10,LY),'azonos lépték: marad');ok(!C.same(3.5,10,LY),'új lépték: újraépül');ok(!C.same(3.5,12,LY));
 const s=rd('js/hd2dchunk.js');ok(/px=Math\.round\(m\.e\+\(i\*Tc-U0\)\*sc\),py=Math\.round\(m\.f\+\(j\*Tc-V0\)\*sc\)/.test(s));ok(/cxL=P\.rx\*K-i\*Tc,cyL=P\.ry\*K-j\*Tc/.test(s),'a darab kamerája csak a világtól függ');
 ok(C.draw({getTransform:()=>({a:3,b:0,c:0,d:3,e:0,f:0})},C.P)===false,'dokumentum nélkül a közvetlen rajzolás fut');
 const h=rd('index.html');ok(/if\(wbx&&!hill&&!turbo&&!gwOn&&window\.TCH\)/.test(h),'v7.0: a Pixi-út (gwOn) alatt a Canvas2D darab-gyorsítótár nem fut');ok(/if\(tcOn\)\{[^]*HTEX\.glowFill\(x,li,M,0,a,w,b-a,ts\)\}HTEX\.glowFlush\(x,ts\);x\.restore\(\)\}return\}/.test(h),'az izzás továbbra is képkockánként');
 ok(/js\/hd2dchunk\.js/.test(h)&&/'js\/hd2dchunk\.js'/.test(rd('sw.js')))});
t('tilt-shift: negyed méretű pufferből, lágy maszkkal, sávonként egyetlen másolás; a maszk csak méretváltáskor készül',()=>{const g=boot(),D=g.sb.THEMEDATA;eq(D.TILT_DS,4);ok(D.TILT_STOPS>=4);const f=rd('js/hd2dfx.js');
 ok(/if\(t1>0\)m\.drawImage\(bl,0,0,bw,tb\*sy,0,0,cv\.width,tb\);if\(b1>b0\)m\.drawImage\(bl,0,\(hp-bb\)\*sy,bw,bb\*sy,0,hp-bb,cv\.width,bb\);/.test(f));ok(/if\(HDFX\.tgK!==gk\)/.test(f));ok(!/for\(let i=0;i<n;i\+\+\)\{const a=D\.TILT_A/.test(f),'nincs lépcsős többmenetes másolás')});
t('depó munkásai: peremfény a fény felőli éleken és irányított vetett árnyék (mint a gépnél), zero-GC',()=>{const g=boot(),H=g.sb.THEMEDATA.HDEP;ok(/rgba\(/.test(H.WK_RIM));ok(H.WK_SH.L>0&&/rgba\(/.test(H.WK_SH.C));const s=rd('js/hd2ddepot.js'),i=s.indexOf('function worker('),j=s.indexOf('// ---- éjjeli fény',i);ok(i>0&&j>i);const b=s.slice(i,j);
 ok(/c\.fillStyle=WS\.C;c\.beginPath\(\);c\.moveTo\(bx-q,by\);c\.lineTo\(bx\+q,by\);c\.lineTo\(bx\+q\+sl,by\+sl\*\.5\)/.test(b));ok((b.match(/t\.WK_RIM/g)||[]).length>=2);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(b))});
};
