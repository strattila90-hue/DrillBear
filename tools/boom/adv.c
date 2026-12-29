// félig-Lagrange szállítás térbeli rácson (periodikus), trilineáris; több mezőre egyszerre
#include <math.h>
#include <string.h>
#define I(x,y,z) (((long)(x)*ny+(y))*nz+(z))
static inline int w(int a,int n){a%=n;return a<0?a+n:a;}
void adv(const float*u,const float*v,const float*q,float dt,int nx,int ny,int nz,int m,const float**in,float**out){
#pragma omp parallel for schedule(static)
 for(int x=0;x<nx;x++)for(int y=0;y<ny;y++)for(int z=0;z<nz;z++){long i=I(x,y,z);
  // két lépcsős visszakövetés
  float X=x-dt*.5f*u[i],Y=y-dt*.5f*v[i],Z=z-dt*.5f*q[i];int a=w((int)lroundf(X),nx),b=w((int)lroundf(Y),ny),c=w((int)lroundf(Z),nz);long j=I(a,b,c);
  X=x-dt*u[j];Y=y-dt*v[j];Z=z-dt*q[j];
  int x0=(int)floorf(X),y0=(int)floorf(Y),z0=(int)floorf(Z);float fx=X-x0,fy=Y-y0,fz=Z-z0;int xa=w(x0,nx),xb=w(x0+1,nx),ya=w(y0,ny),yb=w(y0+1,ny),za=w(z0,nz),zb=w(z0+1,nz);
  long k0=I(xa,ya,za),k1=I(xa,ya,zb),k2=I(xa,yb,za),k3=I(xa,yb,zb),k4=I(xb,ya,za),k5=I(xb,ya,zb),k6=I(xb,yb,za),k7=I(xb,yb,zb);
  float a0=(1-fx)*(1-fy),a1=(1-fx)*fy,a2=fx*(1-fy),a3=fx*fy;
  for(int f=0;f<m;f++){const float*s=in[f];out[f][i]=a0*(s[k0]*(1-fz)+s[k1]*fz)+a1*(s[k2]*(1-fz)+s[k3]*fz)+a2*(s[k4]*(1-fz)+s[k5]*fz)+a3*(s[k6]*(1-fz)+s[k7]*fz);}}}
