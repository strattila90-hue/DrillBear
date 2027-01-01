/* render/bay.js – v8.67: a renderelt gépészeti alkatrészek lapja (BAYI): betöltés az első felszíni képkockában, egy darab = egy másolás. Számok: data/bay.js. */
(function(W){
'use strict';
const D=W.BAYD,Q=D.SPR;let im=null,far=null,st=0;
const BAYI={Q,
 ok(){return st===2},
 load(){if(st||typeof W.Image!=='function'||!W.document||!W.document.createElement)return;st=1;const i=new W.Image();i.onload=()=>{im=i;st=2;if(W.IMGB&&IMGB.ok())IMGB.get(i).then(b=>{im=b}).catch(()=>{})};i.onerror=()=>{st=0;BAYI.load=()=>{}};i.src=D.IMG},
 // a túloldali, sötétebb más egyszer készül
 dark(){if(far)return far;const c=W.document.createElement('canvas'),x=c.getContext&&c.getContext('2d');c.width=im.width;c.height=D.FAR_H;if(!x)return im;x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(12,8,6,'+D.FAR_A+')';x.fillRect(0,0,c.width,c.height);return far=c},
 // egy darab a 0 pontjával (X, Y)-ban, m képpont méterenként
 put(x,n,X,Y,m,dim){if(st!==2)return;const q=Q[n];x.drawImage(dim?BAYI.dark():im,q[0],q[1],q[2],q[3],X+q[4]*m,Y+q[5]*m,q[6]*m,q[7]*m)},
 // függőleges darab (kötél) a megadott hosszban, a képet darabonként ismételve; lentről méri
 rope(x,X,Y0,Y1,m){if(st!==2)return;const q=Q.rope,w=q[6]*m,H=q[7]*m;if(!(H>1))return;for(let y=Y1;y>Y0+.5;y-=H){const h=Math.min(H,y-Y0),k=h/H;x.drawImage(im,q[0],q[1]+q[3]*(1-k),q[2],q[3]*k,X-w/2,y-h,w,h+.5)}}
};
W.BAYI=BAYI;
if(W.on)on('world.front',V=>{if(!st&&V.Ys>-200)BAYI.load()});
})(typeof window!=='undefined'?window:globalThis);
