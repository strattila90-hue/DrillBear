'use strict';
/* v8.02: a behúzható futómű (docs/TERV_futomu.md) – data/undercarriage.js, core/physics/undercarriage.js */
module.exports=({group,t,eq,ok,near,boot})=>{
group('v8.02) behúzható futómű, akna, fényszórók, domború fúrófej');
const g=boot(),sb=g.sb,D=sb.UCDATA,C=sb.UCG,BAD=[NaN,Infinity,-Infinity,undefined,null,-5,99],O=new Float64Array(9);
t('behúzva semmi nem nyúlik túl a furaton, a talp alja egy síkban a hassal; kint a tengely a talajon álló géphez igazodik',()=>{
 near(C.axle(0,1)+D.OUT_R,D.BELLY,.011,'sík has');near(C.axle(D.LIFT,0),D.CY+D.LIFT,1e-9);near(C.axle(0,0),D.CY,1e-9);
 ok(D.PAD.Y0+D.PAD.EXT+D.PAD.H/2<D.BORE_R,'tolólap a furatban');ok(C.lens(O,1,0,1)[1]<D.BORE_R,'résfény a furatban');
 let p=9;for(let d=0;d<=1.0001;d+=.05){const y=C.axle(0,d);ok(y<=p+1e-9,'a talp csak emelkedik');p=y}});
t('sorrend: az ajtó csak behúzott talpnál zár, a tolólap csak zárt ajtónál mozdul, a lámpa a test ereszkedése előtt zár',()=>{
 for(let d=0;d<=1.0001;d+=.02)for(const L of[0,.05,.3,1,1.6]){if(C.door(L,d)>0)near(C.axle(0,d),D.CY_IN,1e-9,'ajtó mozgó talpnál '+d);if(C.shoe(L,d)>0)ok(C.door(0,d)>.85,'tolólap nyitott ajtónál '+d)}
 eq(C.door(0,1),1);eq(C.door(1.6,1),0);eq(C.door(0,0),0);eq(C.shoe(1.6,1),0);eq(C.lamp(1.6),1);eq(C.lamp(.8),0)});
t('az első lánctalp teljes egészében az első tagon; az aknák a tagokon belül, a talp befér az aknába',()=>{const J=sb.JSKDATA,f=D.U[1],r=D.U[0];
 ok(f.xr-D.OUT_R>J.CUT_F,'nem lóg a csukló alá');ok(f.bay[0]>J.CUT_F&&r.bay[1]<J.CUT_R,'aknák');for(const u of D.U)ok(u.bay[0]<=u.xr-D.OUT_R+1e-9&&u.bay[1]>=u.xf+.54-1e-9,'befér');
 eq(JSON.stringify(sb.TRK.units()),JSON.stringify(D.U.map(u=>[u.xr,u.xf])),'egy forrás')});
t('nyugalomban a kerekek nem érnek össze, minden görgő a lánc belső ívére támaszkodik',()=>{for(const u of D.U){const p=[[u.xr,0,.54],...u.w.map(x=>[x,u.wy,u.r]),[u.xf,0,.45]];
 for(let i=1;i<p.length;i++)ok(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])>=p[i][2]+p[i-1][2],'hézag '+i);near(u.wy+u.r,.54,1e-9,'talp')}});
t('a rugóstag mindkét vége csapon a teljes rugóúton; összenyomva rövidebb, a hossza a megengedett tartományban',()=>{const P=sb.PHYSDATA;
 for(let u=0;u<D.U.length;u++)for(let i=0;i<D.U[u].w.length;i++){let pr=9;for(let z=-P.SUSP_DN_M;z<=P.SUSP_UP_M*.8+1e-9;z+=.02){C.strut(O,u,i,z);near(O[2],D.U[u].w[i],1e-9,'agy');near(O[3],D.U[u].wy-z,1e-9);near(O[7]-O[3],D.SPR_B[1],1e-9,'a rugó alja az agyon');near(O[5],D.SPR_T[1],1e-9,'a teteje a kereten');ok(O[5]>=D.BEAM[0]&&O[5]<=D.BEAM[1],'a keret magasságában');
  if(z<.3){ok(O[8]<=pr+1e-9,'rövidül');pr=O[8]}ok(O[8]>.02&&O[8]<=.8,'hossz '+O[8])}}});
t('teleszkóp és ollós kar: a fokozatok sorban, a löket két fokozattal megvan, a könyök végig összeér',()=>{for(const [L,d] of[[0,0],[0,1],[.4,0],[1.6,0]]){C.leg(O,L,d);ok(O[0]<=O[1]+1e-9&&O[1]<=O[2]+1e-9,'sorrend');near(O[2],C.axle(L,d)+D.LEG_FOOT,1e-9)}
 C.leg(O,1.6,0);ok(O[1]-O[0]<=O[0]-D.LEG_TOP&&O[2]-O[1]<=O[0]-D.LEG_TOP,'egy fokozat elfér a köpenyben');const h=O[2]-O[0];C.knee(O,O[0],O[2]);ok(O[0]>.05,'az olló nem feszül ki teljesen');near(Math.hypot(O[0],h/2),D.SCI,1e-9)});
t('lámpa: a rajz és a fény ugyanabból a pontból (js/vlight.js); a fej nem takarja ki a felső fényszórót',()=>{const P=sb.VL.P;sb.TBM.L=1.6;sb.VL.upd({dep:0});C.lens(O,0,1.6,0);near(P.front[0],O[0],1e-6);near(P.front[1],O[1],1e-6);C.lens(O,1,1.6,0);near(P.frontLow[1],O[1],1e-6);
 sb.TBM.L=0;sb.VL.upd({dep:1});near(P.front[0],D.LAMP.SLIT[0],1e-6);near(P.front[1],-D.LAMP.SLIT[1],1e-6);ok(D.LAMP.TOP[1]+D.LAMP.R<sb.JTDATA.FLANGE[0][1],'a fej széle fölött')});
t('hibás bemenet: minden kimenet véges',()=>{for(const a of BAD)for(const b of BAD){for(const v of[C.axle(a,b),C.door(a,b),C.shoe(a,b),C.lamp(a),C.rise(b)])ok(Number.isFinite(v));for(const f of[()=>C.strut(O,0,0,a),()=>C.strut(O,1,9,a),()=>C.leg(O,a,b),()=>C.knee(O,a,b),()=>C.lens(O,1,a,b)]){O.fill(0);f();ok(Array.from(O).every(Number.isFinite))}}});
};
