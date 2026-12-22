'use strict';
/* v7.31 (Straszi): csapolás az öntödében – ciklus, Newton-hűlés, kéreg, salak, szintek, szikrák és füst (core/physics/tapping.js, data/tapping.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=String(b);b=b.slice(b.indexOf('{')).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
group('Z149) v7.31 – csapolás az öntödében');
t('ciklus: nyitás -> folyás -> zárás -> hűlés, ismétlődik; a nyílás és a folyam 0..1; a folyam csak a nyitás végén indul, záráskor elapad',()=>{const g=boot(),T=g.sb.TAP,D=g.sb.TAPDATA;ok(Object.isFrozen(D)&&Object.isFrozen(D.TIERS));
 const C=D.PH_S.reduce((a,b)=>a+b,0);near(T.CYC,C,1e-9);const seq=[];for(let x=0;x<C;x+=.05){const p=T.at(C*5+x);if(seq[seq.length-1]!==p)seq.push(p);ok(T.open>=0&&T.open<=1&&T.flow>=0&&T.flow<=1&&T.k>=0&&T.k<=1)}eq(seq.join(''),'0123');
 T.at(.1);eq(T.flow,0,'a nyitás elején még nem folyik');T.at(D.PH_S[0]*.999);ok(T.flow>.9);T.at(D.PH_S[0]+1);eq(T.flow,1);eq(T.open,1);
 T.at(D.PH_S[0]+D.PH_S[1]+D.PH_S[2]*.5);ok(T.flow>0&&T.flow<1&&T.since>0,'zárás');T.at(C-.01);eq(T.flow,0);eq(T.open,0);ok(T.since>D.PH_S[2]);
 eq(T.at(C*3+.1),0,'a következő ciklus');eq(T.n,3)});
t('hő: Newton-hűlés T0-ról a környezetire; a mag lassabban hűl, mint a szél; 0 kornál T0; szín fehér-sárgától sötétvörösig',()=>{const g=boot(),T=g.sb.TAP,D=g.sb.TAPDATA;
 near(T.temp(0,0),D.T_TAP_C,1e-9);near(T.temp(0,1),D.T_TAP_C,1e-9);near(T.temp(1e9,0),D.T_AMB_C,1e-6,'végtelen idő után környezeti');
 near(T.temp(D.TAU_EDGE_S,1),D.T_AMB_C+(D.T_TAP_C-D.T_AMB_C)/Math.E,1e-6,'egy időállandó után 1/e');
 let p0=1e9,p1=1e9;for(let a=0;a<120;a+=2){const c=T.temp(a,0),e=T.temp(a,1);ok(c<=p0&&e<=p1,'monoton hűl');ok(e<=c+1e-9,'a szél hidegebb');p0=c;p1=e}
 ok(T.temp(10,1)-T.temp(20,1)<T.temp(0,1)-T.temp(10,1),'egyre lassabban hűl');
 eq(T.col(T.temp(0,0)),0,'friss: fehér-sárga');eq(T.col(T.temp(60,1)),D.COL.length-1,'hűlt szél: a legsötétebb');let pc=0;for(let a=0;a<60;a+=1){const c=T.col(T.temp(a,1));ok(c>=pc);pc=c}
 eq(T.crust(0),0);ok(T.crust(100)>.99);for(let a=1;a<60;a+=5){const k=T.crack(a);ok(k<=T.temp(a,0)+1e-9&&k>=T.temp(a,1)-1e-9,'a repedés a kéreg és a mag között izzik')}});
t('a fém kora a csatornában: folyás alatt x/v, elapadás után a zárás óta eltelt idő is hozzáadódik; salak a gát után válik külön',()=>{const g=boot(),T=g.sb.TAP,D=g.sb.TAPDATA;
 T.at(D.PH_S[0]+2);near(T.age(D.FLOW_V_MS*3),3,1e-9);eq(T.age(0),0);T.at(D.PH_S[0]+D.PH_S[1]+D.PH_S[2]+4);near(T.age(0),D.PH_S[2]+4,1e-9);
 eq(T.slag(0),0);eq(T.slag(D.SLAG_AT),0);eq(T.slag(1),1);ok(T.slag(D.SLAG_AT+.1)>0)});
t('szintek: nagyobb olvasztó, hosszabb csatorna, több üst; az üstök sorban telnek',()=>{const g=boot(),T=g.sb.TAP,D=g.sb.TAPDATA;let pr=0,pl=0,pn=0;
 for(let lv=0;lv<=12;lv++){const L=T.layout(lv);ok(L.r>=pr&&L.len>=pl&&L.n>=pn,'nem csökken: '+lv);pr=L.r;pl=L.len;pn=L.n}eq(T.layout(0).n,1);eq(T.layout(99).n,D.TIERS.N[D.TIERS.N.length-1]);eq(T.layout(99).tier,2);
 eq(T.layout(NaN).tier,0);eq(T.layout(-5).tier,0);
 const n=3;T.at(D.PH_S[0]+D.PH_S[1]*.2);eq(T.active(n),0);ok(T.fill(0,n)>0&&T.fill(1,n)===0);T.at(D.PH_S[0]+D.PH_S[1]*.9);eq(T.active(n),2);eq(T.fill(0,n),1);eq(T.fill(1,n),1);ok(T.fill(2,n)>0&&T.fill(2,n)<1);
 T.at(T.CYC-.5);eq(T.active(n),-1);eq(T.fill(2,n),1,'hűléskor tele marad');T.at(.2);eq(T.fill(0,n),0,'a következő ciklusban üres')});
t('a csapolási elrendezés elfér: az olvasztó, a csatorna és az üstök a csarnok és a vágány között, az út előtt; a legnagyobb fokozatnál is',()=>{const g=boot(),D=g.sb.TAPDATA,K=g.sb.DOCKDATA,GD=g.sb.GROUNDDATA,T=g.sb.TAP;
 const hall=K.FDRY,F=D.FURN;for(let i=0;i<3;i++){const r=D.TIERS.R[i],len=D.TIERS.LEN[i],n=D.TIERS.N[i],yE=F[1]+r+.1+len;ok(F[0]-r>hall[0]+hall[2]+.3,'az olvasztó a csarnok mellett');
  ok(yE+.2<GD.ROAD[1]-.3,'a csatorna az út előtt: '+i);ok(D.LADLE_X+D.LADLE_R<g.sb.THEMEDATA.HDEP.RAIL_X-g.sb.THEMEDATA.HDEP.RAIL_W/2-.5,'az üstök a vágány előtt');
  for(let k=0;k<n;k++){const y=yE-D.LADLE_END-k*D.LADLE_STEP;ok(y-D.LADLE_R>F[1]+r,'az üst az olvasztó előtt: '+i+'/'+k)}}
 near(K.CYCLE_S,T.CYC,1e-9,'az öntés a csapolással egy ütemben');ok(K.PH[0]>=(D.PH_S[0]+D.PH_S[1]+D.PH_S[2])/T.CYC-1e-9,'a futódaru a csapolás vége után indul')});
t('szikrák és füst: véges pozíció, a szikra a talaj fölött, élete 0..1; hibás bemenetre is véges; a kimenet a kapott tömbbe íródik',()=>{const g=boot(),T=g.sb.TAP,D=g.sb.TAPDATA,o=new Float64Array(5);
 let seen=0;for(let i=0;i<D.SPARKS;i++)for(let x=0;x<T.CYC;x+=.37){const r=T.spark(i,x,41,36,1,o);ok(r===o);ok(Number.isFinite(o[0])&&Number.isFinite(o[1])&&o[2]>=0&&o[3]>=0&&o[3]<=1);if(o[3]>0)seen++}
 ok(seen>0,'van szikra');T.at(T.CYC-.2);let on=0;for(let i=0;i<D.SPARKS;i++){T.spark(i,T.CYC-.2,41,36,1,o);if(o[3]>0)on++}eq(on,0,'hűléskor nincs szikra');
 for(const v of[NaN,Infinity,-Infinity,-3]){T.spark(3,v,41,36,1,o);ok(o.slice(0,4).every(Number.isFinite));T.smoke(2,v,41,36,4,o);ok(o.every(Number.isFinite));ok(Number.isFinite(T.temp(v,v))&&Number.isFinite(T.crust(v)));T.at(v);ok(Number.isFinite(T.flow)&&Number.isFinite(T.k))}
 T.smoke(1,5,41,36,4,o);ok(o[2]>=4&&o[4]>=D.SMOKE_R[0]&&o[4]<=D.SMOKE_R[1])});
t('zero-GC: a csapolás logikája képkockánként nem foglal; bekötés: data/tapping.js és core/physics/tapping.js az index.html-ben és az sw.js-ben',()=>{const g=boot(),T=g.sb.TAP;
 for(const k of['at','age','temp','crust','crack','col','slag','layout','fill','active','spark','smoke'])noGC(T[k],'TAP.'+k);
 const h=rd('index.html'),sw=rd('sw.js');let last=-1;for(const f of['data/tapping.js','core/physics/tapping.js']){const i=h.indexOf('src="'+f+'"');ok(i>last,f);last=i;ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(last<h.indexOf('src="js/depotdock.js"'),'a depó-logika előtt');ok(g.sb.MODS.includes('tapping'))});
t('rajz: a csapolás minden fázisban és szinten hibátlanul rajzolódik; a felirat csapoláskor „Öntöde · csapolás” (EN: „Foundry · tapping”)',()=>{const g=boot(),S=g.T.S,sb=g.sb;g.T.tab=3;
 for(const l of[0,2,4,6]){S.bd={s:l,b:l,v:l,m:l};for(let i=0;i<8;i++){sb.DG.t=sb.TAP.CYC*(3+i/8);eq(g.frames(2,100).length,0,'szint '+l+', '+i)}}ok(!sb.DG.err,sb.DG.err);ok(!sb.HDEP.err,sb.HDEP.err);
 const d=rd('js/hd2ddepot.js');ok(/HTAP\.tapping\(\)\?L\('Öntöde · csapolás','Foundry · tapping'\)/.test(d));ok(/HTAP\.static\(c,t,KIT,ls\)/.test(d)&&/HTAP\.dyn\(c,t,KIT,tt,ls,PXM,dk\)/.test(d)&&/HTAP\.lit\(Z,KIT,glow,a\)/.test(d));
 sb.TAP.at(sb.TAPDATA.PH_S[0]+1);ok(sb.HTAP.tapping());sb.TAP.at(sb.TAP.CYC-.1);ok(!sb.HTAP.tapping())});
t('Pixi-készlet: a szikrák, a füst és a fények egyszer jönnek létre (a színpad felépítésekor), képkockánként nem foglal; a C2D-rajz sem; „kevesebb mozgás” mellett nincs hőremegés',()=>{const g=boot(),sb=g.sb,D=sb.TAPDATA;
 const f=rd('js/gfxtap.js'),gd=rd('js/gfxdepot.js');ok(/GTAP\.build\(P,S\)/.test(gd)&&/GTAP\.frame\(s,ox,oy,Q\)/.test(gd),'bekötve a depó-színpadba');
 const b=f.slice(f.indexOf('build(P,S){'),f.indexOf('frame(s,ox,oy,Q){'));ok(/D\.SPARKS/.test(b)&&/D\.SMOKE/.test(b)&&/D\.LIGHTS/.test(b)&&/BLEND_MODES/.test(b),'készlet a build-ben');
 noGC(sb.GTAP.frame,'GTAP.frame');for(const k of['geo','front','level','dyn','c2dFx','lit','tapping'])noGC(sb.HTAP[k],'HTAP.'+k);
 ok(/NAT\.reduced\(\)/.test(String(sb.HTAP.dyn))&&/if\(!rm&&fl>\.05\)/.test(String(sb.HTAP.dyn)),'hőremegés: kevesebb mozgás');
 const h=rd('index.html'),sw=rd('sw.js');for(const x of['js/hd2dtap.js','js/gfxtap.js']){ok(h.includes('src="'+x+'"')&&sw.includes("'"+x+"'"),x);ok(h.indexOf('src="'+x+'"')<h.indexOf('src="js/hd2ddepot.js"'),'a depó előtt: '+x)}
 ok(sb.MODS.includes('hd2dtap')&&sb.MODS.includes('gfxtap'))});
};
