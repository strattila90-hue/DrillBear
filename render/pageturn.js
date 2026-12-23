/* DrillBear™ – lapozás szemből nézve (v7.42): hajlott lap vagy merev fedél fordul át a gerinc körül (a játékbeli könyv nyílása: render/bookopen.js).
   Az ív alakja: core/film/leaf.js. A felemelt rész közelebb van a szemünkhöz, ezért nagyobbnak látszik. A fény balról, felülről jön. */
(function(W){
'use strict';
// EYE: a szem magassága lapszélességben; LU, LZ: a fény iránya; SL: ennyit tolja el az árnyékot a magasság
const E=W.LEAF,F=W.FTL,N=E.N,EYE=2.7,LU=-.3,LZ=.954,SL=.42;
const U=new Float64Array(N+1),Z=new Float64Array(N+1),X=new Float64Array(N+1),M=new Float64Array(N+1),SH=[],HL=[],SF=[1,.84,.5,.16,0].map(a=>'rgba(20,8,2,'+a+')');let sh=null;
for(let i=0;i<=72;i++)SH.push('rgba(24,10,3,'+(i/100).toFixed(2)+')');for(let i=0;i<=30;i++)HL.push('rgba(255,243,208,'+(i/100).toFixed(2)+')');
// lágy árnyék: balról jobbra elhaló sáv
const soft=()=>{sh=document.createElement('canvas');sh.width=64;sh.height=2;const q=sh.getContext('2d');for(let i=0;i<64;i++){const v=1-i/63;q.fillStyle='rgba(20,8,2,'+(v*v*(3-2*v)).toFixed(3)+')';q.fillRect(i,0,1,2)}};
const TURN={
 // lágy árnyéksáv x-től d irányba (1 jobbra, −1 balra), l hosszan
 shade(q,x,y,l,h,d,al){if(!(al>0&&l>0))return;if(!sh)soft();q.save();q.translate(x,y);q.scale(d,1);q.globalAlpha=al;q.drawImage(sh,0,0,l,h);q.restore()},
 // a felemelt lap vetett árnyéka: a gerinctől a szabad él árnyékáig sötét, a széle a magassággal lágyul
 cast(q,x,y,w,h){const z=Z[N],a=x+(U[N]+z*SL)*w,d=a<x?-1:1,s=w*(.03+.34*z),al=.5*(1-.4*z)*Math.min(1,z*9);let l=Math.max(0,Math.abs(a-x)-s*.4);if(!(al>.004&&s>0))return;l=Math.min(l,w);
  const G=q.createLinearGradient(x+d*l,0,x+d*(l+s),0),r=Math.min(l+s,w);for(let i=0;i<5;i++)G.addColorStop(i/4,SF[i]);q.globalAlpha=al;q.fillStyle=G;q.fillRect(d>0?x:x-r,y,r,h);q.globalAlpha=1},
 // A: az induláskor felénk néző oldal képe, B: a hátoldalé (a gerinc a jobb szélén); x: a gerinc, y: a lap teteje, w×h: a lap mérete
 // u: 0 = jobbra fekszik … 1 = balra; k: hajlékonyság (0: merev fedél); (cx,cy): a tekintet pontja; gl: mennyire csillan a fényben; ed: a szabad él színe, th: vastagsága
 draw(q,A,B,x,y,w,h,u,k,cx,cy,gl,ed,th){if(!(w>0&&h>0))return;E.turn(u,k,U,Z);const ey=EYE*w,zn=Z[N];for(let i=0;i<=N;i++){const m=ey/Math.max(ey-Z[i]*w,ey*.2);M[i]=m;X[i]=cx+(x+U[i]*w-cx)*m}TURN.cast(q,x,y,w,h);
  let i=0;while(i<N){const f=X[i+1]>=X[i];let j=i+1;while(j<N&&(X[j+1]>=X[j])===f)j++;const t=f?A:B,wd=Math.abs(X[j]-X[i]);
   if(t&&wd>.05){q.save();q.beginPath();q.moveTo(X[i],cy+(y-cy)*M[i]);for(let n=i+1;n<=j;n++)q.lineTo(X[n],cy+(y-cy)*M[n]);for(let n=j;n>=i;n--)q.lineTo(X[n],cy+(y+h-cy)*M[n]);q.closePath();q.clip();const tw=t.width/N,x0=Math.min(X[i],X[j]),G=q.createLinearGradient(x0,0,x0+wd,0);let mx=1,sd=false;q.globalAlpha=1;
    // egy szelet: ahol erősen távlatos, vékonyabb csíkokra bontva, hogy a rajz vonalai ne legyenek lépcsősek
    for(let n=i;n<j;n++){const S=Math.min(8,Math.max(1,Math.ceil(Math.abs(M[n+1]-M[n])*h*.32))),l=Math.hypot(U[n+1]-U[n],Z[n+1]-Z[n])||1,g=((Z[n]-Z[n+1])*LU+(U[n+1]-U[n])*LZ)/l/LZ*(f?1:-1),dx=(X[n+1]-X[n])/S,dm=(M[n+1]-M[n])/S,sw=tw/S,o=f?n*tw:(N-n)*tw;mx=Math.max(mx,M[n],M[n+1]);
     for(let v=0;v<S;v++){const a=X[n]+dx*(f?v:v+1),m=M[n]+dm*(v+.5);q.drawImage(t,f?o+v*sw:o-(v+1)*sw,0,sw,t.height,a-.35,cy+(y-cy)*m,Math.abs(dx)+.7,h*m)}
     if(g<.995||g>1.01)sd=true;G.addColorStop(F.cl(((X[n]+X[n+1])/2-x0)/wd,0,1),g<1?SH[Math.round(F.cl((1-g)*.66,0,.72)*100)]:HL[Math.round(F.cl((g-1)*2.2,0,.3)*gl*100)])}
    // fény és árnyék az ív mentén, egyetlen lágy átmenettel
    if(sd){q.fillStyle=G;q.fillRect(x0-1,cy+(y-cy)*mx,wd+2,h*mx)}q.restore()}i=j}
  // a szabad él
  if(zn>.01){q.globalAlpha=Math.min(1,zn*4);q.strokeStyle=ed;q.lineWidth=th*(.35+.65*zn);q.beginPath();q.moveTo(X[N],cy+(y-cy)*M[N]);q.lineTo(X[N],cy+(y+h-cy)*M[N]);q.stroke()}q.globalAlpha=1}
};
W.TURN=TURN;
})(typeof window!=='undefined'?window:globalThis);
