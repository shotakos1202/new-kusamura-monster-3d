// props：小物・建物の 作りこみ（2026-12-23「ただ置いた物ではなく リアルに」）。world.js の あと、areas の 前に 読む
// PK：板・丸太・石などの 部品を 積み上げて、さいごに 1つの 形に まとめる（1つの 物＝1回の 描画なので、作りこんでも 重く ならない）
// 部品ごとに 材質の 番号（PKM）を 持たせ、木目・石はだ・さび・しっくいの しみ・足もとの 土よごれ・上に つもる コケや 雪は シェーダーで のせる
const PKM={paint:0,wood:1,stone:2,metal:3,plaster:4,tile:5,glass:6,cloth:7,glow:8,earth:9,leaf:10,board:11,brick:12,gold:13,map:14,floor:15};
const PK_TOP={value:new THREE.Vector4(0.10,0.17,0.045,0.8)},PK_DIRT={value:new THREE.Vector4(0.13,0.10,0.055,0.75)};/* 上に つもる 物（コケ・雪）と、足もとの よごれ：色と 強さ（部屋の 中では 0） */
const PK_NIGHT={value:0};/* 夜の 街（mp.night）：ビルや 家の ガラスに、ところどころ 部屋の 明かりが つく */
const PK_RUST={value:1};/* さび・しっくいの しみの 強さ（0＝きれい）。都会 0、町 0.12、どうくつや 遺跡 1（2026-12-26 本人「ビルが 錆びてる みたい」） */
const PK_GLSL=`uniform vec4 pkTop,pkDirt;uniform float pkRust,pkNight;float pkHt=0.,pkRo=.85,pkMe=0.;vec3 pkEm=vec3(0.);
vec3 pkT(vec2 q){return texture2D(lkNoise,q).rgb;}
vec3 pkSurf(int k,vec3 l,float s,vec3 c){
 vec3 nn=abs(normalize(cross(dFdx(l),dFdy(l))+vec3(1e-6)));vec2 u=nn.y*1.03>nn.x&&nn.y*1.03>nn.z?l.xz:nn.x*1.06>nn.z?l.zy:l.xy;
 if(k==1||k==11){vec2 g=vec2(l.x*.13+s*9.1,(l.y+l.z)*.62+s*5.3);vec3 a=pkT(g);vec3 b=pkT(g*vec2(1.6,6.3)+.37);vec3 f=pkT(g*vec2(4.,17.)+.11);float rg=abs(fract((l.y+l.z)*3.1+a.r*2.6+s*7.)-.5)*2.;
  float st=smoothstep(.60,.78,b.b);float v=a.g*.35+b.g*.35+f.r*.30;pkHt=(b.g*.6+a.b*.4)*.5-st*.18;float w=k==11?.45:1.;c*=mix(1.,mix(.68,1.26,v)*mix(.88,1.06,rg)*(1.-.28*st),k==11&&pkDirt.a<.01?.18:(k==11?.34:w));if(k==11){float ch=smoothstep(.80,.88,pkT(u*vec2(.35,1.3)+s*3.).b);c=mix(c,vec3(.33,.22,.13)*mix(.7,1.2,v),ch*.5*step(.01,pkDirt.a));}pkRo=.80+.1*v;}
 else if(k==2){vec3 a=pkT(u*.42+s*7.3),b=pkT(u*1.7+s*3.1),d=pkT(u*5.3);float cr=1.-smoothstep(0.,.045,abs(a.r-.5+(b.g-.5)*.16));float v=a.g*.35+b.r*.35+d.b*.3;c*=mix(.60,1.34,v);c*=1.-.22*cr*smoothstep(.46,.66,b.b);c=mix(c,c*vec3(1.10,1.02,.86),smoothstep(.45,.7,a.b));pkHt=b.r*.8+d.b*.55-cr*.25;pkRo=.93;}
 else if(k==3||k==13){vec3 a=pkT(u*.7+s*5.),b=pkT(u*3.9+s);c*=mix(.72,1.22,a.r*.5+b.g*.5);float ru=smoothstep(.62,.80,a.b*.65+b.r*.35)*(k==3?pkRust:0.);c=mix(c,vec3(.23,.085,.03)*mix(.7,1.3,b.b),ru*.75);pkHt=b.g*.25;pkRo=mix(k==13?.30:.42,.9,ru);pkMe=mix(.35,0.,ru);}
 else if(k==4){vec3 a=pkT(u*.23+s*3.),b=pkT(u*1.9),d=pkT(vec2(u.x*1.1+s,u.y*.10));c*=mix(.80,1.09,a.r*.55+b.g*.25+.2*d.r);c=mix(c,c*vec3(.70,.66,.58),smoothstep(.56,.74,d.g)*.42*mix(.15,1.,pkRust));c=mix(c,c*vec3(.72,.56,.44),smoothstep(.80,.83,a.b*.8+b.r*.2)*.6*pkRust);pkHt=b.g*.7+pkT(u*5.1).r*.4;pkRo=.95;}
 else if(k==5){vec3 a=pkT(u*.9+s*8.),b=pkT(u*4.3+s);c*=mix(.70,1.24,a.g*.5+b.r*.5);pkHt=b.r*.5;pkRo=.66+.2*b.g;}
 else if(k==6){float gb=c.b;vec3 v=normalize(cameraPosition-lkW);vec3 n=normalize(lkN);vec3 r=reflect(-v,n);float cl=pkT(r.xy*.23+lkW.xz*.02).r;float up=clamp(r.y*.7+.4,0.,1.);vec3 sk=mix(vec3(.30,.40,.42),vec3(.62,.82,1.),up)+smoothstep(.5,.66,cl)*.35;float fr=.32+.55*pow(1.-max(dot(n,v),0.),2.);c=mix(c*.55,sk,fr);pkEm=c*.16;pkRo=.18;pkMe=.0;
  if(pkNight>0.){c*=mix(1.,.22,pkNight);pkEm=c*.10;if(gb>.33&&gb<.60){float sq=floor(s*200.+.5)/200.;vec2 q=u/vec2(1.24,1.42)+sq*vec2(17.31,29.73)+.013;vec2 id=floor(q),fq=abs(fract(q)-.5);float h=fract(sin(dot(id,vec2(127.1,311.7))+sq*91.)*43758.5453),h2=fract(h*57.31);vec3 wc=mix(vec3(1.,.62,.26),h2>.80?vec3(.45,.75,1.):vec3(1.,.84,.55),step(.45,h2));float on=step(.40,h);pkEm+=wc*on*pkNight*(.34+.55*h2)*(1.-.35*smoothstep(.30,.5,max(fq.x,fq.y)))*(.75+.4*pkT(u*.9+s).r);}}}
 else if(k==7){vec2 w=u*62.;float t=sin(w.x)*sin(w.y);vec3 a=pkT(u*.55+s*3.);c*=mix(.84,1.10,a.r)*(1.+t*.05);pkHt=a.g*.5+t*.06;pkRo=1.;}
 else if(k==8){pkEm=c*(.85+.15*pkT(u*1.7).r);pkRo=.6;}
 else if(k==9){vec3 a=pkT(u*1.3+s),b=pkT(u*6.1);c*=mix(.52,1.4,a.r*.4+b.g*.6);pkHt=b.g*1.3+a.r;pkRo=1.;}
 else if(k==10){vec3 a=pkT(u*1.1+s*7.);c=lkTint(c);c*=mix(.70,1.28,a.r)*mix(vec3(.62,.72,.84),vec3(1.22,1.14,.86),clamp(normalize(lkN).y*.5+.5,0.,1.));pkRo=.9;}
 else if(k==12){vec2 q=vec2(u.x/.30,u.y/.115);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 f=fract(q);vec2 id=vec2(floor(q.x),r);float hs=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);float m=smoothstep(.0,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.12,f.y)*smoothstep(1.,.88,f.y);vec3 a=pkT(u*3.3+hs);c=mix(vec3(.42,.38,.32)*mix(.8,1.1,a.g),c*mix(.66,1.26,hs)*mix(.82,1.15,a.r),m);pkHt=m*.75+a.r*.35;pkRo=.93;}
 else if(k==15){vec3 a=pkT(u*.23+s),b=pkT(u*1.3),d=pkT(u*5.3);c*=mix(.80,1.17,a.r*.45+b.g*.30+d.b*.25);pkHt=b.r*.30+d.g*.35;pkRo=.90;}
 else if(k==14){vec3 a=pkT(u*.31+s),b=pkT(u*1.9),d=pkT(u*6.1);float cr=1.-smoothstep(0.,.03,abs(a.g-.5+(b.g-.5)*.2));c*=mix(.74,1.22,a.r*.35+b.g*.35+d.b*.3);c*=1.-.30*cr*smoothstep(.45,.65,b.b);pkHt=b.r*.55+d.g*.45-cr*.4;pkRo=.86;}
 else{vec3 a=pkT(u*.6+s*5.),b=pkT(u*2.9);c*=mix(.88,1.08,a.r*.6+b.g*.4);pkHt=b.g*.12;pkRo=.72;}
 bool so=k!=6&&k!=8&&k!=10;
 if(so){vec3 g=pkT(lkW.xz*.31+lkW.y*.17);float up=normalize(lkN).y;
  if(k!=0&&k!=7&&k!=3&&k!=13&&k!=15){float t=smoothstep(.45,.85,up)*smoothstep(.60-.35*pkTop.a*step(1.,pkTop.a),.74,g.r*.6+pkT(lkW.xz*1.9).g*.4)*min(pkTop.a,1.)*(k==5&&pkTop.a<1.?.55:1.);c=mix(c,pkTop.rgb*mix(.7,1.35,g.b),t);}
  if(k!=15){float d=smoothstep(.46,.0,lkW.y-(g.g-.5)*.40)*pkDirt.a;c=mix(c,pkDirt.rgb*mix(.75,1.3,g.b),d*(k==0?.25:.72));}}
 return c;}
`;
const PK_BUMP=`{vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(pkHt)*r1+dFdy(pkHt)*r2);float fd=1.-smoothstep(7.,20.,length(vViewPosition));vec3 gg=gr*.028*fd/max(abs(dt),1e-9);gg*=min(1.,.30/max(length(gg),1e-5));normal=normalize(normal-gg);}`;
function pkShader(m,key,vp,vm,fp,call){const prev=m.lkPrev;m.extensions={derivatives:true};m.customProgramCacheKey=()=>'pk-'+key+(m.lkKey||'')+(m.noSee?'-ns':'');m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);s.uniforms.lkTime=LK.time;s.uniforms.lkNoise=LK.noise;s.uniforms.lkMask=LK.mask;s.uniforms.lkBox=LK.box;s.uniforms.lkOn=LK.on;s.uniforms.lkCloud=LK.cloud;lkBioU(s);s.uniforms.pkTop=PK_TOP;s.uniforms.pkDirt=PK_DIRT;s.uniforms.pkRust=PK_RUST;s.uniforms.pkNight=PK_NIGHT;
  s.vertexShader=LK_VPARS+vp+s.vertexShader.replace('#include <project_vertex>',LK_VMAIN+vm);
  s.fragmentShader=LK_FPARS+fp+PK_GLSL+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(m.noSee?'':'lkSee();\n')+call+`{float cl=texture2D(lkNoise,lkW.xz*.0075+vec2(lkTime*.0022,lkTime*.0011)).b;diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.80,.90),smoothstep(.52,.68,cl)*lkCloud);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=pkRo;').replace('#include <metalnessmap_fragment>','float metalnessFactor=pkMe;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+PK_BUMP).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=pkEm;');};return m;}
/* まとめた 形 用の 材質（色は 頂点、材質の 番号と 木目の 向きは pkA） */
const pkVP='attribute vec4 pkA;varying vec4 pkV;\n',pkVM='pkV=pkA;\n',pkCall='diffuseColor.rgb=pkSurf(int(floor(pkV.w+.001)),pkV.xyz,fract(pkV.w),diffuseColor.rgb);';
const PROPM=pkShader(new THREE.MeshStandardMaterial({vertexColors:true}),'geo',pkVP,pkVM,'varying vec4 pkV;\n',pkCall);
/* 街の人・トレーナー用：主人公が うしろに いても 透けない（のぞき穴は 建物・木・物だけ） */
const PROPM_MOB=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true});m.noSee=1;return pkShader(m,'geo',pkVP,pkVM,'varying vec4 pkV;\n',pkCall);})();
const PROPSWAY=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});m.lkKey='sw';m.lkPrev=s=>{s.uniforms.gtime=gUni.time;s.vertexShader='uniform float gtime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 o=(modelMatrix*vec4(transformed,1.)).xyz;float sw=sin(gtime*1.7+o.x*.9+o.z*.7)*.05+sin(gtime*3.1+o.x*2.)*.015;transformed.x+=sw*pkA.y;transformed.z+=sw*.6*pkA.y;}');};return pkShader(m,'sway',pkVP,pkVM,'varying vec4 pkV;\n',pkCall);})();

/* ---------- 部品を 積み上げる ---------- */
const PK_COL={};function pkCol(c){if(c&&c.isColor)return[c.r,c.g,c.b];if(PK_COL[c])return PK_COL[c];const q=new THREE.Color(c).convertSRGBToLinear();return PK_COL[c]=[q.r,q.g,q.b];}
class PK{
  constructor(seed){this.p=[];this.n=[];this.c=[];this.a=[];this.sd=(seed||7)*7919%2147483647||7;this.M=[1,0,0,0, 0,1,0,0, 0,0,1,0];this.st=[];}
  rn(){this.sd=(this.sd*16807)%2147483647;return this.sd/2147483647;}
  r(a,b){return a+this.rn()*(b-a);}
  /* 置き場所を ずらす・まわす（pop で もどす） */
  push(x,y,z,ry,rx,rz,s){this.st.push(this.M);this.M=PK.mul(this.M,PK.trs(x||0,y||0,z||0,rx||0,ry||0,rz||0,s||1));return this;}
  pop(){this.M=this.st.pop();return this;}
  static trs(x,y,z,rx,ry,rz,s){const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);const k=s||1;return[c*e*k,-c*f*k,d*k,x,(a*f+b*e*d)*k,(a*e-b*f*d)*k,-b*c*k,y,(b*f-a*e*d)*k,(b*e+a*f*d)*k,a*c*k,z];}
  static mul(A,B){const o=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++)o.push(A[i*4]*B[j]+A[i*4+1]*B[4+j]+A[i*4+2]*B[8+j]+(j===3?A[i*4+3]:0));return o;}
  static ap(M,v){return[M[0]*v[0]+M[1]*v[1]+M[2]*v[2]+M[3],M[4]*v[0]+M[5]*v[1]+M[6]*v[2]+M[7],M[8]*v[0]+M[9]*v[1]+M[10]*v[2]+M[11]];}
  /* 面を 足す：V=[[x,y,z]..]（部品の 中の 位置）、cen＝部品の まん中（外向きに そろえる）。la＝模様の 座標に する 関数 */
  face(V,M,cen,col,kw,la,sh){const T=V.map(v=>PK.ap(M,v)),C=cen&&PK.ap(M,cen);let e1=[T[1][0]-T[0][0],T[1][1]-T[0][1],T[1][2]-T[0][2]],e2=[T[2][0]-T[0][0],T[2][1]-T[0][1],T[2][2]-T[0][2]];let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(n[0],n[1],n[2]);if(l<1e-9)return;n=[n[0]/l,n[1]/l,n[2]/l];
    let flip=false;if(C){flip=n[0]*(T[0][0]-C[0])+n[1]*(T[0][1]-C[1])+n[2]*(T[0][2]-C[2])<0;if(flip)n=[-n[0],-n[1],-n[2]];}
    const k=sh==null?1:sh;for(let i=1;i<V.length-1;i++){const q=flip?[0,i+1,i]:[0,i,i+1];for(const j of q){const t=T[j],v=la?la(V[j]):V[j];this.p.push(t[0],t[1],t[2]);this.n.push(n[0],n[1],n[2]);this.c.push(col[0]*k,col[1]*k,col[2]*k);this.a.push(v[0],v[1],v[2],kw);}}}
  kw(o){return (PKM[o.k||'wood'])+Math.min(0.97,this.rn()*0.97);}
  col(o){const c=pkCol(o.c==null?0x9a6e44:o.c),j=o.j==null?0.10:o.j,k=1+(this.rn()-0.5)*2*j,h=(this.rn()-0.5)*j*0.35;return[Math.max(0,c[0]*(k+h)),Math.max(0,c[1]*k),Math.max(0,c[2]*(k-h))];}
  /* 角を 落とした 箱。b＝落とす 幅（0で ただの 箱）、t＝上を すぼめる 割合、g＝木目の 向き（なければ いちばん 長い 辺） */
  box(w,h,d,x,y,z,o){o=o||{};const M=PK.mul(this.M,PK.trs(x,y,z,o.rx||0,o.ry||0,o.rz||0,1)),col=this.col(o),kw=this.kw(o),m=Math.min(w,h,d),b=o.b==null?Math.min(0.035,m*0.22):o.b,X=w/2,Y=h/2,Z=d/2,t=o.t==null?1:o.t,g=o.g||(w>=h&&w>=d?'x':h>=d?'y':'z');
    const la=o.k&&o.k!=='wood'&&o.k!=='board'?null:g==='x'?null:g==='y'?v=>[v[1],v[0],v[2]]:v=>[v[2],v[1],v[0]];const P=(a,e,f)=>{const s=1+(t-1)*(e/h+0.5);return[a*s,e,f*s];},C=[0,0,0];const F=(V,s)=>this.face(V.map(v=>P(v[0],v[1],v[2])),M,C,col,kw,la,s);
    if(b<=0){[[1,0,0],[0,1,0],[0,0,1]].forEach((q,i)=>[-1,1].forEach(s=>{if(o.nb&&i===1&&s<0)return;F(i===0?[[s*X,-Y,-Z],[s*X,Y,-Z],[s*X,Y,Z],[s*X,-Y,Z]]:i===1?[[-X,s*Y,-Z],[X,s*Y,-Z],[X,s*Y,Z],[-X,s*Y,Z]]:[[-X,-Y,s*Z],[X,-Y,s*Z],[X,Y,s*Z],[-X,Y,s*Z]]);}));return this;}
    const x1=X-b,y1=Y-b,z1=Z-b;for(const s of[-1,1]){F([[s*X,-y1,-z1],[s*X,y1,-z1],[s*X,y1,z1],[s*X,-y1,z1]]);if(!(o.nb&&s<0))F([[-x1,s*Y,-z1],[x1,s*Y,-z1],[x1,s*Y,z1],[-x1,s*Y,z1]]);F([[-x1,-y1,s*Z],[x1,-y1,s*Z],[x1,y1,s*Z],[-x1,y1,s*Z]]);}
    const E=1.16;for(const s of[-1,1])for(const q of[-1,1]){if(!(o.nb&&s<0)){F([[-x1,s*Y,q*z1],[x1,s*Y,q*z1],[x1,s*y1,q*Z],[-x1,s*y1,q*Z]],E);F([[q*x1,s*Y,-z1],[q*x1,s*Y,z1],[q*X,s*y1,z1],[q*X,s*y1,-z1]],E);}F([[s*X,-y1,q*z1],[s*X,y1,q*z1],[s*x1,y1,q*Z],[s*x1,-y1,q*Z]],E);
      for(const e of[-1,1])if(!(o.nb&&e<0))F([[s*x1,e*Y,q*z1],[s*X,e*y1,q*z1],[s*x1,e*y1,q*Z]],E);}return this;}
  /* 丸太・柱・つぼ（横から 見た 形を [半径,高さ] で 並べる） */
  lathe(pf,n,x,y,z,o){o=o||{};const M=PK.mul(this.M,PK.trs(x,y,z,o.rx||0,o.ry||0,o.rz||0,1)),col=this.col(o),kw=this.kw(o),wd=!o.k||o.k==='wood'||o.k==='board';const L=wd?v=>[v[1],Math.atan2(v[2],v[0])*0.18,Math.hypot(v[0],v[2])*0.3]:null;const at=(i,q)=>{const a=(i+(o.tw?q*o.tw:0))/n*6.28318;return[Math.cos(a)*pf[q][0],pf[q][1],Math.sin(a)*pf[q][0]];};
    for(let q=0;q<pf.length-1;q++){const mid=(pf[q][1]+pf[q+1][1])/2,sh=o.sh?o.sh[q]:1,cc=o.cs&&o.cs[q]!=null?pkCol(o.cs[q]):col;for(let i=0;i<n;i++){const V=[at(i,q),at(i+1,q)];if(pf[q+1][0]>1e-4)V.push(at(i+1,q+1));V.push(at(i,q+1));if(pf[q][0]<=1e-4)V.splice(1,1);
        const rin=o.in&&o.in.includes(q);const a=(i+0.5)/n*6.28318,R=Math.max(pf[q][0],pf[q+1][0]);const cen=rin?[Math.cos(a)*R*3,mid,Math.sin(a)*R*3]:Math.abs(pf[q][1]-pf[q+1][1])<1e-4?[0,mid+(pf[q+1][0]<pf[q][0]?-1:1),0]:[0,mid+((pf[q+1][0]-pf[q][0])/(pf[q+1][1]-pf[q][1]))*R*0.98,0];
        this.face(V,M,cen,cc,kw,L,sh);}}
    if(!o.open){const e=pf.length-1;if(pf[e][0]>1e-4)this.face(Array.from({length:n},(_,i)=>at(i,e)),M,[0,pf[e][1]-1,0],col,kw,null,1.12);if(pf[0][0]>1e-4&&o.bot)this.face(Array.from({length:n},(_,i)=>at(i,0)),M,[0,pf[0][1]+1,0],col,kw,null,0.9);}return this;}
  cyl(rt,rb,h,n,x,y,z,o){o=o||{};const b=o.b==null?Math.min(0.03,rt*0.2):o.b;const pf=b>0?[[rb,-h/2],[rt,h/2-b],[rt-b,h/2]]:[[rb,-h/2],[rt,h/2]];return this.lathe(pf,n||8,x,y,z,Object.assign({bot:!!(o.rx||o.rz)},o));}
  /* 2点を むすぶ 棒 */
  bar(a,b,r,n,o){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1e-3;const ry=Math.atan2(d[0],d[2]),rx=Math.acos(Math.max(-1,Math.min(1,d[1]/L)));this.push((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,ry);this.push(0,0,0,0,rx);this.cyl(o&&o.r2!=null?o.r2:r,r,L,n||6,0,0,0,Object.assign({b:0,bot:true},o||{}));this.pop();return this.pop();}
  /* 岩：ごつごつした かたまり。下は 平らに して 地面に しずめる */
  rock(sx,sy,sz,x,y,z,o){o=Object.assign({k:'stone',c:0x8d8a80},o||{});const M=PK.mul(this.M,PK.trs(x,y,z,o.rx||0,o.ry==null?this.r(0,6.28):o.ry,o.rz||0,1)),col=this.col(o),kw=this.kw(o),H={};const cut=[];for(let i=0;i<7;i++){const a=this.r(0,6.28),e=this.r(-0.4,1),q=Math.sqrt(Math.max(0,1-e*e));cut.push([Math.cos(a)*q,e,Math.sin(a)*q,this.r(0.62,0.92)]);}
    const D=v=>{const key=v[0].toFixed(3)+v[1].toFixed(3)+v[2].toFixed(3);if(H[key])return H[key];let k=this.r(0.93,1.06);let p=[v[0]*k,v[1]*k,v[2]*k];for(const c of cut){const e=p[0]*c[0]+p[1]*c[1]+p[2]*c[2]-c[3];if(e>0)p=[p[0]-c[0]*e,p[1]-c[1]*e,p[2]-c[2]*e];}if(o.flat!==false&&p[1]<-0.45)p[1]=-0.45;return H[key]=[p[0]*sx,p[1]*sy,p[2]*sz];};
    LF_ICO.forEach(t=>{const V=t.map(D);if(o.flat!==false&&V.every(v=>v[1]<=-0.449*sy))return;this.face(V,M,[0,0,0],col,kw,null,1);});return this;}
  ball(r,x,y,z,o){o=o||{};const M=PK.mul(this.M,PK.trs(x,y,z,o.rx||0,o.ry||0,o.rz||0,1)),col=this.col(o),kw=this.kw(o),s=o.s||[1,1,1];(o.lo?LF_LOW:LF_ICO).forEach(t=>this.face(t.map(v=>[v[0]*r*s[0],v[1]*r*s[1],v[2]*r*s[2]]),M,[0,0,0],col,kw,null,1));return this;}
  /* 葉 1まい（まん中が 折れた ひし形）。dir＝のびる 向き */
  leaf(x,y,z,yaw,pit,L,W,o){o=Object.assign({k:'leaf',c:0x4f8f3a,j:0.2},o||{});const col=this.col(o),kw=this.kw(o),M=PK.mul(this.M,PK.trs(x,y,z,0,yaw,0,1)),c=Math.cos(pit),s=Math.sin(pit);const p=(l,w,u)=>[w,l*s+u*c,l*c-u*s];const A=p(0,0,0),B1=p(L*0.45,W/2,L*0.06),B2=p(L*0.45,-W/2,L*0.06),C=p(L*0.5,0,-L*0.03),E=p(L,0,-L*0.10);
    for(const q of[[A,B1,C],[A,C,B2],[B1,E,C],[C,E,B2]]){this.face(q,M,p(L*0.5,0,-L*3),col,kw,null,1);}return this;}
  /* 花：くき・葉・5まいの 花びら */
  flower(x,y,z,h,r,c,o){o=o||{};const lx=this.r(-0.05,0.05),lz=this.r(-0.05,0.05),X=x+lx,Z=z+lz,g=o.g||0x4c8a34;this.bar([x,y,z],[X,y+h,Z],0.010,3,{k:'leaf',c:g});const a0=this.r(0,6.28);for(let i=0;i<(o.lv==null?2:o.lv);i++)this.leaf(x,y+h*0.15,z,a0+i*2.6,0.75,h*0.62,0.07,{c:g});
    const col=this.col({c,j:0.10}),kw=this.kw({k:'cloth'}),M=PK.mul(this.M,PK.trs(X,y+h,Z,this.r(-0.35,0.35),a0,this.r(-0.35,0.35),1)),n=5;for(let i=0;i<n;i++){const a=i/n*6.283,b=6.283/n*0.46;this.face([[0,0,0],[Math.cos(a+b)*r*0.62,r*0.25,Math.sin(a+b)*r*0.62],[Math.cos(a)*r,r*0.34,Math.sin(a)*r],[Math.cos(a-b)*r*0.62,r*0.25,Math.sin(a-b)*r*0.62]],M,[0,-5,0],col,kw,null,i%2?1:0.93);}
    this.ball(r*0.26,X,y+h+r*0.16,Z,{c:0xf0c040,k:'cloth',lo:1});return this;}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('pkA',new THREE.Float32BufferAttribute(this.a,4));this.p=this.n=this.c=this.a=null;return g;}
  mesh(par,x,y,z,ry,mat){const m=mk(this.geo(),mat||PROPM,x||0,y||0,z||0,par,true);m.rotation.y=ry||0;return m;}
}
const LF_LOW=(()=>{const o=[],P=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];[[2,0,4],[2,4,1],[2,1,5],[2,5,0],[3,4,0],[3,1,4],[3,5,1],[3,0,5]].forEach(f=>o.push(f.map(i=>P[i])));return o;})();
/* 同じ 形は 使い回す（key ごとに 1回だけ 作る） */
const PK_GEO={};function pkGeo(key,fn,seed){if(!PK_GEO[key]){const K=new PK(seed||(key.split('').reduce((a,c)=>(a*31+c.charCodeAt(0))%99991,7)+1));fn(K);PK_GEO[key]=K.geo();PK_GEO[key].pkKeep=1;}return PK_GEO[key];}
function pkPut(par,key,fn,x,y,z,ry,s){const m=mk(pkGeo(key,fn),PROPM,x,y,z,par,true);m.rotation.y=ry||0;if(s)m.scale.setScalar(s);return m;}
const pkHash=(a,b)=>{const v=Math.sin(a*12.9898+(b||0)*78.233)*43758.5453;return v-Math.floor(v);};
/* 色を 少し 落ちつかせる（s：あざやかさ、l：明るさ） */
function pkTone(hex,s,l){const c=new THREE.Color(hex),h={};if(!c.getHSL)return hex;c.getHSL(h);if(h.h==null)return hex;return new THREE.Color().setHSL(h.h,Math.min(1,h.s*s),Math.max(0,Math.min(1,h.l*l))).getHex();}

/* ---------- いままでの 箱・丸・岩を 自動で 作りこみに 変える（M() で 作った、模様の ない 物だけ） ----------
   材質は 色から 決める：茶色＝木、灰色＝石、金属の 指定＝金属、ほか＝ぬった物。箱は 角を 落とし、12面体の 岩は ごつごつした 岩に かえる */
function pkKindOf(m){const c=m.color.clone?m.color.clone():m.color;if(!c.getHSL)return 'paint';if(c.convertLinearToSRGB)c.convertLinearToSRGB();const h={};c.getHSL(h);if(h.h==null)return 'paint';if(m.metalness>=0.3)return h.h>0.07&&h.h<0.18&&h.s>0.3?'gold':'metal';if(h.h>0.035&&h.h<0.125&&h.s>0.18&&h.l<0.64)return 'wood';if(h.s<0.20&&h.l>0.20&&h.l<0.82)return 'stone';if(m.pkWall||(h.s<0.45&&h.l>=0.82&&PK_DIRT.value.w>0))return 'plaster';return 'paint';}
function pkGeoAttr(geo,kind,seed,ax){const p=geo.attributes&&geo.attributes.position;if(!p||!p.count||!p.array)return false;const n=p.count,a=new Float32Array(n*4),kw=PKM[kind]+seed*0.97;for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(kind==='wood'&&ax==='y'){a[i*4]=y;a[i*4+1]=x;a[i*4+2]=z;}else if(kind==='wood'&&ax==='z'){a[i*4]=z;a[i*4+1]=y;a[i*4+2]=x;}else{a[i*4]=x;a[i*4+1]=y;a[i*4+2]=z;}a[i*4+3]=kw;}geo.setAttribute('pkA',new THREE.BufferAttribute(a,4));return true;}
function pkUpgrade(root,skip){const list=[];const walk=o=>{if(skip&&skip.has(o))return;if(o.isMesh&&(!o.isInstancedMesh||(o.geometry&&o.geometry.type==='DodecahedronGeometry')))list.push(o);(o.children||[]).forEach(walk);};walk(root);let sd=11;
  for(const o of list){const m=o.material,g=o.geometry;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial||m===PROPM||m.transparent||m.vertexColors||m.lkRim||!g||!g.type||(m.emissive&&m.emissiveIntensity>0.35&&m.emissive.r+m.emissive.g+m.emissive.b>0.05))continue;if(!m.pkOn&&Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'))continue;
    const gp=g.parameters||{},kind=m.pkOn||(m.map?(g.type==='BoxGeometry'||g.type==='CylinderGeometry'?'map':'floor'):pkKindOf(m));if(m.map&&!/^(Plane|Box|Cylinder|Circle)Geometry$/.test(g.type))continue;if(m.map&&g.type==='PlaneGeometry'&&Math.min(gp.width,gp.height)<4)continue;sd=(sd*16807)%2147483647;const seed=(sd%997)/997;let ng=null,ax='x';
    if(g.type==='BoxGeometry'&&!m.map){const w=gp.width,h=gp.height,d=gp.depth,mn=Math.min(w,h,d),mx=Math.max(w,h,d);ax=w>=h&&w>=d?'x':h>=d?'y':'z';if(mn>=0.05&&mx<9){const K=new PK(sd%9973+1);K.box(w,h,d,0,0,0,{k:kind,c:0xffffff,j:0,b:Math.min(0.045,mn*0.18)});ng=K.geo();ng.deleteAttribute&&ng.deleteAttribute('color');}}
    else if(g.type==='DodecahedronGeometry'&&kind!=='paint'){const K=new PK(sd%9973+1),r=gp.radius||1;K.rock(r*1.05,r*1.0,r*1.05,0,0,0,{k:'stone',c:0xffffff,j:0,ry:0,flat:false});ng=K.geo();ng.deleteAttribute&&ng.deleteAttribute('color');}
    else if(/^(Cylinder|Cone)Geometry$/.test(g.type)){ax='y';}
    if(ng){ng.type='PK';if(o.isInstancedMesh)ng.boundingSphere=g.boundingSphere;o.geometry=ng;}else if(!g.attributes||!g.attributes.pkA){if(!pkGeoAttr(g,g.type==='SphereGeometry'&&kind!=='wood'?(kind==='stone'?'paint':kind):kind,seed,ax))continue;}
    if(!m.pkOn){m.pkOn=kind;pkShader(m,'geo',pkVP,pkVM,'varying vec4 pkV;\n',pkCall);m.needsUpdate=true;}}}
/* マップごとの コケ・雪・よごれの 色 */
function pkMapLook(mp){PK_NIGHT.value=mp.night||0;const T=PK_TOP.value,D=PK_DIRT.value,n=G.mapName||'',a=mp.area||'';T.set(0.10,0.17,0.045,0.8);D.set(0.13,0.10,0.055,0.75);PK_RUST.value=mp.interior?0.10:TOWNS[a]||mp.zones?0.12:/^(cave|kamoRuins|bt|hz)/.test(n)?0.9:0.35;if(mp.city){PK_RUST.value=0;T.set(0,0,0,0);D.set(0.20,0.19,0.18,0.30);if(mp.city.moss)T.set(0.10,0.17,0.045,mp.city.moss);return;}if(n==='suiC'){T.set(0,0,0,0);D.set(0.09,0.06,0.055,0.7);return;}if(/^(hazama|hz[34]|tw)/.test(n)){T.set(0,0,0,0);D.set(0.10,0.09,0.14,0.35);return;}if(mp.interior){T.w=0;D.w=0;return;}
  if(/kamoSea|kamoRuins/.test(n)){T.set(0.04,0.20,0.15,0.9);D.set(0.10,0.14,0.13,0.6);}else if(/fuji2/.test(n)||/さんちょう/.test(a)){T.set(0.78,0.84,0.92,2);D.set(0.72,0.78,0.86,0.7);}else if(/fuji1/.test(n)){T.set(0.10,0.085,0.08,0.7);D.set(0.07,0.05,0.045,0.8);}else if(/^cave$/.test(n)){T.set(0.05,0.09,0.09,0.5);D.set(0.05,0.045,0.06,0.6);}else if(/tower|Roof/.test(n)){T.w=0;D.w=0.3;}else if(/beach|cove|sea5/i.test(n)){T.set(0.10,0.17,0.045,0.35);D.set(0.42,0.33,0.19,0.8);}}
/* まとめて 描く 岩（chunkInst）：12面体を ごつごつした 岩に */
function pkRockInst(geo,mat){if(!mat.isMeshStandardMaterial||mat.transparent||mat.vertexColors||(!mat.pkOn&&Object.prototype.hasOwnProperty.call(mat,'customProgramCacheKey')))return geo;const r=(geo.parameters&&geo.parameters.radius)||1,K=new PK(Math.round(r*77)+31);K.rock(r*1.08,r*1.05,r*1.08,0,0,0,{k:'stone',c:0xffffff,j:0,ry:0,flat:false});const g=K.geo();if(g.deleteAttribute)g.deleteAttribute('color');if(!mat.pkOn){mat.pkOn='stone';pkShader(mat,'geo',pkVP,pkVM,'varying vec4 pkV;\n',pkCall);mat.needsUpdate=true;}return g;}
