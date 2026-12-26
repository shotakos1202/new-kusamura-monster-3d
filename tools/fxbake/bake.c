// 技の 演出で 使う コマ送りの 絵（ほのお・爆発・煙・水しぶき）を 作る。 gcc -O3 -march=native -ffast-math bake.c -o bake -lm
// 使い方: bake 種類(flame|boom|smoke|splash) 出力.raw   出力＝32コマ×(N×N×[明るさ,濃さ])。明るさは ゲームの 中で 色に する（暗い所＝こい色、中くらい＝その色、明るい所＝白っぽい色）
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#ifndef N
#define N 160
#endif
#define FR 32
typedef float F;typedef struct{F x,y,z;}V3;
static unsigned rs=12345;static F rn(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.f;}
static F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static F hsh(int x,int y,int z){unsigned h=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*1440662683u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static int md(int a,int m){a%=m;return a<0?a+m:a;}
// py>0 なら y方向に py ごとに くり返す（炎の 動きを つなぐ）
static F ns(F x,F y,F z,int py){int i=floorf(x),j=floorf(y),k=floorf(z);F a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);F r=0;for(int q=0;q<8;q++){int di=q&1,dj=q>>1&1,dk=q>>2;int yy=j+dj;if(py)yy=md(yy,py);r+=hsh(i+di,yy,k+dk)*(di?a:1-a)*(dj?b:1-b)*(dk?c:1-c);}return r;}
static F fb(F x,F y,F z,int p){return ns(x,y,z,p)*.53f+ns(x*2,y*2,z+9,p*2)*.29f+ns(x*4,y*4,z+31,p*4)*.18f;}
static unsigned char o[N*N*2];static void out(int x,int y,F l,F a){int i=((N-1-y)*N+x)*2;o[i]=cl(l,0,1)*255;o[i+1]=cl(a,0,1)*255;}
static void flame(FILE*f,int sd){// 下が 太く、上で いくつもの 舌に 分かれる 炎
  for(int fr=0;fr<FR;fr++){F t=(F)fr/FR;for(int y=0;y<N;y++)for(int x=0;x<N;x++){F X=(x+.5f)/N*2-1,Y=(y+.5f)/N;F y1=(Y-.03f)/.94f;
      F wx=(fb(X*1.1f+3,Y*2-t*4,sd,4)-.5f)*1.25f*ss(.0f,.9f,Y);F x2=X+wx;
      F w=.60f*powf(cl(1-y1,0,1),.62f)*ss(-.10f,.20f,y1)+.02f;F s=1-fabsf(x2)/w;
      F n=fb(X*2.2f+11,Y*2-t*4,sd+5,4),n2=fb(X*4.2f+21,Y*4-t*8,sd+8,8);
      F h=s*1.25f+(n-.46f)*2.5f*ss(.05f,.85f,y1)+(n2-.5f)*.9f*ss(.1f,.7f,y1)-y1*.42f;
      if(y1<0)h-=(-y1)*30;h=fmaxf(h,0)*ss(1.02f,.90f,Y)*ss(1.0f,.86f,fabsf(X));
      F a=ss(.05f,.15f,h);F l=.10f+.95f*powf(cl(h*.92f,0,1.2f),.95f);out(x,y,l,a);}fwrite(o,1,sizeof o,f);}}
