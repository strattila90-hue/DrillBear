/* core/game/depotcrew.js – Depó, a karbantartók munkája a gépen (DCRW), v8.14. Tiszta, determinisztikus, futás közben nem foglal. SI.
   A és B az állványon: körbevágják a kopott lemezt, leengedik, az újat felteszik, körbehegesztik, lecsiszolják. A segédmunkás az ócskavas-kocsival a kohó torkához jár,
   a lemezhordó az emelő rakatáról hozza az újat. A lemezek útja a DLIN sorához kapcsolódik (stack, charge). Számok: data/depotyard.js CREW. */
(function(W){
'use strict';
const D=W.DYDATA.CREW,S=D.SLOT,NS=S.length,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const PH={REST:0,GO:1,MOVE:2,CUT:3,LOWER:4,FIT:5,WELD:6,GRIND:7,OIL:8,BACK:9};
const EV={OFF:1,TIP:2,FITTED:4,LOAD:8,DONE:16,GIVE:32};
const CX=c=>Math.min(c.sx+D.CART,D.CART_X),mid=i=>S[i][0]+S[i][2]/2,lev=i=>S[i][1]+S[i][3]/2+D.REACH;
// egyenletes mozgás v sebességgel; igaz, ha odaért
const to=(o,k,x,v,d)=>{const q=x-o[k],s=v*d;if(Math.abs(q)<=s){o[k]=x;return true}o[k]+=q>0?s:-s;return false};
const DCRW={PH,EV,NS,mid,lev,cartX:CX,
 make(){return{on:false,pause:false,ph:0,t:0,w:0/* hátralévő lemez */,k:0/* ezen dolgoznak */,ord:0,oil:0,sx:D.PARK,lv:lev(1),up:0/* 0 a rakodón, 1 az állványon */,ax:D.SEAT[0],bx:D.SEAT[1],hand:0/* új lemez kézben */,
  st:new Uint8Array(NS)/* 0 ép, 1 kopott, 2 levágva, 3 új, hegesztés alatt */,age:new Float32Array(NS).fill(1e6)/* a csere óta eltelt idő */,
  cx:Math.min(D.PARK+D.CART,D.CART_X),cs:0,ct:0,scrap:0/* ócskavas a kocsiban */,cd:-1,hx:D.SACK_X,hs:0,ht:0,hl:0/* lemez a kézikocsin */,hd:1,owe:0/* a rakatból hiányzó lemez (ha a gép nyitott hellyel ment el) */,mv:0/* melyikük mozog (bitek: A, B, kocsi, hordó, állvány) */,ev:0}},
 // a kör minden lemeze: a sorban és a karbantartóknál; a nyitott hely egyet „előlegez”
 total(c,o){let h=0;for(let i=0;i<NS;i++)if(c.st[i]===2)h++;return W.DLIN.total(o)+c.scrap+c.hand+c.hl-c.owe-h},
 // hány lemezt cserélnek: ép gépen MIN, roncson mind
 count(hp){hp=fin(hp)?cl(hp,0,100):100;return Math.round(D.MIN+(NS-D.MIN)*(1-hp/100))},
 // a gép megérkezett: új munka
 job(c,hp){c.on=true;c.w=DCRW.count(hp);c.ord=0;c.k=0;c.st.fill(0);c.age.fill(1e6);for(let i=0;i<c.w;i++)c.st[i]=1;c.ph=PH.GO;c.t=0;c.oil=0},
 // folyamatban lévő munka képe (a fül megnyitásakor): az első lemez már új, a másodikat vágják
 seed(c,o){if(!c.on||c.w<3)return;c.st[0]=0;c.age[0]=6;c.w--;c.k=1;c.sx=mid(1);c.lv=lev(1);c.up=1;c.ax=c.sx-.75;c.bx=c.sx+.75;c.ph=PH.CUT;c.t=.6;c.cx=CX(c);c.cs=0;c.hx=D.SACK_X;c.hs=0;const s=Math.min(2,Math.max(0,o.stack-2));o.stack-=s;c.scrap+=s},
 // a gép elment: a kézben lévő lemez visszakerül a rakatra, a csapat pihenni megy
 leave(c,o){if(!c.on)return;c.on=false;let q=c.hand+c.hl;for(let i=0;i<NS;i++)if(c.st[i]===2)q--;/* a nyitott helyre lemez került */if(q<0){c.owe-=q;q=0}
  o.stack+=q;c.hand=c.hl=0;c.st.fill(0);c.w=0;c.ph=PH.BACK;c.t=0;c.hs=c.hs?4:0;c.pause=false},
 step(c,o,dt){c.ev=0;c.mv=0;if(!(dt>0)||!fin(dt))return c;let n=Math.min(200,Math.ceil(dt/.05));const d=Math.min(.05,dt/n);for(;n>0;n--)DCRW.sub(c,o,d);return c},
 sub(c,o,d){if(c.owe>0&&o.stack>0){c.owe--;o.stack--}for(let i=0;i<NS;i++)if(c.age[i]<1e6)c.age[i]+=d;
  if(!c.pause)DCRW.men(c,o,d);DCRW.cart(c,o,d);DCRW.sack(c,o,d)},
 // a két karbantartó
 men(c,o,d){const p=c.ph,k=c.k;c.t+=d;
  if(p===PH.GO){if(c.up<=0){const a=to(c,'ax',c.sx-.75,D.V_WALK,d),b=to(c,'bx',c.sx+.75,D.V_WALK,d);if(!a)c.mv|=1;if(!b)c.mv|=2;if(a&&b)c.up=1e-6}else{c.up=Math.min(1,c.up+d/D.T_CLIMB);if(c.up>=1){c.ph=PH.MOVE;c.t=0}}}
  else if(p===PH.MOVE){const a=to(c,'sx',mid(k),D.V_STAGE,d),b=to(c,'lv',lev(k),D.V_PLAT,d);if(!a)c.mv|=16;c.ax=c.sx-.75;c.bx=c.sx+.75;if(a&&b){c.ph=PH.CUT;c.t=0}}
  else if(p===PH.CUT){if(c.t>=D.T_CUT&&c.cs===0&&Math.abs(c.cx-CX(c))<.03){c.ph=PH.LOWER;c.t=0;c.st[k]=2;c.hand++/* a levágott lemez kézben */}}
  else if(p===PH.LOWER){if(c.t>=D.T_LOWER){c.hand--;c.scrap++;c.ev|=EV.OFF;c.ph=PH.FIT;c.t=0}}
  else if(p===PH.FIT){if(c.hand<1){c.t=0;if(c.hs===3&&c.hl>0){c.hl=0;c.hand=1;c.hs=4;c.ev|=EV.GIVE}}else if(c.t>=D.T_FIT){c.hand=0;c.st[k]=3;c.ev|=EV.FITTED;c.ph=PH.WELD;c.t=0}}
  else if(p===PH.WELD){if(c.t>=D.T_WELD){c.ph=PH.GRIND;c.t=0}}
  else if(p===PH.GRIND){if(c.t>=D.T_GRIND){c.st[k]=0;c.age[k]=0;c.w--;c.t=0;if(c.w>0){c.k=(k+1)%NS;c.ph=PH.MOVE}else{c.ph=PH.OIL;c.oil=0;c.ev|=EV.DONE}}}
  else if(p===PH.OIL){if(c.up>0){c.up=Math.max(0,c.up-d/D.T_CLIMB);c.t=0;return}if(!to(c,'bx',D.SEAT[1],D.V_WALK,d))c.mv|=2;if(c.oil>=D.OIL.length){c.ph=PH.BACK;c.t=0;return}
   if(!to(c,'ax',D.OIL[c.oil]-.55,D.V_WALK,d)){c.mv|=1;c.t=0}else if(c.t>=D.T_OIL){c.oil++;c.t=0}}
  else if(p===PH.REST){if(c.on&&c.t>=D.T_REST){c.ph=PH.OIL;c.oil=0;c.t=0}}
  else if(p===PH.BACK){if(c.up>0){c.up=Math.max(0,c.up-d/D.T_CLIMB);return}const a=to(c,'ax',D.SEAT[0],D.V_WALK,d),b=to(c,'bx',D.SEAT[1],D.V_WALK,d);if(!a)c.mv|=1;if(!b)c.mv|=2;if(a&&b){c.ph=PH.REST;c.t=0}}},
 // a segédmunkás és az ócskavas-kocsi: 0 az állvány mellett, 1 a torokhoz tolja, 2 beönti, 3 vissza
 cart(c,o,d){const px=c.cx;if(c.cs===0){if(!to(c,'cx',CX(c),D.V_CART,d))c.mv|=4;if(c.scrap>=4&&o.charge<=0&&c.ph!==PH.LOWER){c.cs=1}}
  else if(c.cs===1){if(to(c,'cx',D.TIP_X,D.V_CART,d)){c.cs=2;c.ct=0}else c.mv|=4}
  else if(c.cs===2){const a=c.ct;c.ct+=d;if(a<D.T_TIP*.5&&c.ct>=D.T_TIP*.5){o.charge+=4;c.scrap-=4;c.ev|=EV.TIP}if(c.ct>=D.T_TIP)c.cs=3}
  else if(to(c,'cx',CX(c),D.V_CART,d))c.cs=0;else c.mv|=4;
  if(c.cx!==px)c.cd=c.cx>px?1:-1},
 // a lemezhordó: 0 a rakatnál vár, 1 rakodik, 2 viszi, 3 az állványnál vár, 4 vissza
 sack(c,o,d){const px=c.hx,x=Math.max(D.SACK_X+.3,c.sx+D.SACK),need=c.on&&c.w>0&&(c.ph===PH.MOVE||c.ph===PH.CUT||c.ph===PH.LOWER||c.ph===PH.FIT&&c.hand<1||c.ph===PH.GO||c.w>1);
  if(c.hs===0){if(need&&o.stack>0){c.hs=1;c.ht=0;o.stack--;c.hl=1;c.ev|=EV.LOAD}}
  else if(c.hs===1){c.ht+=d;if(c.ht>=D.T_LOAD)c.hs=2}
  else if(c.hs===2||c.hs===3){if(to(c,'hx',x,D.V_WALK,d))c.hs=3;else{c.hs=2;c.mv|=8}}
  else if(to(c,'hx',D.SACK_X,D.V_WALK,d)){c.hs=0;if(c.hl>0){o.stack+=c.hl;c.hl=0}}else c.mv|=8;
  if(c.hx!==px)c.hd=c.hx>px?1:-1},
 // a szerszám hegye a lemez kerületén, u = 0..1: o = [x, y]
 edge(i,u,o){const s=S[i],w=s[2],h=s[3];let q=cl(fin(u)?u:0,0,1)*2*(w+h);if(q<w){o[0]=s[0]+q;o[1]=s[1]+h}else if((q-=w)<h){o[0]=s[0]+w;o[1]=s[1]+h-q}else if((q-=h)<w){o[0]=s[0]+w-q;o[1]=s[1]}else{o[0]=s[0];o[1]=s[1]+Math.min(h,q-w)}return o}
};
W.DCRW=Object.freeze(DCRW);
})(typeof window!=='undefined'?window:globalThis);
