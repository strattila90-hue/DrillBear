// A webes próbacsomag összevonása: az itch.io böngészős játékai legfeljebb 1000 fájlból állhatnak. Csak az index.html-ben közvetlenül egymás után
// betöltött, önmagába zárt (függvénybe csomagolt) data/, core/ és (v8.41) render/ fájlokat fűzi egybe, a sorrend megtartásával; a játék forrása nem változik.
'use strict';
const fs=require('fs'),path=require('path');
const TAG=/<script src="((?:data|core|render)\/[^"]+\.js)"><\/script>/g;
// önmagába zárt-e: megjegyzések nélkül egyetlen (function(…){…})(…) kifejezés, tehát összefűzve sem hat a szomszédjára (a fájl elején álló 'use strict' az egész összevont fájlra hatna, ezért az ilyen marad külön)
const closed=s=>{s=s.replace(/^\uFEFF/,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'').trim();return/^\((?:function\s*\(|\(\w*\)=>)/.test(s)&&/\}\)?\s*\([^()]*(?:\([^()]*\))?[^()]*\)\)?;?$/.test(s)};
// a célmappa index.html-jét és fájljait írja át; visszaadja, hány fájllal lett kevesebb
const bundle=OUT=>{const ix=path.join(OUT,'index.html'),h=fs.readFileSync(ix,'utf8'),R=[];let r=null,end=-1,m;TAG.lastIndex=0;
 while((m=TAG.exec(h))){const f=m[1],s=fs.readFileSync(path.join(OUT,f),'utf8');if(!closed(s)){r=null;continue}
  if(!(r&&/^\s*$/.test(h.slice(end,m.index)))){r={a:m.index,b:0,f:[],s:[]};R.push(r)}r.f.push(f);r.s.push(s);end=r.b=m.index+m[0].length}
 let o='',p=0,n=0;for(const q of R){if(q.f.length<2)continue;const d=path.posix.dirname(q.f[0]).split('/')[0]+'/p'+(++n)+'.js';fs.writeFileSync(path.join(OUT,d),q.f.map((f,i)=>'/* '+f+' */\n'+q.s[i].replace(/\s*$/,'\n;\n')).join(''));for(const f of q.f)fs.unlinkSync(path.join(OUT,f));o+=h.slice(p,q.a)+'<script src="'+d+'"></script>';p=q.b}
 fs.writeFileSync(ix,o+h.slice(p));return R.reduce((a,q)=>a+q.f.length-1,0)};
const count=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((a,e)=>a+(e.isDirectory()?count(path.join(d,e.name)):1),0);
module.exports={bundle,closed,count};