// 丸い かたまりの 集まり（でこぼこ つき）を 光線で 描く
static V3 pc[40];static F pr[40];static int pn;static F dsp,nz,ph;
static int soft;static F bump(V3 p){return soft?ns(p.x*nz*.8f+ph,p.y*nz*.8f,p.z*nz*.8f+7,0)*.8f+ns(p.x*nz*1.7f+ph,p.y*nz*1.7f,p.z*nz*1.7f+17,0)*.2f:fb(p.x*nz+ph,p.y*nz,p.z*nz+7,0);}
static F sdf(V3 p,F*b){F d=9,k=.10f;for(int i=0;i<pn;i++){F x=p.x-pc[i].x,y=p.y-pc[i].y,z=p.z-pc[i].z;F q=sqrtf(x*x+y*y+z*z)-pr[i];F h=cl(.5f+.5f*(d-q)/k,0,1);d=d*(1-h)+q*h-k*h*(1-h);}if(d>.35f)return d-.18f;F m=bump(p);if(b)*b=m;return d+(m-.5f)*dsp;}
static void puff(FILE*f,int B,int sd){rs=sd;soft=!B;V3 dr[40];F ra[40],de[40];pn=B?17:24;for(int i=0;i<pn;i++){F a=i*2.399f+rn()*.5f,e=acosf(1-2*(i+.5f)/pn);dr[i]=(V3){sinf(e)*cosf(a),cosf(e)*(B?1:.8f),sinf(e)*sinf(a)};ra[i]=.75f+.5f*rn();de[i]=rn()*.12f;}
  for(int fr=0;fr<FR;fr++){F t=(fr+.5f)/FR;F ex=1-powf(1-ss(0,.75f,t*1.15f),2.2f);ex=ex*.8f+.2f*sqrtf(t);
    for(int i=0;i<pn;i++){F q=.50f*ex*(.6f+.55f*ra[i]);F up=(B?.20f:.14f)*t*t+.05f*t;pc[i]=(V3){dr[i].x*q,dr[i].y*q+up-.08f,dr[i].z*q};pr[i]=(.10f+(B?.23f:.19f)*powf(ex,.7f))*ra[i]*(1-.30f*ss(.55f,1,t));}
    dsp=B?.10f+.30f*ex:.06f+.14f*ex;nz=5.4f-1.6f*ex;ph=t*1.1f+sd;
    for(int y=0;y<N;y++)for(int x=0;x<N;x++){F al=0,li=0;for(int q=0;q<4;q++){F X=((x+(q&1?.75f:.25f))/N*2-1),Y=((y+(q>>1?.75f:.25f))/N*2-1);V3 p={X,Y,-1.1f};F b=0;int hit=0;for(int s=0;s<46&&p.z<1.1f;s++){F d=sdf(p,&b);if(d<.006f){hit=1;break;}p.z+=d*.62f;}
        if(!hit)continue;F e=.012f;V3 g={sdf((V3){p.x+e,p.y,p.z},0)-sdf((V3){p.x-e,p.y,p.z},0),sdf((V3){p.x,p.y+e,p.z},0)-sdf((V3){p.x,p.y-e,p.z},0),sdf((V3){p.x,p.y,p.z+e},0)-sdf((V3){p.x,p.y,p.z-e},0)};F L=sqrtf(g.x*g.x+g.y*g.y+g.z*g.z)+1e-6f;g.x/=L;g.y/=L;g.z/=L;
        F fre=1+g.z;/* ふち＝1 */F lam=cl(g.x*.35f+g.y*.72f-g.z*.45f,0,1);F v;
        if(B){F ht=1.35f-t*1.75f;F cr=ss(.38f,.66f,b);/* へこみほど 熱い */v=ht+(cr-.35f)*(.55f+.5f*ss(.05f,.5f,t))-fre*.42f;v=cl(v,.05f,1);v=fmaxf(v,.05f+.20f*lam*ss(.3f,.7f,t));}
        else{v=.34f+.50f*lam+.08f*(1-fre)-.10f*b;v=cl(v,.16f,.90f);}
        /* 消えるときは 穴が あく */F die=ss(B?.62f:.50f,1.02f,t);if(die>0&&bump((V3){p.x*1.4f+4,p.y*1.4f,p.z})<.18f+die*.62f)continue;al+=.25f;li+=v*.25f;}
      out(x,y,al>0?li/al:0,al*(B?1:ss(1.0f,.80f,t)*.25f+.75f*(1-ss(.72f,1,t))));}
    fwrite(o,1,sizeof o,f);}}
