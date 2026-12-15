'use strict';
/* v6.11: felszíni felállás-visszafordítás, nagyobb Dioráma-kamera, forgó választókapcsoló (Z57). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z57) v6.11: felállás-visszafordítás, kamera, választókapcsoló');
t('felszín: LE közben JOBBRA-ra váltva a felállás azonnal visszafordul (lefekvés), nem halad félig felállva',()=>{const g=boot(),S=g.T.S,H=g.sb.HYD;S.depth=0;H.pose=0;H.seq={dir:1,a0:0,t0:Date.now(),dur:1e4,p:.5,pu:0};S.st='R';
 ok(H.step(1/60),'a gép áll, amíg lefekszik');eq(H.seq.dir,-1);S.st='D';H.step(1/60);eq(H.seq.dir,1,'újra LE: újra felállás');
 S.st='idle';const q=H.seq;H.step(1/60);eq(H.seq,q,'ÁLL: nem fordul');S.depth=40;S.st='R';H.step(1/60);eq(H.seq.dir,1,'a föld alatt nem fordít');H.seq=null});
t('felszín: álló gép fordulás közben is előbb lefekszik',()=>{const s=rd('js/hyd.js');ok(/HYD\.pose>=\.5&&\(!turning\|\|HYD\.cur\(\)>\.3\)\)\{HYD\.start\(-1\)/.test(s))});
t('kamera: Dioráma módban 1,5× közelebb, de a közeli nézet felső korlátja megmarad',()=>{const g=boot(),D=g.sb.THEMEDATA,h=rd('index.html');near(D.CAM_Z,1.5,1e-9);eq(D.CAM_ZMAX,2);ok(D.CAM_Z>1&&D.CAM_Z<=D.CAM_ZMAX);
 ok(/cz1=cz0\*\(window\.THEME&&THEME\.hd\(\)&&window\.THEMEDATA\?THEMEDATA\.CAM_Z:1\)/.test(h));ok(/zo=Math\.min\(cz1,Math\.max\(window\.CAM\?CAM\.zoom\(\):1,window\.THEMEDATA\?THEMEDATA\.CAM_ZMAX:2\)\)/.test(h))});
t('választókapcsoló: felület (ÁLL / ▶ / ▼ / ◀ felirat, forgó gomb, gázkar, fedeles FEL), magyar és angol',()=>{const g=boot(),J=g.sb.JOY,u=J.ui();
 for(const re of[/class="joy dial" id="joy"/,/id="joyK"/,/id="dlG"/,/id="dlU"/,/data-d="0"/,/data-d="R"/,/data-d="D"/,/data-d="L"/])ok(re.test(u),String(re));
 g.sb.I18N.lang='en';ok(/Selector switch/.test(J.ui()));g.sb.I18N.lang='hu'});
t('választókapcsoló: a képkocka-szinkron követi a gép irányát (magától megállt gép → ÁLL állás), és csak változáskor nyúl a DOM-hoz',()=>{const g=boot(),S=g.T.S,J=g.sb.JOY;J.a=90;J.dir='R';S.st='idle';J.sync();eq(J.dir,null);
 S.st='D';J.sync();eq((J.a%360+360)%360,180);let n=0;const om=J.mark;J.mark=()=>{n++};J.sSt=S.st;J.sG=J.gas();J.sO=false;J.cov=0;J.sync();J.sync();eq(n,0,'változatlan állapot: nincs DOM-írás');J.mark=om;
 const s=rd('js/joy.js'),i=s.indexOf(' sync(){'),j=s.indexOf('}};',i);ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)),'zero-GC')});
t('teljesítmény: a világpuffer sűrűsége a minőség-szint szerint korlátos (lassú gépen kisebb), és a vászon is ezen a sűrűségen van (1:1 másolás)',()=>{const g=boot(),T=g.sb.THEME,D=g.sb.THEMEDATA,G=g.sb.Gov;eq(D.PIX_Q.length,3);ok(D.MAX_BUF_PX<=1.2e6);
 const q0=G.q;for(let q=0;q<=2;q++){G.q=q;near(T.pd(3,412,800),Math.min(1/D.PIX_CSS,D.PIX_Q[q]),1e-9)}G.q=q0;ok(D.PIX_Q[0]<=D.PIX_Q[1]&&D.PIX_Q[1]<=D.PIX_Q[2]);
 const h=rd('index.html');ok(/const dp=window\.THEME&&window\.HDFX&&THEME\.hd\(\)\?THEME\.pd\(DPR\(\),cv\.clientWidth,cv\.clientHeight\|\|300\)/.test(h));
 ok(/if\(q>=2&&!\(W\.THEME&&THEME\.hd&&THEME\.hd\(\)\)/.test(rd('js/realism.js')),'Dioráma módban nincs teljes képes kicsinyítés');ok(!/g\.drawImage\(b,0,0,b\.width,b\.height,0,0,bw,bh\)/.test(rd('js/hd2dfx.js')),'a makett-homály csak a sávokat kicsinyíti')});
t('kijelzők: a raktár-jelző alapból rejtve (visszakapcsolható); a minitérkép bal felül, a kazán alá igazodik',()=>{const g=boot(),P=g.sb.PN,S=g.T.S;S.set.ph={};ok(!P.vis('cgo'));ok(P.vis('map'));P.set('cgo',1);ok(P.vis('cgo'));P.all();ok(P.vis('cgo'));
 ok(/#mmap\{position:absolute;top:58px;left:8px;/.test(rd('ui.css')));const C=g.sb.CAM,el={style:{},_py:0};C.place(el);eq(el.style.top,'58px');eq(el._py,58);
 ok(/const m=W\.CAM&&CAM\.el;if\(m&&m\.style\.display!=='none'&&m\._py>0&&m\._py\+CAM\.MH>b\)b=m\._py\+CAM\.MH/.test(rd('js/steam.js')))});
t('műhely: a raktér a rajzon nagy rekesz (töltöttséggel, ládákkal), nem vékony csík',()=>{const g=boot(),B=g.sb.BP;B.sel='c';const h=B.html(),m=h.match(/<g class="part[^"]*"><rect class="ln dash" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)" rx="3"\/><rect class="lv"/);ok(m,'raktér-rekesz');ok(+m[1]>=80&&+m[2]>=24,m&&m[1]+'×'+m[2]);ok((h.match(/l14 11M/g)||[]).length>=4,'ládák')});
t('háttér: kétszeres felbontású kőzetcsempe finom részletekkel, éles fenyves, enyhébb makett-homály',()=>{const D=boot().sb.THEMEDATA;eq(D.HTEX.Q,2);ok(D.HTEX.MICRO.DOT>0);eq(D.HSKY.DP,2);ok(D.HSKY.TEETH>0);ok(D.TILT_A<=.5&&D.TILT_TOP<=.08)});
t('verzió: VER 6.11, sw gyorsítótár v209',()=>{ok(/VER='6\.11'/.test(rd('index.html')));ok(/V='drillup-v209'/.test(rd('sw.js')))});
};
