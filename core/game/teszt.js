/* core/game/teszt.js – a tesztjelentés tiszta szabályai (TESZTC). Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
const W_=n=>Math.max(0,Math.floor(num(n)));
W.TESZTC={
 // a beírt szöveg: vezérlőjelek és csonka emoji nélkül, legfeljebb max karakter
 clean(s,max){const a=Array.from(String(s==null?'':s).replace(/\r\n?/g,'\n')).filter(c=>{const k=c.codePointAt(0);return k===10||k>=32&&k!==127&&!(k>=0xD800&&k<=0xDFFF)});
  return a.slice(0,W_(max)).join('').trim()},
 // a szöveg utolsó n sora
 tail(s,n){n=W_(n);if(!n||!s)return'';return String(s).split('\n').slice(-n).join('\n')},
 // a leghosszabb kezdőszelet, amely URL-kódolva legfeljebb max hosszú; betűt nem vág ketté
 cut(s,max){s=String(s==null?'':s);let n=0,o='';max=W_(max);for(const c of s){const k=c.codePointAt(0);if(k>=0xD800&&k<=0xDFFF)continue;n+=encodeURIComponent(c).length;if(n>max)return o;o+=c}return o},
 // játékidő: másodpercből „ó:pp”
 time(s){const m=Math.floor(Math.max(0,num(s))/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')},
 /* a jelentés szövege. o: {head, msg, rows: [[címke, érték]], errH, errs: [{t,m,n}], diagH, diag: [a mért eredmények sorai], diagT: a Diagnosztika teljes szövege, logH, log}
    a sorrend fontosság szerinti: ha a levélbe nem fér be minden, a napló vége marad le */
 report(o){const r=[o.head];if(o.msg)r.push('',o.msg);r.push('');
  for(const[k,v]of o.rows||[])if(v!==''&&v!=null)r.push(k+': '+v);
  const e=o.errs||[];if(e.length){r.push('',o.errH);for(const x of e)r.push((x.t||'')+'  '+(x.m||'')+(x.n>1?'  ×'+x.n:''))}
  /* a mért sorok elöl, a teljes szövegben már nem ismétlődnek */const g=o.diag||[];if(g.length){r.push('',o.diagH,...g);const t=String(o.diagT||'').split('\n').filter(l=>!g.includes(l)).join('\n').trim();if(t)r.push('',t)}
  if(o.log)r.push('',o.logH,o.log);return r.join('\n')}
};
})(typeof window!=='undefined'?window:globalThis);
