/* DrillUp – v6.13: a föld alatti fal előre kirajzolt darabokban (Dioráma mód).
   • A rétegek statikus része (alapszín, csempézett kőzettextúra, rétegzettség STRA, kőtömbök HROCK) a világhoz rögzített,
     SZ×SZ képpontos rácsdarabokba (chunk) készül, a világpuffer teljes sűrűségén. Képkockánként csak a látható darabok másolódnak,
     egész képpontra kerekített helyre, simítás nélkül (nincs rés vagy villogás a darabok találkozásánál).
   • Egy darab csak akkor készül újra, ha a lépték (nagyítás, felbontás) vagy a rétegek változnak. A fúrás nem érinti: az alagutak,
     az akna és a gép utána rajzolódnak rá.
   • Az animált izzó repedések (HTEX.glowFill/glowFlush) továbbra is képkockánként rajzolódnak a darabok fölé.
   • Lépték-váltás közben (nagyítás-animáció) STABLE képkockáig a régi, közvetlen rajzolás fut; utána legfeljebb BUILD darab épül
     képkockánként, és amíg valamelyik látható darab hiányzik, a közvetlen rajzolás marad (nincs hiányos kép).
   • Domboknál és Turbó módban nincs gyorsítótár (a régi út fut). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dchunk');
const TCH={SZ:512,MAX:20,STABLE:8,BUILD:2,MARGIN:120,
 map:new Map(),kSc:0,kK:0,kQ:-1,kLY:null,kN:0,off:false,n:0,
 P:{w:0,h:0,cx:0,cy:0,rx:0,ry:0,K:1,Ys:0,LY:null,texP:null},/* a hívó ezt tölti ki (nincs képkockánkénti objektum) */
 /* a darabok tartalma ettől függ: lépték, K, minőség, réteglista – bármelyik változik, minden darab újra készül */
 same(sc,K,LY){const q=W.Gov?Gov.q:2;if(Math.abs(sc-TCH.kSc)<1e-9&&K===TCH.kK&&q===TCH.kQ&&LY===TCH.kLY)return true;TCH.kSc=sc;TCH.kK=K;TCH.kQ=q;TCH.kLY=LY;return false},
 flush(){TCH.map.clear();TCH.kLY=null},
 get(i,j){const k=i*100003+j;let t=TCH.map.get(k);if(t){t.u=TCH.n;return t}return null},
 /* a legrégebben használt darab újrahasznosítása, ha elértük a korlátot */
 alloc(i,j){const k=i*100003+j;let t=null;if(TCH.map.size>=TCH.MAX){let ok=null,ou=Infinity;TCH.map.forEach((v,kk)=>{if(v.u<ou){ou=v.u;ok=kk}});if(ok!=null){t=TCH.map.get(ok);TCH.map.delete(ok)}}
  if(!t){const cv=document.createElement('canvas');cv.width=cv.height=TCH.SZ;t={cv,c:cv.getContext('2d'),u:0}}t.u=TCH.n;TCH.map.set(k,t);return t},
 /* egy darab kirajzolása: a rétegciklus statikus része a darab saját „kamerájával” (a világ CSS-koordinátáiban) */
 paint(t,i,j,sc,P){const c=t.c,Tc=TCH.SZ/sc,K=P.K,cxL=P.rx*K-i*Tc,cyL=P.ry*K-j*Tc,YsL=-j*Tc,LY=P.LY;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,TCH.SZ,TCH.SZ);c.setTransform(sc,0,0,sc,0,0);
  const top=Math.max(0,YsL);
  for(let li=0;li<LY.length;li++){const l=LY[li],y0=cyL+(l[1]-P.ry)*K,y1=cyL+(l[2]-P.ry)*K;if(y1<=top||y0>=Tc)continue;const a=Math.min(Math.max(y0,top),Tc),b=Math.min(Math.max(y1,top),Tc+5);
   c.fillStyle=W.THEME?THEME.ly(li,l[4]):l[4];c.fillRect(0,a,Tc,b-a);c.save();c.beginPath();c.rect(0,a,Tc,b-a);c.clip();
   const tx=P.texP(c,li);if(tx){const wx=P.rx*K,wy=P.ry*K,ox=((cxL-wx)%320+320)%320,oy=((cyL-wy)%320+320)%320;try{tx.p.setTransform(new DOMMatrix([1/tx.dp,0,0,1/tx.dp,ox,oy]))}catch(e){}c.fillStyle=tx.p;c.imageSmoothingEnabled=false;c.fillRect(0,a,Tc,b-a);c.imageSmoothingEnabled=true}
   try{if(W.STRA)STRA.draw(c,li,a,b,Tc,cxL,P.rx,P.ry,K,cyL)}catch(e){}
   try{if(W.HROCK)HROCK.draw(c,li,a,b,Tc,cxL,P.rx,P.ry,K,cyL)}catch(e){}
   c.restore()}},
 /* képkockánként: true = a fal a darabokból kirajzolva (a hívó csak az izzást rajzolja), false = közvetlen rajzolás kell */
 draw(x,P){TCH.n++;if(TCH.off||typeof document==='undefined'||!document.createElement)return false;let m;try{m=x.getTransform()}catch(e){return false}
  if(Math.abs(m.b)>1e-6||Math.abs(m.c)>1e-6||!(m.a>0)||Math.abs(m.a-m.d)>1e-6)return false;const sc=m.a,K=P.K;
  if(!TCH.same(sc,K,P.LY)){TCH.kN=0;TCH.map.clear()}if(TCH.kN<TCH.STABLE){TCH.kN++;return false}
  const Tc=TCH.SZ/sc,U0=P.rx*K-P.cx,V0=P.ry*K-P.cy,top=Math.max(0,P.Ys),mg=TCH.MARGIN/sc;
  const i0=Math.floor((U0-mg)/Tc),i1=Math.floor((U0+P.w+mg)/Tc),j0=Math.floor((V0+top-mg)/Tc),j1=Math.floor((V0+P.h+mg)/Tc);
  // hiányzó darabok építése (képkockánként legfeljebb BUILD); a látható tartomány előbb
  let built=0,miss=false;const vi0=Math.floor(U0/Tc),vi1=Math.floor((U0+P.w)/Tc),vj0=Math.floor((V0+top)/Tc),vj1=Math.floor((V0+P.h)/Tc);
  for(let pass=0;pass<2;pass++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const vis=i>=vi0&&i<=vi1&&j>=vj0&&j<=vj1;if((pass===0)!==vis)continue;if(TCH.get(i,j))continue;
   if(built<TCH.BUILD){TCH.paint(TCH.alloc(i,j),i,j,sc,P);built++}else if(vis)miss=true}
  if(miss)return false;
  // a látható darabok másolása egész képpontra, simítás nélkül, csak a rétegsávok magasságában (a felszín fölött az ég látszik)
  x.save();x.setTransform(1,0,0,1,0,0);const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;const cy0=Math.max(0,Math.floor(m.f+top*sc)),cH=Math.ceil(m.f+P.h*sc)-cy0;
  x.beginPath();x.rect(0,cy0,Math.ceil(m.e+P.w*sc)+1,cH+1);x.clip();
  for(let j=vj0;j<=vj1;j++)for(let i=vi0;i<=vi1;i++){const t=TCH.get(i,j);if(!t)continue;const px=Math.round(m.e+(i*Tc-U0)*sc),py=Math.round(m.f+(j*Tc-V0)*sc);x.drawImage(t.cv,px,py)}
  x.imageSmoothingEnabled=sm;x.restore();return true}
};
W.TCH=TCH;
})(typeof window!=='undefined'?window:globalThis);
