// biome：地方ごとの 色と、マップの 外に 続く 世界（2026-12-24）。looks.js・trees.js・world.js・props.js の あとに 読む
// ・草・葉の 色：BIOME の g（草）・la/lb（葉。2色が まだらに まざる）。[r,g,b,強さ]。もとの 明るさに かけるので 影や むらは のこる
// ・外の 世界：マップの 歩ける 範囲の 外に、丘・山・がけ（雲海）・森を 自動で 作る。水に 面した はしは そのまま 海が 続く
// ・新しい マップを 作ったら BIOME に 1行 足す（なければ BIOME._ の 草原）
const BIOME={
 _:      {edge:'hill',h:7},
 home:   {edge:'none'},
 village:{edge:'hill',h:7,soft:1},
 route:  {edge:'hill',h:7,soft:1},
 hanasaki:{edge:'hill',h:7,soft:1,g:[0.62,1.02,0.30,0.35],la:[0.75,1.05,0.30,0.35],lb:[0.95,1.05,0.35]},
 forest: {edge:'none',soft:0},
 seseragi:{edge:'hill',h:6,g:[0.42,1.00,0.52,0.50],la:[0.40,0.95,0.48,0.55],lb:[0.62,1.05,0.42]},
 beach:  {edge:'none'},cove:{edge:'none'},sea5:{edge:'none'},
 mirai:  {edge:'hill',h:5,g:[0.60,1.05,0.42,0.45],la:[0.62,1.00,0.36,0.4],lb:[0.45,0.95,0.50]},
 miraiV: {edge:'none',g:[0.60,1.05,0.42,0.45],la:[0.62,1.00,0.36,0.4],lb:[0.45,0.95,0.50]},miraiTw:{edge:'none'},dpRoof:{edge:'none',g:[0.60,1.05,0.42,0.45],la:[0.62,1.00,0.36,0.4],lb:[0.45,0.95,0.50]},
 miraiHill:{edge:'hill',h:9,g:[0.52,0.95,0.62,0.55],la:[0.50,0.88,0.62,0.55],lb:[0.66,0.72,0.92]},
 route5: {edge:'hill',h:8,soft:1,g:[0.86,1.00,0.34,0.55],la:[0.92,0.98,0.26,0.55],lb:[1.22,0.86,0.22]},
 yunohama:{edge:'mount',h:15,pine:0.25,bamboo:0.35,g:[1.12,0.88,0.36,0.72],la:[1.75,0.52,0.16,0.88],lb:[1.62,0.95,0.20]},
 route6: {edge:'mount',h:17,pine:0.6,soft:1,g:[0.80,0.92,0.46,0.65],la:[0.62,0.86,0.42,0.6],lb:[1.30,0.86,0.26]},
 cave:   {edge:'rock',h:4.2},
 takane: {edge:'drop',cut:1,h:26,north:'mount',south:'mount',br:1,cl:0xccd8ea,pine:0.8,g:[0.66,0.98,0.66,0.60],la:[0.44,0.86,0.62,0.6],lb:[0.60,0.95,0.50]},
 route7: {edge:'mount',h:12,soft:1,pine:0.3,g:[1.02,0.92,0.36,0.70],la:[1.35,0.82,0.22,0.75],lb:[1.60,0.62,0.18]},
 oami:   {edge:'hill',h:6,g:[0.78,0.98,0.46,0.5],la:[0.80,0.98,0.34,0.5],lb:[1.10,0.92,0.28]},
 route8: {edge:'hill',h:7,g:[1.12,1.00,0.42,0.70],la:[0.96,0.98,0.32,0.6],lb:[1.22,0.98,0.30]},
 bousou: {edge:'mount',h:14,pine:0.35,g:[1.10,0.96,0.42,0.66],la:[0.80,0.90,0.34,0.6],lb:[1.36,0.72,0.24]},
 crag:   {edge:'drop',h:20,pine:0.7,north:'mount',g:[1.02,0.92,0.60,0.78],la:[0.62,0.76,0.46,0.7],lb:[0.86,0.80,0.44],cl:0xc8d4e8},
 route9: {edge:'hill',h:6,soft:1,g:[0.80,1.08,0.40,0.45],la:[3.0,0.92,1.52,1],lb:[3.1,1.55,2.05]},
 route10:{edge:'drop',cut:1,h:26,pine:0.8,g:[0.62,1.02,0.44,0.5],la:[0.44,0.86,0.58,0.6],lb:[0.66,0.92,0.52],cl:0xf4f8ff},
 route11:{edge:'hill',h:8,g:[1.48,1.12,0.30,0.72],la:[2.1,0.85,0.18,0.85],lb:[2.2,1.35,0.24]},
 stadium:{edge:'hill',h:6,g:[0.50,1.05,0.42,0.45],la:[0.52,1.0,0.36,0.4],lb:[0.72,1.05,0.36]},
 suiA:   {edge:'none',g:[0.80,0.95,1.05,0.7],la:[0.9,0.95,1.1,0.8],lb:[0.8,0.9,1.2]},
 suiB:   {edge:'none',g:[0.72,0.92,0.95,0.72],la:[0.75,0.88,1.1,0.8],lb:[0.7,1.0,1.1]},
 suiC:   {edge:'none',g:[1.1,0.78,0.40,0.8],la:[1.2,0.8,0.4,0.7],lb:[1.3,0.7,0.3]},
 isleA:  {edge:'none',g:[1.12,1.05,0.30,0.72],la:[2.1,0.62,0.95,0.92],lb:[2.4,1.3,1.6]},
 isleB:  {edge:'none',g:[0.62,0.82,1.15,0.72],la:[0.85,0.72,1.6,0.85],lb:[0.62,1.0,1.5]},
 isleC:  {edge:'none',g:[1.15,0.66,0.32,0.82],la:[1.2,0.8,0.3,0.7],lb:[1.4,0.6,0.2]},
 hazama:{edge:'none'},hz1:{edge:'none'},hz2:{edge:'none'},hz3:{edge:'none'},hz4:{edge:'none'},twFloor:{edge:'none'},
 kamogawa:{edge:'none'},kamoSea:{edge:'none'},kamoRuins:{edge:'none'},skyway:{edge:'none'},towerRoof:{edge:'none'},
 fuji1:  {edge:'drop',h:24,north:'mount',bare:1,g:[1.15,0.62,0.36,0.90],la:[1.1,0.6,0.3,0.8],lb:[0.8,0.5,0.4],cl:0xb89a98,tr:0x6a564e},
 fuji2:  {edge:'drop',h:24,bare:1,g:[1.10,1.32,1.62,0.86],la:[0.9,1.1,1.4,0.8],lb:[1.0,1.2,1.5],cl:0xe6eef8,tr:0xd4dce8}
};
const bioOf=n=>BIOME[n]||BIOME._;
function bioTint(b){const s=(u,v)=>v?u.value.set(...v):u.value.set(1,1,1,0);s(LKB.gt,b&&b.g);s(LKB.la,b&&b.la);LKB.lb.value.set(...((b&&b.lb)||[1,1,1]));LKB.soft.value=b&&b.soft?1:0;}
/* 主人公の まわりの のぞき穴：カメラと 主人公の あいだに 来た 木・建物を すかす。イベントで カメラが よそを 見ている ときは 切る */
function seeTick(){const p=player.grp.position,on=G.map&&!G.map.interior&&G.mode!=='title'&&G.mode!=='narr'&&!B.on&&!G.camAt&&!(typeof CINE!=='undefined'&&CINE.on)&&player.grp.visible;LKB.pl.value.set(p.x,p.y+0.8,p.z,on?1:0);
  /* カメラが ビルの 中に 入る ときは、そのビルを かくす */if(G.map&&G.map.tallB){const c=cam.position,p=player.grp.position;G.map.tallB.forEach(q=>{let h=on&&c.y<q.h+6&&inR(q.r,c.x,c.z,0.9);/* 画面の 大きい スマホ：ビルの すぐ 手前に カメラが あって、主人公が ビルの うしろに いる とき */if(!h&&on&&c.z>q.r[3]&&c.z-q.r[3]<6.5&&p.z<q.r[2]+0.2){const f=(c.z-q.r[3])/(c.z-p.z),x=c.x+(p.x-c.x)*f;h=x>q.r[0]-0.6&&x<q.r[1]+0.6&&c.y+(p.y-c.y)*f<q.h+0.6;}if(q.hid!==h){q.hid=h;q.g.visible=!h;(q.fx||[]).forEach(m=>m.visible=!h);}});}}

