// trees：葉の 茂った 木（2026-12-23）。gfx.js の あと、world.js の 前に 読む
// 木は 「幹（枝わかれ）」と「葉」の 2つの 形。葉は、暗い 芯（丸い かたまり）の 上に、葉の房の 板を 何十枚も 重ねる。
// 板の 光の 当たりかたは 樹冠の 丸みに 合わせてある（板ごとに ばらばらに 光らない）。遠い木は 板を へらして 軽くする（leafLod）
const LF_RND=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
/* ---------- 葉の房の 絵（2×2：広葉 3しゅるい・針葉 1） ---------- */
const LF_TEX=(()=>{const N=512,H=N/2,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),rn=LF_RND(91),rr=(a,b)=>a+rn()*(b-a);
  const leaf=(x,y,a,L,w,v)=>{g.save();g.translate(x,y);g.rotate(a);const hue=88+rr(-14,12);g.fillStyle='hsl('+hue+',42%,'+v+'%)';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*0.38,-w,L,0);g.quadraticCurveTo(L*0.38,w,0,0);g.fill();
    g.fillStyle='hsla('+hue+',30%,'+(v-13)+'%,.75)';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*0.38,w,L,0);g.lineTo(0,0);g.fill();g.restore();};
  for(let q=0;q<3;q++){g.save();g.beginPath();g.rect((q%2)*H,(q>>1)*H,H,H);g.clip();const cx=(q%2+0.5)*H,cy=((q>>1)+0.5)*H,n=[74,60,84][q];
    for(let i=0;i<n;i++){const k=1-i/n,a=rr(0,6.283),d=Math.sqrt(rn())*H*0.31,L=H*rr(0.17,0.24)*[1,1.12,0.88][q];leaf(cx+Math.cos(a)*d-Math.cos(a)*L*0.25,cy+Math.sin(a)*d-Math.sin(a)*L*0.25,a+rr(-1.5,1.5),L,L*[0.36,0.30,0.42][q],50+(1-k)*26+rr(-6,6));}g.restore();}
  {g.save();g.beginPath();g.rect(H,H,H,H);g.clip();const cx=H*1.5,cy=H*1.5;for(let i=0;i<13;i++){const a=i/13*6.283+rr(-0.12,0.12),L=H*rr(0.36,0.46);for(let j=0;j<15;j++){const t=j/15,x=cx+Math.cos(a)*L*t,y=cy+Math.sin(a)*L*t;[-1,1].forEach(s=>leaf(x,y,a+s*rr(0.45,0.8),H*0.105*(1.15-t*0.6),H*0.017,54+t*24+rr(-6,6)));}}g.restore();}
  /* すきまの 色を 葉の 色に そろえる（ふちが 黒く ならない） */
  const im=g.getImageData(0,0,N,N),d=new Uint8Array(im.data.buffer?im.data.buffer.slice(0):N*N*4);for(let i=0;i<d.length;i+=4)if(d[i+3]<200){d[i]=150;d[i+1]=176;d[i+2]=118;}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;})();
