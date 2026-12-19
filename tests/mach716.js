'use strict';
/* v7.16: a gép rárajzolt elemei a festett testhez illeszkednek (tető, ajtók, palack, díszléc). */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z110) v7.16 gépillesztés: tetőre ülő elemek, lapos ajtók, rögzített palack, testre vágott díszléc');
t('adatok: tetővonal, emelő, ajtó; a dóm, a kémények és a cső a festett tetőn ül',()=>{
 const g=boot(),D=g.sb.GMDATA,H=g.sb.THEMEDATA.HMACH;near(D.ROOF_Y,-1.73,1e-9);ok(D.DOOR_L>0&&D.DOOR_L<1.27,'rövidebb ajtó');
 near(D.DOOR_OPEN,Math.PI,1e-9);ok(D.ENG_RISE>0&&D.ENG_BREATH>=0);near(H.DOME[1],D.ROOF_Y,1e-9);
 near(H.PIPE[1]+H.PIPE[4],D.ROOF_Y,1e-9);ok(H.PIPE[3]-H.PIPE[4]<=D.ROOF_Y&&H.PIPE[3]+H.PIPE[4]>=D.ROOF_Y,'a cső vége a tetővonalba fut');
 for(const s of H.STACKS)ok(s[1]<D.ROOF_Y&&s[2]<s[1],'kémény a tető fölött')});
t('palack: a festett testen belül, az ablaksor alatt, körvonallal, hátlappal és árnyékkal',()=>{
 const O=boot().sb.O2;ok(O.A0>-13.57&&O.A1<-5.22&&O.A0<O.A1,'a test hossza mentén');ok(Math.abs(O.B)+O.R*1.22<1.45,'a derékon belül');
 ok(O.OL&&O.OLK>0&&O.OL0>0&&O.OL1>=O.OL0,'körvonal');ok(O.SHC&&O.SH_D>0,'árnyék');ok(O.PL,'hátlap')});
t('díszléc-vágás: kép nélkül nem dob és nem vág; két kész kép esetén a test alakjára vág egyszer',()=>{
 const g=boot(),GM=g.sb.GMACH;if(!GM)return;const T0=GM.T;GM.T={};eq(GM.clipTrim(),false);
 const P0=GM.P,mk0=GM.mk,W=g.sb,d0=W.document;let ops=[];const ctx={drawImage:()=>ops.push('d'),set globalCompositeOperation(v){ops.push(v)}};
 W.document={createElement:()=>({getContext:()=>ctx})};GM.P={};GM.mk=()=>'TEX';
 GM.T={body:{real:true,src:{width:8,height:4}},trim:{real:true,src:{width:8,height:4}}};const v=GM.ver;
 eq(GM.clipTrim(),true);eq(GM.T.trim.tex,'TEX');ok(GM.T.trim.clip);eq(GM.ver,v+1);ok(ops.includes('destination-in'));eq(ops[ops.length-1],'source-over');
 eq(GM.clipTrim(),false,'másodszor nem vág');GM.T=T0;GM.P=P0;GM.mk=mk0;W.document=d0});
};