// 水しぶき：放物線を えがいて 四方に のびる 水の 舌と、ちぎれて 飛ぶ しずく。丸い かたまりを なめらかに つないで 光線で 描く
typedef struct{F x,y,z,r;}S4;static S4 sb[600];static int sn;
static F sw(V3 p){F d=9,k=.075f;for(int i=0;i<sn;i++){F x=p.x-sb[i].x,y=p.y-sb[i].y,z=p.z-sb[i].z;F q=sqrtf(x*x+y*y+z*z)-sb[i].r;if(q>d+k)continue;F h=fmaxf(k-fabsf(d-q),0)/k;d=fminf(d,q)-h*h*k*.25f;}return d;}
static void splash(FILE*f,int sd){rs=sd;enum{J=17,Q=20,D=54};F ja[J],js[J],jl[J],jr[J];for(int j=0;j<J;j++){ja[j]=(j*2.399f)+(rn()-.5f)*.4f;F in=j<6;js[j]=in?.75f+.5f*rn():.95f+.65f*rn();jl[j]=in?.12f+.10f*rn():.36f+.30f*rn();jr[j]=.062f+.040f*rn();}
  F da[D],dv[D],dl[D],dr[D];for(int i=0;i<D;i++){int j=rn()*J;da[i]=ja[j]+(rn()-.5f)*.5f;dv[i]=js[j]*(.85f+.65f*rn());dl[i]=jl[j]*(.7f+.8f*rn());dr[i]=.012f+.030f*rn()*rn();}
  F gr=1.9f,y0=-.88f;
  for(int fr=0;fr<FR;fr++){F t=(fr+1.f)/FR*1.25f;sn=0;F fade=ss(1.25f,.55f,t);
    for(int j=0;j<J;j++)for(int q=0;q<Q;q++){F e=(F)q/(Q-1);/* 0＝根もと 1＝先 */F tt=t-(1-e)*(.16f+.30f*t);if(tt<=0)continue;F vv=js[j]*(.55f+.45f*e);F X=cosf(ja[j])*jl[j]*vv*tt*1.35f,Z=sinf(ja[j])*jl[j]*vv*tt*1.35f,Y=y0+vv*tt*1.75f-.5f*gr*tt*tt*1.25f;if(Y<y0-.05f)continue;F r=jr[j]*(1.25f-.55f*e)*(.35f+.65f*fade)*(e>.92f?1.35f:1);r*=ss(0,.12f,t)*(1-.55f*ss(.45f,1.1f,t)*(1-e*.4f));/* おそくなると ちぎれて しずくに なる */F hq=hsh(j,q/2,sd);r*=1+ss(.38f,.95f,t)*(hq>.52f?1.1f:-1.35f);if(r<.012f)continue;sb[sn++]=(S4){X,Y,Z,r};}
    if(t<.75f){int m=9;for(int i=0;i<m;i++){F a=i*.698f;F R=.10f+.34f*t;sb[sn++]=(S4){cosf(a)*R,y0+.02f,sinf(a)*R,.10f*ss(0,.1f,t)*ss(.75f,.3f,t)+.004f};}}
    for(int i=0;i<D;i++){F tt=t-.10f;if(tt<=0)continue;F X=cosf(da[i])*dl[i]*dv[i]*tt*1.5f,Z=sinf(da[i])*dl[i]*dv[i]*tt*1.5f,Y=y0+dv[i]*tt*1.95f-.5f*gr*tt*tt*1.25f;if(Y<y0)continue;sb[sn++]=(S4){X,Y,Z,dr[i]*(.6f+.4f*fade)};}
    for(int y=0;y<N;y++)for(int x=0;x<N;x++){F al=0,li=0;for(int q=0;q<4;q++){F X=((x+(q&1?.75f:.25f))/N*2-1),Y=((y+(q>>1?.75f:.25f))/N*2-1);V3 p={X,Y,-1.2f};int hit=0;for(int s=0;s<40&&p.z<1.2f;s++){F d=sw(p);if(d<.005f){hit=1;break;}p.z+=d*.95f;}
        if(!hit)continue;F e=.01f;V3 g={sw((V3){p.x+e,p.y,p.z})-sw((V3){p.x-e,p.y,p.z}),sw((V3){p.x,p.y+e,p.z})-sw((V3){p.x,p.y-e,p.z}),sw((V3){p.x,p.y,p.z+e})-sw((V3){p.x,p.y,p.z-e})};F L=sqrtf(g.x*g.x+g.y*g.y+g.z*g.z)+1e-6f;g.x/=L;g.y/=L;g.z/=L;
        F lam=cl(g.x*-.40f+g.y*.70f-g.z*.59f,0,1),hh=powf(cl(g.x*-.30f+g.y*.55f-g.z*.78f,0,1),22);F fre=1+g.z;F v=.20f+.34f*lam+.85f*hh+.38f*ss(.55f,1.f,fre)*ss(-.3f,.5f,g.y)+.26f*ss(y0+.35f,.55f,p.y);al+=.25f;li+=cl(v,.12f,1)*.25f;}
      out(x,y,al>0?li/al:0,al*(1-ss(1.05f,1.25f,t)));}
    fwrite(o,1,sizeof o,f);}}
int main(int c,char**a){FILE*f=fopen(a[2],"wb");int sd=c>3?atoi(a[3]):7;if(a[1][0]=='f')flame(f,sd);else if(a[1][0]=='b')puff(f,1,sd);else if(!strcmp(a[1],"smoke"))puff(f,0,sd);else splash(f,sd);fclose(f);return 0;}