/* ---------- 外の 世界 ---------- */
const bioN=(x,z)=>{const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);},i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;};
/* いちばん 近い はしまでの 距離と、その はしの 点 */
function bioEdge(bs,x,z){let bd=1e9,q=null;for(const b of bs){const X=Math.max(b[0],Math.min(b[1],x)),Z=Math.max(b[2],Math.min(b[3],z)),d=Math.hypot(x-X,z-Z);if(d<bd){bd=d;q=[X,Z];}if(d===0)return[0,x,z];}return[bd,q[0],q[1]];}
let bioG=null;
function bioClear(){if(!bioG)return;fieldScene.remove(bioG);bioG.traverse(o=>{if(o.geometry&&!o.geometry.pkKeep)o.geometry.dispose();});bioG=null;}
const TERRA_M=(()=>{const t=grassClone();const m=M(0xffffff,{map:t,flatShading:false,roughness:1,vertexColors:true});return lkFx(m,'terra');})(),TERRA_R=lkFx(M(0xffffff,{flatShading:true,roughness:1,vertexColors:true}),'crag');
/* 雲海 */
const CLOUD_M=(()=>{const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:LK.time,nz:LK.noise,c:{value:new THREE.Color(0xffffff)},f:{value:new THREE.Color(0xffffff)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w;uniform float t;uniform sampler2D nz;uniform vec3 c,f;void main(){vec2 q=w.xz;float a=texture2D(nz,q*.012+t*vec2(.0030,.0012)).r*.55+texture2D(nz,q*.031-t*vec2(.0020,.0026)).g*.30+texture2D(nz,q*.083).b*.15;float k=smoothstep(.30,.62,a);vec3 s=mix(c*vec3(.66,.72,.84),c,smoothstep(.34,.70,a));float d=smoothstep(46.,120.,length(w-cameraPosition));gl_FragColor=vec4(mix(s,f,d),mix(.55,.98,k));}'});return m;})();
/* 竹 */
const BAMBOO={trunk:trunkGeo([[[0,-0.1,0,0.075],[0.02,2,0,0.07],[0.10,4.2,0.02,0.05],[0.34,5.9,0.08,0.02]],[[0.5,-0.1,0.3,0.07],[0.5,2.2,0.32,0.06],[0.38,4.4,0.36,0.04],[0.1,5.6,0.42,0.02]],[[-0.35,-0.1,0.45,0.065],[-0.36,2,0.45,0.06],[-0.5,3.9,0.5,0.03],[-0.72,5.1,0.55,0.02]]],6),leaf:leafBlobs([[0.2,4.7,0.05,0.62],[0.42,3.8,0.35,0.5],[-0.55,4.4,0.5,0.55],[0.1,5.5,0.3,0.55],[-0.3,3.4,0.35,0.42]],{seed:71,size:0.72,den:2.6})},BAMBOO_M=M(0x7ea34a);
/* 森の 遠景：木の あたまだけの かたまり */
const CROWN_G=leafBlobs([[0,1.2,0,2.4],[2.2,0.8,0.9,1.9],[-2.1,0.9,-0.5,2.0],[0.4,0.7,-2.2,1.8]],{seed:77,size:2.4,den:1.5});

function bioWorld(mp){bioClear();if(mp.interior)return;const B0=bioOf(G.mapName);if(B0.edge==='none')return;
  const bs=mp.land||mp.areas||[mp.bounds],x0=Math.min(...bs.map(b=>b[0])),x1=Math.max(...bs.map(b=>b[1])),z0=Math.min(...bs.map(b=>b[2])),z1=Math.max(...bs.map(b=>b[3])),g=new THREE.Group();bioG=g;
  let sd=11;for(const c of G.mapName||'x')sd=(sd*31+c.charCodeAt(0))%2147483647;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const wet=(X,Z)=>inWaterM(mp,X,Z,0.8)||(mp.sea&&mp.sea(X,Z));
  /* 出入口の 先は 道を のばして 低く あけておく */const gates=mp.triggers.map(t=>t.r).filter(r=>r[1]-r[0]<12&&r[3]-r[2]<12).map(r=>{const x=(r[0]+r[1])/2,z=(r[2]+r[3])/2,ds=[[x-x0,-1,0],[x1-x,1,0],[z-z0,0,-1],[z1-z,0,1]].sort((a,b)=>a[0]-b[0])[0];return ds[0]<4?{x,z,dx:ds[1],dz:ds[2]}:null;}).filter(Boolean);
  const gateK=(x,z)=>{let k=1;gates.forEach(q=>{const a=(x-q.x)*q.dx+(z-q.z)*q.dz,s=Math.abs((x-q.x)*q.dz)+Math.abs((z-q.z)*q.dx);if(a>-4)k=Math.min(k,Math.max(0,Math.min(1,(s-3.2)/6+Math.max(0,a-26)/20)));});return k;};
  const typeAt=(X,Z)=>Z<=z0+0.6&&B0.north?B0.north:Z>=z1-0.6&&B0.south?B0.south:B0.edge;/* br：がけの 外へ 出る 道は、尾根に して つなぐ */const bridge=(x,z)=>{let k=1;if(B0.br)gates.forEach(q=>{const a=(x-q.x)*q.dx+(z-q.z)*q.dz,s=Math.abs((x-q.x)*q.dz)+Math.abs((z-q.z)*q.dx);if(a>-3)k=Math.min(k,Math.max(0,Math.min(1,(s-3.6-bioN(x*0.2,z*0.2)*2)/5)));});return k;};
  const caveD=(x,z)=>{for(const m of[0,0.7,1.5,2.4,3.6,5.2,8])if(mp.walk.some(w=>inA(w,x,z,m)))return m;return 11;};
  const hAt=(x,z)=>{if(B0.edge==='rock'&&mp.walk.length){const d=Math.max(0,caveD(x,z)-0.7),n=bioN(x*0.16+3,z*0.16+7)*0.6+bioN(x*0.41,z*0.41)*0.4;let h=Math.min(1,d/1.7)*(B0.h||4)*(0.55+n*0.75);/* 歩ける 所の 手前（カメラがわ）の かべは 低く して、主人公を かくさない */if(d>0)for(const k of[1.5,3,4.5,6,7.5])if(mp.walk.some(w=>inA(w,x,z-k,0.3))){h=Math.min(h,0.25+k*0.5);break;}return[d<=0?-0.12:h,d,'rock'];}const [d,X,Z]=bioEdge(bs,x,z);if(d<=0)return[0,0,'in'];if(wet(X,Z))return[-1.6,d,'sea'];const ty=typeAt(X,Z),n=bioN(x*0.075+3,z*0.075+7)*0.65+bioN(x*0.19,z*0.19)*0.35,H=B0.h||7,gk=gateK(x,z);
    const south=z>z1-0.5?Math.max(0,1-(z-z1)/3):1,sk=z>z1?0.22:1;
    if(ty==='drop'){const e=B0.cut?Math.max(0,d-0.1-n*5.4)*2.4:Math.max(0,d-0.6-n*5.2);return[Math.max(-H,-Math.pow(e,1.25)*1.15*(0.6+n*0.8))*bridge(x,z)+(e<=0?(-0.03):0),d,ty];}
    if(ty==='rock'){const e=Math.min(1,d/2.2);return[(H*(0.75+n*0.5)*e)*(z>z1?0.4:1),d,ty];}
    const e=Math.max(0,d-2.2),r=ty==='mount'?1-Math.exp(-e/13):1-Math.exp(-e/20);let h=H*r*(0.35+n*1.05);if(ty==='mount')h+=Math.max(0,n-0.5)*H*0.9*r;h=(h*sk)*gk;
    /* 山の 左右の はしは、だんだん 雲海へ 下ろす（かべに ならない ように） */if(B0.br){const lx=Math.max(0,x-x1,x0-x),dz=Math.max(z0-z,z-z1);if(lx>0){const w=Math.max(Math.min(1,Math.max(0,(dz-lx*0.7)/9)),1-lx/3),q=Math.max(-H,-Math.pow(Math.max(0,lx-0.1-n*5.4)*2.4,1.25)*1.15*(0.6+n*0.8));h=h*w+q*(1-w)*bridge(x,z);}}
    return[h-(d<2.2?0.03:0),d,ty];};
  /* 地形（2.6m の ます目） */
  {const st=B0.edge==='rock'?1.5:2.6,W=ty=>ty==='rock'?16:46,ex=W(B0.edge),X0=x0-ex,X1=x1+ex,Z0=z0-(B0.edge==='rock'?14:58),Z1=z1+(B0.edge==='rock'?12:24),nx=Math.ceil((X1-X0)/st),nz=Math.ceil((Z1-Z0)/st),P=[],Nn=[],C=[],U=[],Ix=[],D=[];
    const rock=B0.edge==='rock',bare=B0.bare,hs=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*st,z=Z0+j*st,q=hAt(x,z);hs.push(q);P.push(x,q[0]-(q[1]<=0?0.06:0),z);}
    const ix=(i,j)=>j*(nx+1)+i,tr=new THREE.Color(B0.tr||0xffffff).convertSRGBToLinear();
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const h=(a,b)=>hs[ix(Math.max(0,Math.min(nx,a)),Math.max(0,Math.min(nz,b)))][0],dx=(h(i+1,j)-h(i-1,j))/(2*st),dz=(h(i,j+1)-h(i,j-1))/(2*st),l=Math.hypot(dx,1,dz);Nn.push(-dx/l,1/l,-dz/l);const k=0.86+bioN(i*0.7,j*0.7)*0.28;if(rock){const c=0.035+Math.min(0.05,hs[ix(i,j)][0]*0.008);C.push(c*1.0*k,c*0.92*k,c*1.25*k);}else if(bare)C.push(tr.r*k,tr.g*k,tr.b*k);else C.push(k,k,k);U.push((X0+i*st)/4,(Z0+j*st)/4);}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=ix(i,j),b=ix(i+1,j),c=ix(i+1,j+1),d=ix(i,j+1),q=[a,b,c,d].map(k=>hs[k]);if((!rock&&q.every(v=>v[1]<=0))||q.every(v=>v[2]==='sea'))continue;if((i+j)%2)Ix.push(a,d,b,b,d,c);else Ix.push(a,d,c,a,c,b);}
    /* 16ます ごとに 分けて、見えない 所を 描かない */const ch={};for(let q=0;q<Ix.length;q+=3){const v=Ix[q]*3,k=Math.floor(P[v]/34)+','+Math.floor(P[v+2]/34);(ch[k]=ch[k]||[]).push(Ix[q],Ix[q+1],Ix[q+2]);}
    Object.values(ch).forEach(L=>{const mp2=new Map(),p=[],n=[],c=[],u=[],id=L.map(k=>{let w=mp2.get(k);if(w==null){w=mp2.size;mp2.set(k,w);p.push(P[k*3],P[k*3+1],P[k*3+2]);n.push(Nn[k*3],Nn[k*3+1],Nn[k*3+2]);c.push(C[k*3],C[k*3+1],C[k*3+2]);u.push(U[k*2],U[k*2+1]);}return w;});const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G0.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G0.setAttribute('color',new THREE.Float32BufferAttribute(c,3));G0.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G0.setIndex(id);const m=mk(G0,rock||bare?TERRA_R:TERRA_M,0,0,0,g,false);m.renderOrder=-6;});}
  /* 道の 続き */if(!B0.bare&&B0.edge!=='rock'){const t2={trails:gates.filter(q=>!wet(q.x,q.z)).map(q=>({a:[q.x-q.dx*0.5,q.z-q.dz*0.5],b:[q.x+q.dx*30,q.z+q.dz*30],w:1.5})),g};if(t2.trails.length)addTrails(t2);}
  /* 雲海 */if(B0.edge==='drop'){const cm=CLOUD_M;cm.uniforms.c.value.set(B0.cl||0xffffff);cm.uniforms.f.value.set(B0.br?B0.cl:mp.fog?mp.fog[0]:0x9fd8ff);[-7,-11].forEach((y,i)=>{const c=mk(new THREE.PlaneGeometry(420,420),cm,(x0+x1)/2+i*30,y,(z0+z1)/2-20,g,false);c.rotation.x=-Math.PI/2;c.renderOrder=-4+i*-1;c.receiveShadow=false;});}
  /* 外の 木・岩 */
  const T=TREE_KINDS.map(()=>({T:[],C:[]})),bam={T:[],C:[]},far=[],rk=[],lc=leafMs.map(m=>m.color.clone()),near=(x,z,m)=>mp.circles.some(([a,b,r])=>Math.abs(a-x)<m&&Math.abs(b-z)<m),st=3.1,rockE=B0.edge==='rock',cap=B0.edge==='drop'?120:330;let n=0;
  for(let j=0;z0-34+j*st<z1+9;j++)for(let i=0;x0-20+i*st<x1+20;i++){const x=x0-20+i*st+(rn()-0.5)*2.2,z=z0-34+j*st+(rn()-0.5)*2.2,h=hAt(x,z),d=h[1];if(d<1.3||h[2]==='sea'||h[2]==='in')continue;const gk=gateK(x,z),q=rn(),de=bioN(x*0.11+40,z*0.11);if(gk<0.35)continue;
    if(rockE)continue;
    if(h[2]==='drop'){if(d<5&&q<0.42){rk.push([x,h[0]+0.15,z,0.7+rn()*1.5,0.8+rn()*1.0]);}continue;}
    if(B0.bare||(h[2]==='mount'&&h[0]>B0.h*0.75)){if(q<0.16)rk.push([x,h[0]+0.2,z,0.8+rn()*2.0,0.8+rn()*1.4]);continue;}
    if(z>z1&&d>6)continue;if(d>15){if(q<0.30&&d<34)far.push({m:mtx(x,h[0]-0.4,z,0,rn()*6.28,0,0.85+rn()*0.6),c:lc[rn()*4|0].clone().multiplyScalar(0.62+rn()*0.16)});continue;}
    if(q>0.36+de*0.62||near(x,z,1.7)||n>=cap){if(q>0.93)rk.push([x,h[0]+0.1,z,0.4+rn()*0.8,0.4+rn()*0.6]);continue;}n++;
    const sc=0.9+rn()*0.4,m=mtx(x,h[0]-0.05,z,0,rn()*6.28,0,sc,sc*(0.95+rn()*0.18)),k=rn()<(B0.bamboo||0)?-1:treeKindAt(x,z,B0.pine||mp.pine||0.06),D=k<0?bam:T[k];D.T.push({m});D.C.push({m,c:lc[rn()*4|0].clone().multiplyScalar(k===2?0.76:0.9+rn()*0.14)});}
  T.forEach((q,i)=>{if(!q.T.length)return;chunkInst(g,TREE_KINDS[i].trunk,trunkM,q.T,false,22);chunkInst(g,TREE_KINDS[i].leaf,leafM,q.C,true,22);});
  if(bam.T.length){chunkInst(g,BAMBOO.trunk,BAMBOO_M,bam.T,false,22);chunkInst(g,BAMBOO.leaf,leafM,bam.C.map(o=>({m:o.m,c:new THREE.Color(0.55,0.95,0.30)})),true,22);}
  if(far.length){const a=g.children.length;chunkInst(g,CROWN_G,leafM,far,false,26);for(let i=a;i<g.children.length;i++)g.children[i].userData.far=1;}
  if(rk.length){const c=G.mapName==='fuji2'?0x8a8490:G.mapName==='fuji1'?0x4a3c36:0x8c857a;inst(g,new THREE.DodecahedronGeometry(1,0),BIO_RK,rk.map(q=>[q[0],q[1],q[2],q[3],q[4],new THREE.Color(c).convertSRGBToLinear().multiplyScalar(0.85+rn()*0.3)]),true);}
  if(bioG.updateMatrixWorld)bioG.updateMatrixWorld(true);fieldScene.add(g);}
const BIO_RK=M(0xffffff,{roughness:1});
