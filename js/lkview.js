/* js/lkview.js – v7.53: a csuklós gép rajzolt helye és hajlása kanyarban (LKV). Csak a rajzot állítja, a fizikán, a pályán és a mentésen nem változtat.
   • A gép orra, csuklója és farka ugyanazon a sima pályán (core/physics/viewpath.js) fut, a fizikai lépcsők helyett.
   • A rajzolt orr simítva követi a fizikait (mint a nézet), de a pálya mentén: a szög mindig a rajzolt helyhez tartozik – gyors gépnél
     a hátulja nem csapódik ki a járatból.
   • Az előző kanyar a pálya előzményében marad: új kanyarnál, irányváltásnál a hátsó rész a már kifúrt járatot követi tovább.
   A pálya eseményenként épül (kanyar indulása, letérés); képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.LKDATA,G=W.PDLG,V=W.VPATH,A=W.ART,N=D.VIEW_PTS,DIR='LRUD',fin=Number.isFinite;
const LG=[['D',1]];
const LKV={on:false,P:new Float64Array(N*2),L:new Float64Array(N),n:0,s:0,b:new Float64Array(2),S0:null,x:0,y:0,ja:0,c:false,pz:{ang:0,fc:1,ja:0},
 B:{LF_M:0,LR_M:0,JOINT_MAX_RAD:1},O:new Float64Array(12),T:new Float64Array(4),q:new Float64Array(2),
 build(x,y,legs){const v=LKV;let n=0;v.c=v.on&&v.S0===S&&fin(v.s);/* v8.43: új pályán a rajzolt orr onnan folytatja, ahol a képen volt */if(v.on&&v.S0===S){G.locate(v.P,v.L,v.n,+S.x,+S.depth,v.T);if(v.T[1]<=D.OFF_M){const s=v.T[0];G.at(v.P,v.L,v.n,s,v.q);n=V.keep(v.P,v.L,v.n,s,D.VIEW_BACK_M,v.q)}}
  n=V.add(v.P,v.L,n,x,y,legs,D.VIEW_EXT_M,D.VIEW_CUT_M);if(n<3){v.on=false;return false}
  v.n=n;V.bends(v.P,v.L,n,v.b);v.on=true;v.S0=S;v.s=NaN;return true},
 stop(){LKV.on=false},
 /* képkockánként a nézet simítása után (index.html draw): a rajzolt orr (x, y) és a két rész iránya. Visszaad: él-e */
 frame(dt,rx,ry){const v=LKV;if(!v.on)return false;
  if(typeof S==='undefined'||v.S0!==S||(W.NET&&NET.falling)||(W.WIN&&WIN.on())||(W.HYD&&HYD.on())||(W.SFP&&SFP.on())||!(S.depth>D.MIN_D_M)){v.on=false;return false}
  G.locate(v.P,v.L,v.n,+S.x,+S.depth,v.T);
  if(v.T[1]>D.VIEW_DEV_M&&!(W.ARC&&ARC.pl)&&S.st.length===1&&DIR.indexOf(S.st)>=0){LG[0][0]=S.st;if(!v.build(+S.x,+S.depth,LG))return false;G.locate(v.P,v.L,v.n,+S.x,+S.depth,v.T)}/* letért a tervezett pályáról: új egyenes, az előzmény marad */
  if(!(v.T[1]<=D.OFF_M)){v.on=false;return false}
  const to=v.T[0];if(!fin(v.s)){G.locate(v.P,v.L,v.n,v.c?v.x:rx,v.c?v.y:ry,v.T);v.s=v.T[0];v.c=false}v.s+=(to-v.s)*(dt>0?1-Math.exp(-dt*D.VIEW_RATE):0);
  const J=W.JSK&&JSK.on()?W.JSKDATA:null,E=W.ARTDATA,k=J?JSK.scale():1,B=v.B;B.LF_M=J?-J.HX*k:E.LF_M;B.LR_M=J?J.LG*k:E.LR_M;B.JOINT_MAX_RAD=J?J.MAX_B:E.JOINT_MAX_RAD;
  const o=A.pose(v.P,v.L,v.n,v.s,B,v.O,v.T);/* T[2]: a farok ívhossza */
  if(v.T[2]>=v.b[1]||(!LK.gx&&v.s<=v.b[0])){v.on=false;v.ja=0;if(J)JSK.w=0;return false}
  v.x=o[0];v.y=o[1];v.ja=o[10];if(J)JSK.w=v.ja;
  const hx=o[6],hy=o[7],z=v.pz,fc=hx>D.FC_HYS?1:hx<-D.FC_HYS?-1:LK.fcL;LK.fcL=fc;z.fc=fc;z.ja=v.ja;z.ang=fc>0?Math.atan2(hy,hx):Math.atan2(-hy,-hx);return true},
 // a rajz tájolása: a sima pályáé, ha él, különben a fizikai húré
 pose(){return LKV.on&&fin(LKV.s)?LKV.pz:LK.pose()}
};
W.LKV=LKV;
})(typeof window!=='undefined'?window:globalThis);