/* ---------- 材質 ---------- */
function leafMat(c,o){const m=M(c,Object.assign({map:LF_TEX,vertexColors:true,flatShading:false,roughness:0.95,side:THREE.DoubleSide},o||{}));const fade=!!m.transparent;m.alphaToCoverage=!fade;m.lkKey='lf'+(fade?'f':'');
  m.lkPrev=s=>{s.uniforms.lfT=gUni.time;s.vertexShader='uniform float lfT;attribute float lfP;varying float lfV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
lfV=lfP;{vec3 o=vec3(0.);
#ifdef USE_INSTANCING
o=instanceMatrix[3].xyz;
#endif
float w=o.x*.21+o.z*.17,hh=max(position.y-.8,0.);transformed.x+=sin(lfT*1.1+w)*.014*hh;
if(lfP>0.){float a=lfT*(1.6+lfP)+lfP*41.+w;transformed+=vec3(sin(a),cos(a*.8)*.6,sin(a*.7+1.))*.030;}}`);
   s.fragmentShader='varying float lfV;\n'+s.fragmentShader.replace('#include <map_fragment>',`if(lfV>0.){vec4 tx=mapTexelToLinear(texture2D(map,vUv));float e=clamp((tx.a-.42)/max(fwidth(tx.a),.08)+.5,0.,1.);if(e<.3)discard;diffuseColor.rgb*=tx.rgb*1.9;${fade?'':'diffuseColor.a*=e;'}}`)
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');};
  lkFx(m,'leaf');m.userData.leafy=1;return m;}
const leafM=leafMat(0xffffff),leafMC=leafMs.map(m=>leafMat(m.color.clone()));
const leafDepthM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LF_TEX,alphaTest:0.4,side:THREE.DoubleSide});
/* 遠い木は 板を 半分・3分の1 に（形の 芯が あるので すけない） */
const lfV3=new THREE.Vector3();
function leafLod(r,s,c,geo){const u=geo.userData;if(!u||!u.core)return;lfV3.setFromMatrixPosition(this.matrixWorld);const d=lfV3.distanceTo(c.position),low=typeof SET!=='undefined'&&SET.gfx==='low';lfRange(geo,(this.userData.far?0.4:d<24?1:d<36?0.62:0.36)*(low?0.5:1));}
function lfRange(geo,k){const u=geo.userData;geo.setDrawRange(0,u.core+Math.ceil((u.all-u.core)/6*k)*6);}
/* 描いたあとは 板を へらしておく：つぎの コマの はじめに 描く 影の 分を 軽くする */
function leafAfter(r,s,c,geo){if(geo.userData&&geo.userData.core)lfRange(geo,0.35);}
function leafSetup(o,cast){o.onBeforeRender=leafLod;o.onAfterRender=leafAfter;if(o.geometry.userData&&o.geometry.userData.core)lfRange(o.geometry,0.35);if(cast!==false)o.customDepthMaterial=leafDepthM;return o;}
function leafMk(geo,mat,x,y,z,par,cast){return leafSetup(mk(geo,mat,x,y,z,par,cast),cast);}
/* ---------- 形づくり ---------- */
const LF_ICO=(()=>{const t=(1+Math.sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(a=>{const l=Math.hypot(...a);return a.map(x=>x/l);}),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const o=[],mid=(a,b)=>{const m=[a[0]+b[0],a[1]+b[1],a[2]+b[2]],l=Math.hypot(...m);return m.map(x=>x/l);};f.forEach(([a,b,c])=>{const A=v[a],Bq=v[b],C=v[c],ab=mid(A,Bq),bc=mid(Bq,C),ca=mid(C,A);o.push([A,ab,ca],[ab,Bq,bc],[ca,bc,C],[ab,bc,ca]);});return o;})();
/* pts: 板の 場所 [x,y,z, 外むき nx,ny,nz]、tris: 芯の 三角形 [[p,p,p],[n,n,n]]、o:{size,tile,cy(樹冠の 中心),y0,y1,rim} */
function leafGeo(tris,pts,o){const rn=LF_RND(o.seed||7),P=[],Nn=[],U=[],C=[],W=[],Ix=[];const H=Math.max(0.1,o.y1-o.y0),nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
  const mid=[o.cx||0,o.cy,o.cz||0],rad=o.rad;
  const shade=(p,k)=>{const h=Math.max(0,Math.min(1,(p[1]-o.y0)/H)),d=Math.min(1,Math.hypot(p[0]-mid[0],(p[1]-mid[1])*0.8,p[2]-mid[2])/rad);return k*(0.62+0.30*h+0.26*d*d);};
  tris.forEach(([a,n])=>a.forEach((p,i)=>{Ix.push(P.length/3);P.push(...p);Nn.push(...n[i]);U.push(o.tile===3?0.75:0.25,o.tile===3?0.75:0.25);const s=shade(p,0.56);C.push(s*1.05,s,s*0.7);W.push(0);}));const core=Ix.length;
  /* 順番を まぜる：とちゅうまで 描いても かたよらない */for(let i=pts.length-1;i>0;i--){const j=rn()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]];}
  pts.forEach(q=>{const p=q.slice(0,3),n=q.slice(3,6),s=(q[6]||1)*o.size*(0.82+rn()*0.4)/2,tl=o.tile!=null?o.tile:(rn()*3|0);
    const f=nz(n.map(x=>x+(rn()-0.5)*(o.tilt==null?1.5:o.tilt)));let u=nz([f[1]-f[2]*0.3+0.01,f[2]-f[0],f[0]*0.3-f[1]*0.2+0.02]);const dt=u[0]*f[0]+u[1]*f[1]+u[2]*f[2];u=nz(u.map((x,i)=>x-f[i]*dt));const v=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];
    const a=rn()*6.283,ca=Math.cos(a),sa=Math.sin(a),e=u.map((x,i)=>x*ca+v[i]*sa),g=u.map((x,i)=>-x*sa+v[i]*ca);const N0=nz(p.map((x,i)=>(x-mid[i])/rad*0.8+n[i]*0.7)),b=P.length/3,k=0.86+rn()*0.28,yl=0.96+rn()*0.14,ph=0.05+rn()*0.95;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>{const w=p.map((x,t)=>x+e[t]*i*s+g[t]*j*s);P.push(...w);Nn.push(...nz(N0.map((x,t)=>x+(w[t]-p[t])/rad*0.6)));U.push(((tl%2)+(i+1)/2*0.98+0.01)/2,((tl>>1)+(j+1)/2*0.98+0.01)/2);const c=shade(w,k);C.push(c*yl,c,c*0.92);W.push(ph);});Ix.push(b,b+1,b+2,b,b+2,b+3);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('lfP',new THREE.Float32BufferAttribute(W,1));g.setIndex(Ix);g.userData={core,all:Ix.length};return g;}
/* 丸い かたまり [x,y,z,半径] の あつまりから。den：板の こさ */
function leafBlobs(bl,o){if(o&&o.xz)bl=bl.map(b=>[b[0]*o.xz,b[1],b[2]*o.xz,b[3]*(1+o.xz)/2]);o=Object.assign({den:4.3,size:1.15,seed:7},o||{});const rn=LF_RND(o.seed+13),tris=[],pts=[];let y0=9e9,y1=-9e9,sx=0,sy=0,sz=0,sw=0;bl.forEach(([x,y,z,r])=>{y0=Math.min(y0,y-r);y1=Math.max(y1,y+r);const w=r*r*r;sx+=x*w;sy+=y*w;sz+=z*w;sw+=w;});
  const c=[sx/sw,sy/sw,sz/sw],rad=Math.max(...bl.map(([x,y,z,r])=>Math.hypot(x-c[0],y-c[1],z-c[2])+r));
  bl.forEach(([x,y,z,r],bi)=>{LF_ICO.forEach(t=>{const p=t.map(n=>[x+n[0]*r*0.74,y+n[1]*r*0.68,z+n[2]*r*0.74]);if(o.floor!=null)p.forEach(a=>a[1]=Math.max(a[1],o.floor));tris.push([p,t]);});
    const n=Math.round(r*r*4*Math.PI*o.den/(o.size*o.size)*0.62);for(let i=0;i<n;i++){const v=1-2*(i+0.5)/n,a=i*2.39996+bi*1.7,q=Math.sqrt(1-v*v),d=[Math.cos(a)*q,v,Math.sin(a)*q];const k=0.92+rn()*0.14,p=[x+d[0]*r*k,y+d[1]*r*k*0.95,z+d[2]*r*k];if(o.floor!=null&&p[1]<o.floor)continue;if(bl.some(([X,Y,Z,R0],j)=>j!==bi&&Math.hypot(p[0]-X,p[1]-Y,p[2]-Z)<R0*0.80))continue;pts.push([...p,...d]);}});
  return leafGeo(tris,pts,Object.assign(o,{y0,y1,cx:c[0],cy:c[1],cz:c[2],rad}));}
/* すでに ある 葉の 形（.glb）に 葉の房を かぶせる */
function leafWrap(geo,o){o=Object.assign({den:5.4,size:1.25,max:170,seed:5},o||{});const g=geo.index?geo.toNonIndexed():geo,a=g.attributes.position,n=a.count/3|0,rn=LF_RND(o.seed+3),T=[],ar=[];let S=0,y0=9e9,y1=-9e9,c=[0,0,0];
  for(let i=0;i<n;i++){const p=[0,1,2].map(j=>[a.getX(i*3+j),a.getY(i*3+j),a.getZ(i*3+j)]),u=p[1].map((x,k)=>x-p[0][k]),v=p[2].map((x,k)=>x-p[0][k]);const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...w);if(l<1e-7)continue;T.push([p,w.map(x=>x/l)]);S+=l/2;ar.push(S);p.forEach(q=>{y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});}
  T.forEach(([p],i)=>{const w=(ar[i]-(i?ar[i-1]:0))/S;[0,1,2].forEach(k=>c[k]+=(p[0][k]+p[1][k]+p[2][k])/3*w);});let rad=0.1;T.forEach(([p])=>p.forEach(q=>rad=Math.max(rad,Math.hypot(...q.map((x,k)=>x-c[k])))));
  const m=Math.min(o.max,Math.round(S*o.den/(o.size*o.size)*0.6)),pts=[];for(let i=0;i<m;i++){const s=(i+rn())/m*S;let k=ar.findIndex(x=>x>=s);if(k<0)k=T.length-1;const [p,nn]=T[k];let x=rn(),y=rn();if(x+y>1){x=1-x;y=1-y;}pts.push([...[0,1,2].map(t=>p[0][t]+(p[1][t]-p[0][t])*x+(p[2][t]-p[0][t])*y+nn[t]*0.03),...nn]);}
  return leafGeo(T.map(([p,nn])=>{const q=p.map(a=>a.map((x,k)=>c[k]+(x-c[k])*0.86));return [q,q.map(a=>{const d=a.map((x,k)=>(x-c[k])/rad+nn[k]*0.5),l=Math.hypot(...d)||1;return d.map(x=>x/l);})];}),pts,Object.assign(o,{y0,y1,cx:c[0],cy:c[1],cz:c[2],rad}));}
/* 針葉樹：段に なった すそひろがり */
function leafPine(o){o=Object.assign({size:0.95,seed:31},o||{});const rn=LF_RND(o.seed),tris=[],pts=[];[[1.0,1.55,1.5],[1.9,1.25,1.4],[2.8,0.95,1.3],[3.65,0.64,1.35]].forEach(([y,r,h],k)=>{const n=9,tp=[0,y+h*0.92,0];for(let i=0;i<n;i++){const A=[i,i+1].map(j=>{const a=j/n*6.283+k*0.4;return [Math.cos(a)*r*0.80,y+0.08,Math.sin(a)*r*0.80];}),nn=A.map(p=>{const l=Math.hypot(p[0],p[2]);return [p[0]/l*0.85,0.5,p[2]/l*0.85];});tris.push([[tp,A[1],A[0]],[[0,1,0],nn[1],nn[0]]]);tris.push([[[0,y+0.25,0],A[0],A[1]],[[0,-1,0],[0,-1,0],[0,-1,0]]]);}
    [[1.0,0.02],[0.62,0.40],[0.30,0.74]].forEach(([q,u],j)=>{const m=Math.max(3,Math.round(r*q*7.2));for(let i=0;i<m;i++){const a=(i+rn()*0.5+j*0.5)/m*6.283;pts.push([Math.cos(a)*r*q*0.92,y+h*u*0.92+0.02,Math.sin(a)*r*q*0.92,Math.cos(a)*0.55,0.80,Math.sin(a)*0.55,0.75+0.35*q]);}});});
  pts.push([0,4.85,0,0.3,0.6,0.2,0.6],[0,4.95,0,-0.3,0.5,-0.4,0.5]);return leafGeo(tris,pts,Object.assign(o,{tile:3,tilt:0.55,y0:0.9,y1:5,cy:2.4,rad:1.9}));}
/* 幹：[x,y,z,太さ] を つないだ 管を まとめる */
function trunkGeo(paths,seg){const P=[],n=seg||7;paths.forEach(pa=>{const ring=pa.map(([x,y,z,r],i)=>{const a=pa[Math.max(0,i-1)],b=pa[Math.min(pa.length-1,i+1)],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new THREE.Vector3(1,0,0.01).cross(d).normalize(),v=d.clone().cross(u);return [...Array(n)].map((_,k)=>{const q=k/n*6.283,c=Math.cos(q)*r,s=Math.sin(q)*r;return [x+u.x*c+v.x*s,y+u.y*c+v.y*s,z+u.z*c+v.z*s];});});
    for(let i=0;i<ring.length-1;i++)for(let k=0;k<n;k++){const a=ring[i][k],b=ring[i][(k+1)%n],c=ring[i+1][(k+1)%n],d=ring[i+1][k];P.push(...a,...b,...c,...a,...c,...d);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();return g;}
/* ---------- 木の しゅるい（高さ 約5・はば 約3.4。前の 木と 同じ 大きさ） ---------- */
const TREE_KINDS=[
  {n:'まるい木',trunk:trunkGeo([[[0,-0.1,0,0.46],[0,0.18,0,0.32],[0.05,0.9,0.02,0.25],[0,1.7,0,0.21],[0.02,2.6,0,0.14]],[[0.03,1.15,0.02,0.15],[0.42,1.65,0.2,0.11],[0.75,2.2,0.35,0.07]],[[0.02,1.3,0,0.14],[-0.4,1.8,-0.16,0.10],[-0.72,2.3,-0.25,0.06]]]),
   leaf:leafBlobs([[0,2.75,0,1.25],[0.72,2.45,0.40,0.90],[-0.76,2.55,-0.18,0.92],[0.05,2.40,-0.78,0.85],[-0.2,2.35,0.72,0.82],[0.12,3.72,0.05,1.02],[-0.35,3.35,0.3,0.8]],{seed:7,xz:0.84})},
  {n:'せの高い木',trunk:trunkGeo([[[0,-0.1,0,0.42],[0,0.2,0,0.28],[-0.04,1.0,0.03,0.22],[0.02,2.0,0,0.17],[0,3.2,0,0.10]],[[0,1.3,0,0.12],[0.3,1.75,-0.2,0.08],[0.5,2.2,-0.3,0.05]]]),
   leaf:leafBlobs([[0,2.15,0,0.98],[0.36,2.75,0.25,0.88],[-0.38,2.95,-0.2,0.88],[0.05,3.6,0.05,0.88],[-0.05,4.35,0,0.62]],{seed:19,size:1.0})},
  {n:'もみの木',trunk:trunkGeo([[[0,-0.1,0,0.38],[0,0.2,0,0.26],[0,1.3,0,0.2],[0,3.4,0,0.09]]]),leaf:leafPine()}];
const BUSH_GEO=leafBlobs([[0,0.32,0,0.62],[0.42,0.25,0.15,0.42],[-0.4,0.27,-0.12,0.45],[0.02,0.25,-0.4,0.4],[0.05,0.24,0.42,0.4]],{seed:41,size:0.70,den:4.8,floor:0.02});
/* 場所から 決まる しゅるい（毎回 同じ）。pine：もみの木の わりあい */
function treeKindAt(x,z,pine){const h=Math.sin(x*41.3+z*17.7)*9137.31,k=h-Math.floor(h);return k<(pine||0)?2:(k*7.31)%1<0.62?0:1;}
function makeTree(s,kind){const g=new THREE.Group(),K=TREE_KINDS[kind==null?(Math.random()<0.62?0:1):kind];mk(K.trunk,trunkM,0,0,0,g);leafMk(K.leaf,leafMC[Math.floor(Math.random()*4)],0,0,0,g);g.scale.setScalar(s);g.rotation.y=Math.random()*6.283;return g;}
/* ---------- ヤシの 葉：弓なりの 軸に 細い 葉が ならぶ（長さ 1・根もとが 原点・+z へ のびる） ---------- */
const PALM_FROND=(()=>{const P=[],C=[],n=13,at=t=>[0,0.30*Math.sin(t*2.2)-0.62*t*t*t-0.05*t,t*0.95];const tri=(a,b,c,k)=>{P.push(...a,...b,...c);[0,1,2].forEach(i=>{const s=k*(i===2?1.15:0.8);C.push(s,s,s*0.9);});};
  for(let i=0;i<n;i++){const t=(i+0.6)/n,u=(i+1.5)/n,a=at(t),b=at(Math.min(1.02,u)),L=0.40*Math.sin(Math.PI*Math.min(1,0.18+t*0.80))+0.05;[-1,1].forEach(s=>{const e=[s*L*0.86,(a[1]+b[1])/2-L*0.42,b[2]+L*0.42];s>0?tri(a,b,e,0.85+0.3*(i%2)):tri(b,a,e,0.85+0.3*(i%2));});}
  for(let i=0;i<8;i++){const a=at(i/8),b=at((i+1)/8),w=0.018*(1-i/9);P.push(a[0]-w,a[1]+0.01,a[2],a[0]+w,a[1]+0.01,a[2],b[0],b[1]+0.01,b[2]);C.push(1.3,1.25,0.8,1.3,1.25,0.8,1.3,1.25,0.8);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;})(),PALM_M=lkFx(M(0x4aa040,{vertexColors:true,side:THREE.DoubleSide,roughness:0.8}),'leaf'),COCO_M=M(0x6a4a2a);
function palmTop(p,x,y,z,L){for(let i=0;i<11;i++){const up=i>6,a=(up?(i-7)/4+0.1:i/7)*6.283,f=mk(PALM_FROND,PALM_M,x,y,z,p);f.rotation.order='YXZ';f.rotation.set(up?-0.55:-0.02-(i%3)*0.13,a,0);f.scale.setScalar(L*(up?0.82:1)*(1+((i*5)%3)*0.06));}for(let i=0;i<3;i++){const a=i*2.1+0.4;mk(SP(0.15,8,6),COCO_M,x+Math.cos(a)*0.17,y-0.14,z+Math.sin(a)*0.17,p);}}
/* シダ：小さな 葉の 軸を 放射状に（高さ 約1・はば 約1.6。まん中が 根もと） */
const FERN_GEO=(()=>{const P=[],C=[],a=PALM_FROND.attributes.position,c=PALM_FROND.attributes.color,n=a.count;for(let i=0;i<7;i++){const q=i/7*6.283+(i%2)*0.2,L=0.80+((i*3)%4)*0.08,cs=Math.cos(q),sn=Math.sin(q);for(let k=0;k<n;k++){const x=a.getX(k)*0.75*L,z=a.getZ(k)*L,y=a.getY(k)*L+z*0.62*(1.25-z*0.55);P.push(x*cs+z*sn,Math.max(0,y),z*cs-x*sn);C.push(c.getX(k),c.getY(k),c.getZ(k));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;})();
