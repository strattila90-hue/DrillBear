/* DrillUp – mentéshelyek: három rendes játék és egy Sandbox, egymástól elválasztva (adatok: data/slots.js, terv: docs/TERV_mentesek.md).
   A futó játék a megszokott kulcsban marad, így a mentés formátuma nem változik. Váltáskor a futó játék bájtra pontos másolata kerül félre,
   visszaolvasva és összevetve; csak ezután jön a másik játék. Hiba esetén minden a régi marad. Félretett játékot a program magától nem töröl.
   Melyik hely fut: a mentésben lévő sbx / sl jelző dönti el, a jegyzék csak tartalék (így megszakadt váltás sem cserél össze két játékot). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('slots');
const D=W.SLOTDATA,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;
const ls={get(k){try{return W.localStorage.getItem(k)}catch(e){return null}},set(k,v){try{W.localStorage.setItem(k,v);return W.localStorage.getItem(k)===v}catch(e){return false}},del(k){try{W.localStorage.removeItem(k)}catch(e){}}};
const obj=s=>{try{const o=JSON.parse(s);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}},copy=o=>JSON.parse(JSON.stringify(o));
const fin=v=>Number.isFinite(+v)?+v:0,num=k=>Number.isInteger(k)&&k>=1&&k<=D.N,key=k=>k==='x'?D.SBX:D.PARK+k;
const say=t=>{try{if(W.FEEL&&FEEL.sys)FEEL.sys(t);else toast(t)}catch(e){}return false};
// írás; ha betelt a tárhely, a tartalék mentések helyén próbálja újra
const put=(k,v)=>ls.set(k,v)||(D.BAK.forEach(ls.del),ls.set(k,v));
let cur=null,ix=null;
const SLOTS={
 key,
 // a kártyán látható adatok egy játékállapotból
 sum(o){const u=o&&o.u||{},p=['d','h','f','t','c','g'].map(k=>fin(u[k]));return{mx:Math.max(fin(o&&o.max),fin(o&&o.depth)),cash:fin(o&&o.cash),lv:Math.round(p.reduce((a,b)=>a+b,0)/p.length)+1}},
 index(){if(ix)return ix;const o=obj(ls.get(D.IDX))||{};ix={act:num(o.act)||o.act==='x'?o.act:1,last:num(o.last)?o.last:1,s:o.s&&typeof o.s==='object'&&!Array.isArray(o.s)?o.s:{}};return ix},
 write(){ls.set(D.IDX,JSON.stringify(ix))},
 // a futó hely; első hívásra a régi (egy játék + Sandbox) mentéseket is átveszi
 act(){if(cur==='x'||cur!==null&&S.sbx!==1)return cur;const i=SLOTS.index();
  if(S.sbx===1){cur='x';const m=ls.get(D.MAIN);if(m!==null){let k=1;while(k<=D.N&&ls.get(key(k))!==null)k++;if(k<=D.N&&put(key(k),m)){ls.del(D.MAIN);i.last=k}}}
  else{cur=num(S.sl)?S.sl:num(i.act)?i.act:i.last;i.last=cur}
  if(i.act!==cur||ls.get(D.IDX)===null){i.act=cur;SLOTS.write()}return cur},
 last(){SLOTS.act();return SLOTS.index().last},
 // egy hely állapota a kártyához: null = üres
 info(k){const i=SLOTS.index(),s=i.s[k]&&typeof i.s[k]==='object'?i.s[k]:null;if(k===SLOTS.act())return Object.assign({on:true},s,SLOTS.sum(S));
  const raw=ls.get(key(k));if(raw===null)return null;if(s&&s.lv)return Object.assign({},s);
  const o=obj(raw);if(!o)return{bad:true,n:s&&s.n};i.s[k]=Object.assign({},s,SLOTS.sum(o));SLOTS.write();return Object.assign({},i.s[k])},
 free(){for(let k=1;k<=D.N;k++)if(k!==SLOTS.act()&&ls.get(key(k))===null)return k;return 0},
 name(k){const s=SLOTS.index().s[k];return s&&typeof s.n==='string'&&s.n?s.n:k==='x'?'Sandbox':L(k+'. játék','Game '+k)},
 rename(k,n){if(!num(k))return;const i=SLOTS.index();i.s[k]=i.s[k]||{};i.s[k].n=String(n||'').replace(/\s+/g,' ').trim().slice(0,D.NAME_MAX);SLOTS.write()},
 // váltás a k. helyre; üres helyen új játék (illetve új Sandbox-világ) indul
 go(k){if(k==='x'&&W.DEMO&&DEMO.on)return DEMO.locked();const a=SLOTS.act();if(k===a||!(num(k)||k==='x'))return false;
  const no=L('{i:warn} Nem sikerült félretenni a mostani játékot (tárhely) – minden a régiben maradt.','{i:warn} The current game could not be put aside (storage) – nothing has changed.');
  // Tesztüzemben a mentés tiltva van: ilyenkor a Tesztüzem előtti állapot kerül félre
  if(!W.SAVE_LOCK){try{save()}catch(e){return say(no)}if(W.Save&&Save.err)return say(no)}
  const old=ls.get(D.KEY);if(!obj(old))return say(no);
  const raw=ls.get(key(k));let o=raw===null?(k==='x'?SBX.fresh():init()):obj(raw);if(!o)return say(L('{i:warn} Ez a mentés sérült, nem tölthető be.','{i:warn} This save is damaged and cannot be opened.'));
  if(raw===null&&W.Save)o.v=Save.VER;if(k==='x'){o.sbx=1;delete o.sl}else{delete o.sbx;o.sl=k}
  try{o.set=copy(S.set)}catch(e){}/* a beállítások (nyelv, hang, grafika) közösek */
  const inc=JSON.stringify(o);
  if(!put(key(a),old)){ls.del(key(a));return say(no)}
  if(!put(D.KEY,inc)){ls.set(D.KEY,old);if(ls.get(D.KEY)===old)ls.del(key(a));return say(no)}
  W.SAVE_LOCK=1;
  // a tartalék mentés mindig a futó játéké legyen
  D.BAK.forEach(ls.del);if(k!=='x')ls.set(D.BAK[0],inc);
  const i=SLOTS.index();i.s[a]=Object.assign({},i.s[a],SLOTS.sum(obj(old)),{at:Date.now()});i.act=k;if(num(k))i.last=k;else if(num(a))i.last=a;SLOTS.write();ls.del(key(k));
  try{location.reload()}catch(e){}return true},
 // félretett játék törlése (a futó nem törölhető)
 del(k){if(k===SLOTS.act()||!(num(k)||k==='x'))return false;ls.del(key(k));delete SLOTS.index().s[k];SLOTS.write();return true}};
W.SLOTS=SLOTS;
// a futó játék mentése mindig a saját helyének jelzőjével íródik (új kezdés és importálás után is)
if(W.on)on('save',o=>{if(!o)return;const a=SLOTS.act();if(a==='x')o.sbx=1;else o.sl=a});
})(typeof window!=='undefined'?window:globalThis);
