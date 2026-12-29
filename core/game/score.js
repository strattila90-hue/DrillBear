/* DrillBear™ – v8.24: melyik zene szól, és egy ütem hangjai (tiszta számítás, hang és felület nélkül).
   Hang: [lépés (tizenhatod), hangszer, MIDI vagy paraméter, hossz (lépés), erő 0–1]. */
(function(W){
'use strict';
const D=()=>W.SCOREDATA;
const SCOREC={
 // melyik darab: a fúrás az első; napkelte csak a felszínen, a napszaknak megfelelően, naponta egyszer; egyébként a szelíd háttérzene
 mode(act,depth,hour,seen){if(act&&depth>0)return'dock';const d=D().dawn;return depth<=0&&!act&&!seen&&hour>=d.FROM_H&&hour<d.TO_H?'dawn':'amb'},
 sec(bar){const c=D().dock,b=((bar%c.BARS)+c.BARS)%c.BARS;let s=0;while(s+1<c.SEC.length&&b>=c.SEC[s+1])s++;return s},
 stepS(k){return 60/D()[k].BPM/4},
 dock(bar,deep){const c=D().dock,o=[];if(!Number.isFinite(bar)||bar<0)return o;
  const cyc=Math.floor(bar/c.BARS),b=bar%c.BARS,s=SCOREC.sec(b),ph=Math.floor(b/4)+cyc,v=ph%2,i=b%4,tr=c.KEY[cyc%c.KEY.length]+(deep?c.DEEP_ST:0),ch=c.PROG[v][i],A=c.ARP[(cyc+(s===3?1:0))%c.ARP.length],n=x=>x+tr;
  const top=q=>q<3?ch[1+q]:ch[1]+12,first=b===c.SEC[s];
  // az óra: minden negyeden, a feszült szakaszokban nyolcadonként
  for(let q=0;q<16;q+=s===2||s===3?2:4)o.push([q,'tck',q%8?1:0,1,q%4?.35:.8]);
  // mély orgonasíp végig
  o.push([0,'org',n(ch[0]),16,s===4?.4:.55]);if(s>0&&s<4)o.push([0,'org',n(ch[0]+12),16,.35]);
  // ostinato: nyolcadok - tizenhatodok, a csúcson egy oktávval följebb is
  if(s<4)for(let q=0;q<16;q+=s===0?2:1)o.push([q,'org',n(top(A[q])+(s===3&&q%2?12:0)),s===0?2:1.4,(s===0?.3+.03*b:.4)+(q%4?0:.12)]);
  else{o.push([0,'org',n(ch[1]+12),16,.3]);o.push([0,'org',n(ch[3]),16,.26])}
  if(s===1||s===2)for(let k=1;k<4;k++)o.push([0,'str',n(ch[k]),16,s===1?.3+.04*(b-c.SEC[1]):.55]);
  if(s>=1&&s<=3)for(const q of s===1?[0,8]:[0,3,6,8,11,14])o.push([q,'stc',n(ch[0]+12),2,q%8?.45:.75]);
  if(s===2||s===3){for(const t of c.TUNE[v])if(t[0]===i)o.push([t[1],s===2?'brs':'chr',n(t[3]-(s===2?12:0)),t[2],s===2?.6+.02*(b-c.SEC[2]):.5]);
   for(const q of s===2?[0,10]:[0,6,8,14])o.push([q,'tmp',n(ch[0]),2,q?.5:.8])}
  if(s===3){for(const t of c.TOP[v])if(t[0]===i)o.push([t[1],'org',n(t[3]),t[2],.75],[t[1],'brs',n(t[3]-12),t[2],.72]);
   for(let k=1;k<4;k++)o.push([0,'org',n(ch[k]),16,.42]);if(i===0)o.push([0,'cym',1,2,.8]);o.push([0,'tko',70,2,.8])}
  if(b===c.SEC[3]-1)o.push([0,'ris',38,16,.6]);
  if(first&&(s===3||s===4))o.push([0,'brm',n(24),12,s===3?.4:.3]);
  return o},
 dawn(bar){const c=D().dawn,o=[];if(!Number.isFinite(bar)||bar<0||bar>=c.BARS)return o;
  const ch=c.PROG[bar%c.PROG.length],up=Math.min(1,bar/c.SUN),pk=bar>=c.SUN&&bar<c.BARS-4,end=bar>=c.BARS-4,v=end?.45*(1-(bar-c.BARS+4)/5):.18+.5*up;
  o.push([0,'org',ch[0]-(pk?12:0),16,.25+.35*up*(end?.5:1)]);
  for(let k=1;k<4;k++)o.push([0,'str',ch[k],16,v]);if(pk)for(let k=1;k<4;k++)o.push([0,'str',ch[k]+12,16,.42]);
  if(bar>=2)for(let q=0;q<16;q+=bar<8||end?4:2){const k=(q/(bar<8||end?4:2))%6,t=k<3?k:k-3;o.push([q,'hrp',ch[1+t]+(k<3?0:12),2,.35+.3*up])}
  if(bar<8&&bar%2===0)o.push([5,'brd',2900+bar*60,1,.8],[11,'brd',3400-bar*40,1,.5]);
  for(const t of c.CALL)if(t[0]===bar)o.push([t[1],'flt',t[3]+12,t[2],.7]);
  for(const t of c.SONG)if(t[0]===bar)o.push([t[1],'brs',t[3]-12,t[2],.42],[t[1],'str',t[3],t[2],.5]);
  for(const t of c.PEAK)if(t[0]===bar)o.push([t[1],'brs',t[3]-12,t[2],.75],[t[1],'org',t[3],t[2],.6],[t[1],'chr',t[3]-12,t[2],.5]);
  if(bar===c.SUN-1)for(let q=0;q<16;q+=2)o.push([q,'tmp',45,2,.15+.04*q]);
  if(bar===c.SUN)o.push([0,'cym',1.1,2,1],[0,'tko',64,2,.8]);
  if(pk)o.push([0,'tmp',ch[0],2,.7],[8,'tmp',ch[0],2,.45]);
  if(bar===c.BARS-1)o.push([8,'bel',587,4,.35]);
  return o}
};
W.SCOREC=SCOREC;if(typeof module!=='undefined')module.exports=SCOREC;
})(typeof window!=='undefined'?window:globalThis);
