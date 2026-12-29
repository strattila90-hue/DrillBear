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
 // napkelte: melyik rész hányadik üteme; r = [név, ütem a részben, a rész sorszáma]
 part(bar,r){let b=bar;const f=D().dawn.FORM;for(let i=0;i<f.length;i++){if(b<f[i][1]){r[0]=f[i][0];r[1]=b;r[2]=i;return r}b-=f[i][1]}r[0]='';return r},
 dawn(bar){const c=D().dawn,o=[];if(!Number.isFinite(bar)||bar<0||bar>=c.BARS)return o;
  const r=SCOREC.part(bar,['',0,0]);if(!r[0])return o;const k=r[0],i=r[1],ch=c.CH[k][i],last=bar===c.BARS-1,ref=k==='ref',full=ref||r[2]===4;
  // ringó kíséret: basszus az egyen és a hármon, pengetett akkord a kettőn és a négyen
  if(last){o.push([0,'hrp',ch[0],4,.7],[8,'bel',784,4,.2]);for(let q=1;q<4;q++)o.push([q,'hrp',ch[q]+12,4,.5])}
  else{o.push([0,'hrp',ch[0],4,.85],[8,'hrp',ch[0]+(ch[0]>47?-5:7),4,.65],[0,'org',ch[0],7,.22],[8,'org',ch[0]+(ch[0]>47?-5:7),7,.18]);
   for(const s of[4,12])for(let q=1;q<4;q++)o.push([s,'hrp',ch[q],2,.42]);
   if(r[2]>1)for(let q=1;q<4;q++)o.push([14,'hrp',ch[q]+12,1,.24])}
  if(r[2]>=1&&!last)for(const s of[4,12])o.push([s,'hat',.03,1,full?.6:.4]);
  if(full&&!last)for(const s of[2,6,10,14])o.push([s,'hat',.015,1,.25]);
  if(r[2]>=2||last)for(let q=1;q<4;q++)o.push([0,'str',ch[q],16,full?.42:.28]);
  // madarak a bevezetésben és a végén
  if(k==='in'||k==='out'&&i<3)o.push([5,'brd',2900+i*120,1,.7],[11,'brd',3500-i*90,1,.45]);
  if(k==='in')for(let q=0;q<4;q++)o.push([q*4+2,'box',ch[1+q%3]+12,2,.4]);
  for(const t of c.MEL[k])if(t[0]===i){o.push([t[1],'flt',t[3],t[2],.8]);if(r[2]>=2)o.push([t[1],'box',t[3]+(ref?0:12),t[2],.4]);if(full)o.push([t[1],'str',t[3]-12,t[2],.5]);if(ref)o.push([t[1],'brs',t[3]-12,t[2],.3])}
  if(ref&&!(i%2))o.push([0,'tmp',ch[0]-(ch[0]>45?12:0),2,.4]);if(ref&&i===0)o.push([0,'cym',.8,2,.4]);
  if(bar===c.FORM[0][1]+15)for(let q=8;q<16;q+=2)o.push([q,'snr',0,1,.12+.03*(q-8)]);
  return o}
};
W.SCOREC=SCOREC;if(typeof module!=='undefined')module.exports=SCOREC;
})(typeof window!=='undefined'?window:globalThis);
