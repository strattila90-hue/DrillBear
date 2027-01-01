/* Drill Up v7.16 F3b – a bázis sávja előre sütött 2D csempékből (SBK).
   A talaj- és bázis-menet (js/gfxbase.js GBASE.lay: talaj, vágány, műhely, tartály, trafó, depócsarnok, díszek, labor, SG-3, indítóállás)
   a bázis zónájában (data/gfxsurf.js SBAKE.ZONE) csempénként EGYSZER sül a meglévő Pixi-jelenetből 2D vászonra; képkockánként csak
   csempénként egy drawImage fut, Pixi-render és visszaolvasás nélkül. Mozgó elem csak a vonat (kocsinként egy drawImage sütött képből)
   és a depókészlet magassága (egy fillRect). A daru és a csigasor áll (K3), a felszínen nincs világítás (F2).
   Újrasütés képkockánként legfeljebb egy csempe: nyelv, labor/torony/trafó-szint, Pixi-készlet változásakor (amíg a látható csempe
   el nem készül, a régi út rajzol); napszak-lépcső (DQ) vagy nagyítás (k, TOL) változásakor a régi csempe rajzol, amíg az új el nem készül. A zónán kívül, dombon a régi út.
   SBK.on = false: a régi út (A/B mérés). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const SD=()=>W.GSDATA,G0=()=>W.GSURF,GB=()=>W.GBASE,DQ=32,cl=(v,a,b)=>v<a?a:v>b?b:v;
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,i:-1,hk:-1,dq:-1,k:0,use:0}:null};
const SBK={on:true,act:false,T:[],tr:null,up:0,dn:0,k:0,twm:0,n:0,flat:-1,fl0:-1,use:0,vis:[],sc:[],
 st:{bake:0,draw:0,fb:0,train:0},
 Vb:{x:null,w:0,h:0,cx:0,cy:0,Ys:0,rx:0,ry:0,ts:0,dt:0,day:1,K:10,zo:1,lit:false},
 init(){if(SBK.T.length)return true;const C=SD()&&SD().SBAKE;if(!C)return false;for(let i=0;i<C.MAX_T;i++){const o=mk();if(!o)return false;SBK.T.push(o)}
  SBK.tr=[mk(),mk(),mk()];if(!SBK.tr[2])return false;SBK.up=C.UP_M;SBK.dn=C.DN_M;return true},
 // a sütés kulcsa (egész): napszak-lépcső, nyelv, labor-, torony-, trafószint, világítás
 key(){let lab=0,rig=0,tr=1,lg=0;try{lab=W.SRF?SRF.lv('lab')|0:0;rig=W.RIG?RIG.lvl():0;tr=W.SRF?SRF.lv('tr')|0:1;lg=W.I18N&&I18N.lang!=='hu'?1:0}catch(e){}
  const S=G0(),G=W.GFX;return(((((lg*8+cl(lab,0,7))*8+cl(rig,0,7))*4+cl(tr,0,3))*2+(W.SFL&&SFL.cur?1:0))*64+((S.ver|0)&63))*16+(((G&&G.gen)|0)&15)},
 // a zóna sík-e (domb nélkül): a csempék a vízszintes talajvonalra sülnek
 isFlat(){const H=W.HILL,Z=SD().SBAKE.ZONE;if(!H||!H.E)return true;const e0=H.e0||0;if(SBK.fl0===e0&&SBK.flat>=0)return SBK.flat===1;let ok=1;
  for(let m=Z[0];m<=Z[1];m+=1)if(Math.abs(H.E(m)-e0)>1e-3){ok=0;break}SBK.flat=ok;SBK.fl0=e0;return ok===1},
 // a Pixi-képből (G.view) egy téglalap a vászonra, függőleges szeletekben, ha magasabb a nézetnél
 grab(root,o,wD,hD,ox){const G=W.GFX,S=G0();if(wD<1||hD<1||wD>S.Wd)return false;if(o.c.width!==wD||o.c.height!==hD){o.c.width=wD;o.c.height=hD}else o.g.clearRect(0,0,wD,hD);
  for(let y0=0;y0<hD;y0+=S.Hd){const ch=Math.min(S.Hd,hD-y0);root.position.set(-ox,-y0);G.app.renderer.render(root);G.frames++;o.g.drawImage(G.view,0,0,wD,ch,0,y0,wD,ch)}return true},
 /* v8.63: a csempe előtt az épületek képe: képkockánként legfeljebb egy (eddig mind a tíz az első csempével együtt, egyetlen képkockában készült).
    Igaz, ha mind megvan; az elrendezés (lay) próbaköre legfeljebb néhány tized ezredmásodperc */
 wm:false,warm(){const B=GB(),n=B.nb;B.lim=1;B.mis=0;try{B.lay(SBK.Vb,false)}finally{B.lim=-1}return B.mis===0&&B.nb===n},
 // fölfelé úton, a felszín alatt: az épületek képe előre (SYARD.pre hívja), hogy érkezéskor már meglegyenek
 pre(V){const S=G0(),B=GB();if(!SBK.on||!B||!B.r||!S||!S.want()||!SBK.init()||!(S.k>0))return;const q=SBK.Vb;q.K=SD().SBAKE.K_REF;q.w=100;q.h=100;q.cx=0;q.rx=0;q.Ys=50;q.day=Number.isFinite(V.day)?V.day:1;q.lit=false;SBK.warm()},
 // egy csempe sütése: a bázis elrendezése a csempe nézetére, vonat, készlet és fenyők nélkül
 bakeT(o,i,key,dq){const B=GB(),S=G0(),C=SD().SBAKE,K=C.K_REF,V=SBK.Vb,k=S.k,m0=C.ZONE[0]+i*SBK.twm;
  V.K=K;V.w=SBK.twm*K;V.h=(SBK.up+SBK.dn)*K;V.cx=0;V.rx=m0;V.Ys=SBK.up*K;V.day=dq/(DQ-1);V.zo=1;V.lit=false;if(!SBK.warm()){SBK.wm=true;return false}
  const top=B.lay(V,false);const need=(V.Ys-top)/K+C.UP_PAD,needD=(B.yb-V.Ys)/K+C.UP_PAD;
  if(need>SBK.up||needD>SBK.dn){SBK.up=Math.max(SBK.up,Math.ceil(need));SBK.dn=Math.max(SBK.dn,Math.ceil(needD));SBK.drop();return false}
  B.stock.visible=false;for(let j=0;j<B.car.length;j++)B.car[j].visible=false;B.loco.visible=false;for(let j=0;j<B.pine.length;j++)B.pine[j].visible=false;
  const r=B.r;r.scale.set(k,k);const ok=SBK.grab(r,o,Math.ceil(V.w*k),Math.ceil(V.h*k),0);r.scale.set(1,1);r.position.set(0,0);
  if(!ok){o.i=-1;o.hk=-1;return false}o.i=i;o.hk=key;o.dq=dq;o.k=k;SBK.st.bake++;return true},
 // a vonat képei (üres kocsi, rakott kocsi, mozdony) a napszak színével
 bakeTr(key,dq){const B=GB(),S=G0(),D=SD(),T=D.TRAIN,k=S.k,K=SD().SBAKE.K_REF,hp=D.PARTS.hopper,lp=D.PARTS.loco,dn=S.grey(1-D.NIGHT_K*(1-dq/(DQ-1))),r=B.r;
  const c=B.car[0],q=B.load[0],l=B.loco,src=[c,c,l],len=[T.WL,T.WL,T.LOCO_K*T.WL],hk=[hp[5]/hp[4],hp[5]/hp[4],lp[5]/lp[4]];
  for(let j=0;j<B.car.length;j++)B.car[j].visible=false;l.visible=false;B.stock.visible=false;for(let j=0;j<B.pine.length;j++)B.pine[j].visible=false;
  const vis=SBK.vis;vis.length=0;for(let j=0;j<r.children.length;j++){const ch=r.children[j];if(ch.visible){vis.push(ch);ch.visible=false}}
  let ok=true;for(let j=0;j<3&&ok;j++){const s=src[j],o=SBK.tr[j],wc=len[j]*K,hc=len[j]*hk[j]*K,m=SD().SBAKE.TR_TOP*hc;
   s.visible=true;s.rotation=0;s.width=wc;s.height=hc;s.x=wc/2;s.y=hc+m;s.tint=dn;if(j<2)q.visible=j===1;
   r.scale.set(k,k);ok=SBK.grab(r,o,Math.ceil(wc*k),Math.ceil((hc+m)*k),0);r.scale.set(1,1);r.position.set(0,0);s.visible=false;o.hk=ok?key:-1;o.dq=dq;o.k=k}
  q.visible=false;for(let j=0;j<vis.length;j++)vis[j].visible=true;vis.length=0;SBK.st.train++;return ok},
 drop(){for(let i=0;i<SBK.T.length;i++){SBK.T[i].i=-1;SBK.T[i].hk=-1}if(SBK.tr)for(let j=0;j<3;j++)if(SBK.tr[j])SBK.tr[j].hk=-1},
 // elavult-e (rajzolható, de újrasütendő): más napszak-lépcső vagy a nagyítás TOL-nál többel tér el
 old(o,dq){return o.dq!==dq||Math.abs(o.k/SBK.k-1)>SD().SBAKE.TOL},
 slot(i){let lo=null;for(let j=0;j<SBK.T.length;j++){const o=SBK.T[j];if(o.i===i)return o;if(!lo||o.use<lo.use)lo=o}return lo},
 // a depókészlet színe napszak-lépcsőnként (egyszer készül)
 stkC(dq){let s=SBK.sc[dq];if(s)return s;const S=G0(),c=SD().SHED.STOCK_C,h=S.hx(c),v=S.mix((h>>1)&0x7f7f7f,h,dq/(DQ-1));s='#'+(0x1000000+v).toString(16).slice(1);SBK.sc[dq]=s;return s},
 // egy kocsi képe; a lejtőn a tengelyvonalával együtt dől
 put(x,c,s,mh){if(!s.rotation){x.drawImage(c,s.x-s.width/2,s.y-s.height-mh,s.width,s.height+mh);return}
  x.save();x.translate(s.x,s.y);x.rotate(s.rotation);x.drawImage(c,-s.width/2,-s.height-mh,s.width,s.height+mh);x.restore()},
 // a talaj- és bázis-menet helyett (GBASE.ground hívja): true = rajzolt
 ground(x,V,hill){SBK.act=false;if(!SBK.on||!x||!V||!GB()||!GB().r||!SD()||!SD().SBAKE||!SBK.init())return false;const S=G0(),C=SD().SBAKE,Z=C.ZONE,K=V.K;
  if(K!==C.K_REF)return false;const mL=V.rx-(V.cx+C.MARGIN_PX)/K,mR=V.rx+(V.w-V.cx+C.MARGIN_PX)/K;/* v8.63: a homokos udvarral a zónán kívül csak a vonat látszik (a régi fű, út, sín, fenyő átlátszó): ott is ez az út megy, a hiányzó csempék helyén nincs mit rajzolni */
  if(!(W.SYARD&&SYARD.A>=1)&&(mL<Z[0]+C.EDGE_M[0]||mR>Z[1]-C.EDGE_M[1]))return false;
  if(hill&&mR>Z[0]&&mL<Z[1]&&!SBK.isFlat())return false;/* a bázis a képen kívül: csempe nem kell, a vonat a terepet követi */if(!S.prep(x,V.zo))return false;const k=S.k;
  // a csempe szélessége méterben fix (a nagyítás nem tolja el a csempehatárokat); nagyításváltáskor a régi csempe rajzol, amíg az új el nem készül
  if(!SBK.twm){SBK.twm=C.TILE_M;SBK.n=Math.ceil((Z[1]-Z[0])/SBK.twm)}if(!SBK.k||Math.abs(k/SBK.k-1)>C.TOL)SBK.k=k;
  const day=cl(Number.isFinite(V.day)?V.day:1,0,1),dq=Math.round(day*(DQ-1)),hk=SBK.key();let budget=1,miss=0;SBK.use++;SBK.wm=false;
  const i0=Math.max(0,Math.floor((mL-Z[0])/SBK.twm)),i1=Math.min(SBK.n-1,Math.floor((mR-Z[0])/SBK.twm));
  // 1. a hiányzó csempék (ezek nélkül a régi út rajzol), 2. az elavultak – együtt képkockánként legfeljebb egy sütés
  for(let i=i0;i<=i1;i++){const o=SBK.slot(i);if(o.i!==i||o.hk!==hk){if(budget>0){budget--;SBK.bakeT(o,i,hk,dq)}if(o.i!==i||o.hk!==hk)miss++}if(o.i===i)o.use=SBK.use}
  const tr=SBK.tr;if(tr[0].hk!==hk){if(budget>0){budget--;SBK.bakeTr(hk,dq)}if(tr[0].hk!==hk)miss++}
  if(budget>0&&!miss){for(let i=i0;i<=i1&&budget>0;i++){const o=SBK.slot(i);if(SBK.old(o,dq)){budget--;SBK.bakeT(o,i,hk,dq);if(o.i!==i)miss++}}
   if(budget>0&&SBK.old(tr[0],dq)){budget--;SBK.bakeTr(hk,dq);if(tr[0].hk!==hk)miss++}}
  if(miss&&!SBK.wm){SBK.st.fb++;return false}/* amíg az épületek képe készül, a meglévő csempék látszanak */
  // csempék
  const Ys=V.Ys,y0=Ys-SBK.up*K,hh=(SBK.up+SBK.dn)*K,ww=SBK.twm*K;
  for(let i=i0;i<=i1;i++){const o=SBK.slot(i);if(o.i!==i)continue;x.drawImage(o.c,V.cx+(Z[0]+i*SBK.twm-V.rx)*K,y0,ww,hh);SBK.st.draw++}
  // depókészlet (a csarnok előtt)
  const B=GB(),H=SD().SHED,q=H.STOCK;let f=0;try{f=Math.min(1,W.DEP?DEP.stock()/DEP.val('s'):0)}catch(e){}if(!(f>=0))f=0;
  {const sx=V.cx+(H.X0+q[0]-V.rx)*K,hz=q[3]+q[4]*f;if(sx+q[1]*K>-20&&sx<V.w+20){x.fillStyle=SBK.stkC(dq);x.fillRect(sx,Ys-(q[2]+hz)*K,q[1]*K,hz*K)}}
  // vonat: a GBASE számolja a helyet (kép nélkül), kocsinként egy drawImage
  B.train(V,!!hill,0xffffff);const m=C.TR_TOP;
  for(let i=0;i<B.car.length;i++){const s=B.car[i];if(!s.visible)continue;const o=tr[B.load[i].visible?1:0],mh=m*s.height;SBK.put(x,o.c,s,mh)}
  const l=B.loco;if(l.visible)SBK.put(x,tr[2].c,l,m*l.height);
  // a C2D szerkezet-rajz kihagyása (ezek a csempéken vannak)
  if(W.GSITE){const g=GSITE.on;let rig=0;try{rig=W.RIG?RIG.lvl():0}catch(e){}g.lab=true;g.rig=rig>=1;g.pad=true}
  SBK.act=true;return true}
};
W.SBK=SBK;
})(typeof window!=='undefined'?window:globalThis);
