// world
/* ---------- maps ---------- */
// 草地：短い草の 筆あとを 重ねた 模様（広い 色むらは looks.js の シェーダーで のせる）
const outdoorGround=tex(256,256,(g,w,h)=>{g.fillStyle='#4e9336';g.fillRect(0,0,w,h);const cs=['#58a03c','#468a31','#62a944','#417f2d','#528f3a'];const wrap=(x,y,f)=>{for(const a of [0,-w,w])for(const b of [0,-h,h])if(x+a>-30&&x+a<w+30&&y+b>-30&&y+b<h+30)f(x+a,y+b);};
  for(let i=0;i<150;i++){const r=rnd(10,26);g.globalAlpha=0.16;g.fillStyle=cs[i%5];wrap(rnd(0,w),rnd(0,h),(x,y)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();});}
  for(let i=0;i<2600;i++){const l=rnd(4,9),a=rnd(-0.6,0.6);g.globalAlpha=rnd(0.25,0.6);g.strokeStyle=cs[i%5];g.lineWidth=rnd(1,2);wrap(rnd(0,w),rnd(0,h),(x,y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);g.stroke();});}g.globalAlpha=1;},1,1);outdoorGround.lkGrass=true;
const grassClone=()=>{const t=outdoorGround.clone();t.lkGrass=true;t.needsUpdate=true;return t;};
// 岩はだ：ごつごつした 面と ひびわれ（色ごとに 1枚）
const rockTexC={};function rockTex(col){if(rockTexC[col])return rockTexC[col];const c0=new THREE.Color(col),css=k=>'#'+c0.clone().multiplyScalar(k).getHexString();return rockTexC[col]=tex(256,256,(g,w,h)=>{g.fillStyle=css(1);g.fillRect(0,0,w,h);const wrap=(x,y,f)=>{for(const a of [0,-w,w])for(const b of [0,-h,h])f(x+a,y+b);};
  for(let i=0;i<130;i++){const r=rnd(12,34),n=5+i%3,ph=rnd(0,6);g.globalAlpha=0.30;g.fillStyle=css([0.82,1.16,0.92,1.08][i%4]);wrap(rnd(0,w),rnd(0,h),(x,y)=>{g.beginPath();for(let k=0;k<n;k++)g.lineTo(x+Math.cos(ph+k/n*6.283)*r,y+Math.sin(ph+k/n*6.283)*r*0.75);g.closePath();g.fill();});}
  for(let i=0;i<34;i++){const pts=[[0,0]];let a=rnd(0,6.28);for(let k=0;k<5;k++){a+=rnd(-0.8,0.8);const p=pts[k];pts.push([p[0]+Math.cos(a)*rnd(6,14),p[1]+Math.sin(a)*rnd(6,14)]);}const X=rnd(0,w),Y=rnd(0,h);[[1,css(1.35),0.35],[0,css(0.45),0.6]].forEach(([o,cl,al])=>{g.globalAlpha=al;g.strokeStyle=cl;g.lineWidth=1.4;wrap(X,Y,(x,y)=>{g.beginPath();pts.forEach(p=>g.lineTo(x+p[0]+o,y+p[1]+o));g.stroke();});});}g.globalAlpha=1;});}
const rockT=(col,rx,ry)=>{const t=rockTex(col).clone();t.needsUpdate=true;t.repeat.set(rx,ry);return t;};
const rockMap=rockT;/* 部屋の 中で rockT という 名前を 使っている マップ用 */
// 砂・雪：風の あとの 筋と 細かい つぶ
const sandC={};function sandMap(col,rx,ry){if(!sandC[col]){const c0=new THREE.Color(col),css=k=>'#'+c0.clone().multiplyScalar(k).getHexString();sandC[col]=tex(256,256,(g,w,h)=>{g.fillStyle=css(1);g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.globalAlpha=0.20;g.strokeStyle=y%32?css(1.10):css(0.86);g.lineWidth=5;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+8+Math.sin(x/w*Math.PI*4+y*0.7)*5);g.stroke();}for(let i=0;i<1300;i++){g.globalAlpha=0.22;g.fillStyle=i%2?css(1.14):css(0.76);g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.4),rnd(1,2.4));}g.globalAlpha=1;});}
  const t=sandC[col].clone();t.needsUpdate=true;t.repeat.set(rx,ry);return t;}
const cobM=lkFx(M(0xffffff,{roughness:0.95}),'blade'),cobCols=[0xbfb6a6,0xa9a294,0xcfc6b2,0x9a958a,0xb8ab92];
function newMap(){return{g:new THREE.Group(),blocks:[],circles:[],triggers:[],npcs:[],tall:[],deep:[],paths:[],solids:[],water:[],ladders:[],lowPassages:[],subareas:[],bounds:[-20,20,-20,20],interior:false,inter:[],walk:[],trails:[]};}
// マップの中の場所ごとの地名（町と道路が1枚につながっているとき）。zones がなければマップの地名
function areaAt(mp,x,z){const zn=mp&&mp.zones&&mp.zones.find(q=>inR(q.r,x,z));return zn?zn.area:(mp&&mp.area)||'';}
function inR(r,x,z,m){m=m||0;return x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m;}
function inA(a,x,z,m){m=m||0;if(Array.isArray(a))return inR(a,x,z,m);if(a.e)return((x-a.e[0])/Math.max(0.1,a.e[2]+m))**2+((z-a.e[1])/Math.max(0.1,a.e[3]+m))**2<1;if(a.r)return inR(a.r,x,z,m);if(a.a){const dx=a.b[0]-a.a[0],dz=a.b[1]-a.a[1],L=dx*dx+dz*dz||1;let t=((x-a.a[0])*dx+(z-a.a[1])*dz)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a.a[0]-dx*t,z-a.a[1]-dz*t)<a.w+m;}return false;}
function shA(a,OZ){if(Array.isArray(a))return[a[0],a[1],a[2]+OZ,a[3]+OZ];if(a.e)return{e:[a.e[0],a.e[1]+OZ,a.e[2],a.e[3]]};if(a.r)return{r:shA(a.r,OZ)};return{a:[a.a[0],a.a[1]+OZ],b:[a.b[0],a.b[1]+OZ],w:a.w};}
function groundPlane(mp,w,d,cx,cz){mp.grassR=[cx-w/2,cx+w/2,cz-d/2,cz+d/2];const t=grassClone();t.needsUpdate=true;t.repeat.set(w/4,d/4);const p=mk(new THREE.PlaneGeometry(w,d),M(0xffffff,{map:t,flatShading:false,roughness:1}),cx,0,cz,mp.g,false);p.rotation.x=-Math.PI/2;}
function inst(par,geo,mat,pts,shadow){const ch={};pts.forEach(q=>{const k=Math.floor(q[0]/16)+','+Math.floor(q[2]/16);(ch[k]=ch[k]||[]).push(q);});
Object.values(ch).forEach(list=>{let cx=0,cz=0;list.forEach(q=>{cx+=q[0];cz+=q[2];});cx/=list.length;cz/=list.length;const g=geo.clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),15);const I=new THREE.InstancedMesh(g,mat,list.length);I.position.set(cx,0,cz);I.receiveShadow=true;I.castShadow=!!shadow;
list.forEach((q,i)=>{d3.position.set(q[0]-cx,q[1],q[2]-cz);d3.rotation.set(rnd(-0.2,0.2),rnd(0,6.28),rnd(-0.2,0.2));d3.scale.set(q[4]||1,q[3],q[4]||1);d3.updateMatrix();I.setMatrixAt(i,d3.matrix);I.setColorAt(i,q[5]);});par.add(I);});}
function addPaths(mp,rects){const dirt=lkFx(M(0x8f7a5c,{flatShading:false,roughness:1}),'land');dirt.polygonOffset=true;dirt.polygonOffsetFactor=-0.5;dirt.polygonOffsetUnits=-2;/* 草むらの地面より手前に描く */const cob=[];(rects||mp.paths).forEach(r=>{const p=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),dirt,(r[0]+r[1])/2,0.01,(r[2]+r[3])/2,mp.g,false);p.rotation.x=-Math.PI/2;const s=0.46;for(let x=r[0]+s/2;x<r[1];x+=s)for(let z=r[2]+s/2;z<r[3];z+=s){const zz=z+(Math.round((x-r[0])/s)%2)*s*0.5;if(zz<r[3]-0.1)cob.push([x+rnd(-0.03,0.03),zz+rnd(-0.03,0.03)]);}});
const I=new THREE.InstancedMesh(BX(1,1,1),cobM,cob.length);I.frustumCulled=false;I.receiveShadow=I.castShadow=true;cob.forEach(([x,z],i)=>{const h=rnd(0.08,0.14);d3.position.set(x,h/2,z);d3.rotation.set(rnd(-0.04,0.04),rnd(-0.2,0.2),rnd(-0.04,0.04));d3.scale.set(rnd(0.38,0.44),h,rnd(0.38,0.44));d3.updateMatrix();I.setMatrixAt(i,d3.matrix);I.setColorAt(i,cc.set(cobCols[i%5]).convertSRGBToLinear());});mp.g.add(I);}
function onPath(x,z){return G.map&&G.map.paths.some(r=>inR(r,x,z));}
function solidTop(mp,x,z){let g=0;for(const q of mp.solids)if(q.top>g&&(q.c?Math.hypot(x-q.c[0],z-q.c[1])<q.c[2]:inR(q.r,x,z)))g=q.top;return g;}
function inWaterM(mp,x,z,m){m=m||0;return mp.water.some(w=>w.e?(((x-w.e[0])/(w.e[2]+m))**2+((z-w.e[1])/(w.e[3]+m))**2<1):inR(w.r,x,z,m));}
function blockedPt(mp,x,z,m){return mp.blocks.some(r=>inR(r,x,z,m))||mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+m)||solidTop(mp,x,z)>0.05||inWaterM(mp,x,z,m);}
function onTrail(mp,x,z,m){return mp.trails.some(t=>inA(t,x,z,m||0));}
// 道の上かどうか（道には草むらを生やさない・エンカウントしない）
function onRoad(mp,x,z,m){m=m||0;return mp.paths.some(q=>inR(q,x,z,m))||onTrail(mp,x,z,m);}
function addGrass(mp,area,n){const pts=[];const inW=(x,z)=>!mp.walk.length||mp.walk.some(w=>inA(w,x,z,1));for(let c=0;c<n*2&&pts.length<n;c++){const cx=rnd(area[0],area[1]),cz=rnd(area[2],area[3]);if(!inW(cx,cz))continue;for(let j=0;j<5;j++){const x=cx+rnd(-0.25,0.25),z=cz+rnd(-0.25,0.25);if(!mp.paths.some(r=>inR(r,x,z,0.15))&&!onTrail(mp,x,z,-0.1)&&!blockedPt(mp,x,z,0.1)&&!mp.tall.some(r=>inA(r,x,z))&&!mp.deep.some(d=>inA(d.a,x,z)))pts.push([x,0,z,rnd(0.6,1.5),1,new THREE.Color().setHSL(rnd(0.26,0.33),rnd(0.45,0.65),rnd(0.42,0.58))]);}}inst(mp.g,shortBlade,shortM,pts,false);}
function areaBase(mp,a,y,col){let b;if(Array.isArray(a)){b=mk(new THREE.PlaneGeometry(a[1]-a[0],a[3]-a[2]),M(col,{flatShading:false}),(a[0]+a[1])/2,y,(a[2]+a[3])/2,mp.g,false);}else{b=mk(new THREE.CircleGeometry(1,28),M(col,{flatShading:false}),a.e[0],y,a.e[1],mp.g,false);b.scale.set(a.e[2],a.e[3],1);}b.rotation.x=-Math.PI/2;}
function areaPts(a,dens){const out=[];if(Array.isArray(a)){const n=Math.floor((a[1]-a[0])*(a[3]-a[2])*dens);for(let i=0;i<n;i++)out.push([rnd(a[0],a[1]),rnd(a[2],a[3])]);}else{const e=a.e,n=Math.floor(Math.PI*e[2]*e[3]*dens);for(let i=0;i<n;i++){const r=Math.sqrt(Math.random())*0.97,t=rnd(0,6.283);out.push([e[0]+Math.cos(t)*r*e[2],e[1]+Math.sin(t)*r*e[3]]);}}return out;}
function addTall(mp,rects,dens){const pts=[];(rects||mp.tall).forEach(a=>{areaPts(a,dens||20).forEach(([x,z])=>{if(!onRoad(mp,x,z,0.35))pts.push([x,0,z,rnd(0.75,1.2),1.2,new THREE.Color().setHSL(rnd(0.27,0.32),rnd(0.5,0.7),rnd(0.38,0.5))]);});areaBase(mp,a,0.015,0x2f6a22);});inst(mp.g,tallBlade,tallM,pts,false);}
function addDeep(mp){const pts=[];mp.deep.forEach(d=>{areaPts(d.a,13).forEach(([x,z])=>!onRoad(mp,x,z,0.35)&&pts.push([x,d.y,z,rnd(0.85,1.25),1.5,new THREE.Color().setHSL(rnd(0.34,0.42),rnd(0.45,0.6),rnd(0.26,0.36))]));areaBase(mp,d.a,d.y+0.02,0x1d4a26);});inst(mp.g,deepBlade,deepM,pts,false);}
// 土の道：道ぜんぶを 1つの 板に まとめ、ふちは シェーダーで 草と なじませる（looks.js の trail）
const trailM=lkFx(M(0xb08a58,{flatShading:false,roughness:1,transparent:true}),'trail');trailM.depthWrite=false;trailM.polygonOffset=true;trailM.polygonOffsetFactor=-3;trailM.polygonOffsetUnits=-3;
function addTrails(mp){const P=[],Nn=[],T=[],U=[],Ix=[];mp.trails.forEach((t,n)=>{const dx=t.b[0]-t.a[0],dz=t.b[1]-t.a[1],L=Math.hypot(dx,dz)||0.001,ux=dx/L,uz=dz/L,e=t.w+0.5,k=n*4;
  [[-e,-e],[e,-e],[e,L+e],[-e,L+e]].forEach(([a,b])=>{P.push(t.a[0]+ux*b-uz*a,0.012,t.a[1]+uz*b+ux*a);Nn.push(0,1,0);U.push(0,0);T.push(a,b,L,t.w);});Ix.push(k,k+1,k+2,k,k+2,k+3);});if(!P.length)return;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('lkA',new THREE.Float32BufferAttribute(T,4));g.setIndex(Ix);const v=(a)=>P.slice(a*3,a*3+3);
  /* 三角形が 上を 向くように 並べ直す */const c=(v(1)[0]-v(0)[0])*(v(2)[2]-v(0)[2])-(v(1)[2]-v(0)[2])*(v(2)[0]-v(0)[0]);if(c>0){for(let q=0;q<Ix.length;q+=3){const x=Ix[q+1];Ix[q+1]=Ix[q+2];Ix[q+2]=x;}g.setIndex(Ix);}
  const m=mk(g,trailM,0,0,0,mp.g,false);m.renderOrder=-5;}
function chunkInst(par,geo,mat,items,shadow,rad){const ch={};items.forEach(it=>{const e=it.m.elements;const k=Math.floor(e[12]/16)+','+Math.floor(e[14]/16);(ch[k]=ch[k]||[]).push(it);});
Object.values(ch).forEach(list=>{let cx=0,cz=0;list.forEach(it=>{cx+=it.m.elements[12];cz+=it.m.elements[14];});cx/=list.length;cz/=list.length;const g=geo.clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2.5,0),rad||18);const I=new THREE.InstancedMesh(g,mat,list.length);I.position.set(cx,0,cz);I.castShadow=!!shadow;I.receiveShadow=true;const off=new THREE.Matrix4().makeTranslation(-cx,0,-cz);
list.forEach((it,i)=>{I.setMatrixAt(i,it.m.clone().premultiply(off));if(it.c)I.setColorAt(i,it.c);});par.add(I);});}
const TG={trunk:CY(0.25,0.38,1.8,6).translate(0,0.9,0),can:[[1.6,2.4],[1.25,3.4],[0.85,4.2]].map(([r,y])=>new THREE.IcosahedronGeometry(r,0).translate(0,y,0)),bush:new THREE.IcosahedronGeometry(0.85,0).translate(0,0.45,0),box:BX(1,1,1).translate(0,0.5,0)},canM=lkFx(M(0xffffff,{roughness:0.9}),'leaf');
const mtx=(x,y,z,rx,ry,rz,sx,sy,sz)=>{d3.position.set(x,y,z);d3.rotation.set(rx,ry,rz);d3.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);d3.updateMatrix();return d3.matrix.clone();};
// Quaternius の木（CommonTree_1・CommonTree_5・Willow_5）を、元の木に混ぜて植える（2026-12-07 採用）。読み込むまでは元の木を出しておく。?nature=0 で元の木だけ
// 混ぜ方：場所から決まる乱数で約35%を差し替え（毎回同じ場所が同じ木になる・かたまらない）。種類は 4:3.5:2.5、水辺の近くは柳を多めに。重さを抑えるため1マップ48本まで（森ぜんたいに散らす）
const natureHash=(x,z,k)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v);};
function natureMixOn(mp){return natureTreeEnabled()&&!mp.interior&&mp.nature!==false;}
function natureKindAt(mp,x,z){const nearW=(mp.water||[]).some(w=>{const r=Array.isArray(w)?w:w.r;if(r)return x>r[0]-8&&x<r[1]+8&&z>r[2]-8&&z<r[3]+8;if(w.e)return Math.hypot(x-w.e[0],z-w.e[1])<Math.max(w.e[2],w.e[3])+8;return false;});
  const wt=nearW?[0.25,0.2,0.55]:[0.4,0.35,0.25],h=natureHash(x,z,2);return h<wt[0]?0:h<wt[0]+wt[1]?1:2;}
function naturePick(mp,x,z,ratio){if(!natureMixOn(mp))return false;mp.natureN=mp.natureN||0;if(mp.natureN>=(mp.natureCap||48))return false;if(natureHash(x,z,1)>=(ratio==null?(mp.natureRatio||0.35):ratio))return false;mp.natureN++;return true;}
const natureTreePromises=new Map(),natureTreeKinds=['CommonTree_1','CommonTree_5','Willow_5'];
function natureTreeEnabled(){return new URLSearchParams(location.search).get('nature')!=='0';}
function natureTreeParts(kind){
  if(!natureTreeKinds.includes(kind))return Promise.resolve(null);
  if(!natureTreePromises.has(kind))natureTreePromises.set(kind,new Promise(resolve=>{
    if(typeof THREE.GLTFLoader!=='function'){resolve(null);return;}
    try{new THREE.GLTFLoader().load('props/'+kind+'.glb'+DATA_V,gl=>{
      try{const parts=[];gl.scene.updateMatrixWorld(true);
        gl.scene.traverse(o=>{if(o.isMesh&&o.geometry&&!Array.isArray(o.material)){
          const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);
          const wood=/wood|trunk|bark/i.test(o.material.name||'');
          const mat=wood?trunkM:canM;
          parts.push({geo,mat,wood});
        }});
        if(!parts.length){resolve(null);return;}
        const bounds=new THREE.Box3();
        parts.forEach(p=>{p.geo.computeBoundingBox();bounds.union(p.geo.boundingBox);});
        const size=bounds.getSize(new THREE.Vector3());
        if(!(size.x>0&&size.y>0&&size.z>0)){resolve(null);return;}
        // Match the original tree envelope, with feet at ground level.
        const center=bounds.getCenter(new THREE.Vector3());
        parts.forEach(p=>{p.geo.translate(-center.x,-bounds.min.y,-center.z);
          p.geo.scale(3.2/size.x,5.05/size.y,3.2/size.z);
          p.geo.computeBoundingBox();p.geo.computeBoundingSphere();});
        resolve(parts);
      }catch(e){console.warn('Nature tree: using original',e);resolve(null);}
    },undefined,()=>resolve(null));}catch(e){resolve(null);}
  }));
  return natureTreePromises.get(kind);
}
function queueNatureTrees(mp,fallback,points,kind='CommonTree_1'){
  if(!points.length||!natureTreeEnabled())return;
  natureTreeParts(kind).then(parts=>{
    if(!parts)return;
    let attached=false;for(let p=mp.g;p;p=p.parent)if(p===fieldScene){attached=true;break;}
    if(!attached||fallback.parent!==mp.g)return;
    const alt=new THREE.Group();
    try{
      parts.forEach(p=>{
        const items=points.map(([x,z,sc,ry])=>({m:mtx(x,0,z,0,ry,0,sc),c:p.wood?undefined:leafMs[Math.abs(Math.round(x*7+z*11))%leafMs.length].color.clone()}));
        chunkInst(alt,p.geo,p.mat,items,true,20);
      });
      mp.g.add(alt);fallback.visible=false;
    }catch(e){alt.traverse(o=>{if(o.geometry)o.geometry.dispose();});console.warn('Nature tree: using original',e);}
  }).catch(e=>console.warn('Nature tree: using original',e));
}
// 街のビル（Gemini で作った .glb。tools/fix_building.py で地面 y=0・中心を原点にそろえたもの）。2026-12-07 低層（5階）から試用。高さ16（幅約9.7＝センターより広い）
// 読み込むまでは同じ大きさの箱の仮ビルを出しておき、読めたら差し替える。読めないときは仮ビルのまま。?city=0 で仮ビルだけ
// 色はゲーム側で決める：壁は置く場所ごとに wall で変える（ガラス・土台・屋上の機械は共通）
const cityBldPromises=new Map(),CITY_BLD={building_low_5F:{h:16}};
function cityBldEnabled(){return new URLSearchParams(location.search).get('city')!=='0';}
function cityBldParts(kind){
  if(!CITY_BLD[kind]||!cityBldEnabled())return Promise.resolve(null);
  if(!cityBldPromises.has(kind))cityBldPromises.set(kind,new Promise(resolve=>{
    if(typeof THREE.GLTFLoader!=='function'){resolve(null);return;}
    try{new THREE.GLTFLoader().load('props/'+kind+'.glb'+DATA_V,gl=>{
      try{const parts=[];gl.scene.updateMatrixWorld(true);
        gl.scene.traverse(o=>{if(o.isMesh&&o.geometry&&!Array.isArray(o.material)){
          const n=o.material.name||'',role=/glass/i.test(n)?'glass':/base/i.test(n)?'base':/equip/i.test(n)?'equip':'wall';
          parts.push({geo:o.geometry.clone().applyMatrix4(o.matrixWorld),role});}});
        if(!parts.length){resolve(null);return;}
        const bb=new THREE.Box3();parts.forEach(p=>{p.geo.computeBoundingBox();bb.union(p.geo.boundingBox);});
        const size=bb.getSize(new THREE.Vector3());if(!(size.y>0)){resolve(null);return;}
        const k=CITY_BLD[kind].h/size.y,c=bb.getCenter(new THREE.Vector3());
        parts.forEach(p=>{p.geo.translate(-c.x,-bb.min.y,-c.z);p.geo.scale(k,k,k);p.geo.computeBoundingSphere();});
        resolve({parts,w:size.x*k,d:size.z*k});
      }catch(e){console.warn('ビル: 仮ビルのまま',e);resolve(null);}
    },undefined,()=>resolve(null));}catch(e){resolve(null);}
  }));
  return cityBldPromises.get(kind);
}
// ジムの 外観モデル（本人提供の .glb）。正面（入口）は +z。数字は モデルの 大きさ（後ろ z0・正面 z1・幅 w）
const GYM_MODELS={gym_water:{w:11.6,z0:-4.8,z1:4.85},gym_grass:{w:11.6,z0:-4.8,z1:4.98},gym_fire:{w:11.6,z0:-4.8,z1:5.65}},gymModelP=new Map();
function gymModelOn(){return new URLSearchParams(location.search).get('gym')!=='0';}
function gymModel(kind){if(!gymModelP.has(kind))gymModelP.set(kind,new Promise(res=>{if(typeof THREE.GLTFLoader!=='function'){res(null);return;}
  try{new THREE.GLTFLoader().load('props/'+kind+'.glb'+DATA_V,gl=>{try{const sc=gl.scene;sc.traverse(o=>{if(!o.isMesh)return;const om=o.material,n=om.name||'',c=om.color?om.color.clone():0xffffff;
      o.material=/neon/i.test(n)?M(c,{emissive:c,emissiveIntensity:0.8}):/glass/i.test(n)?M(c,{roughness:0.15,metalness:0.3,emissive:c,emissiveIntensity:0.15}):M(c,{roughness:0.7});o.castShadow=o.receiveShadow=true;});res(sc);}catch(e){res(null);}},undefined,()=>res(null));}catch(e){res(null);}}));return gymModelP.get(kind);}
// townHouse の 仮の家を、モデルが 読めたら 差しかえる（読めないときは 仮の家のまま）
function gymSwap(g,kind,k,dz){if(!gymModelOn())return;gymModel(kind).then(sc=>{if(!sc)return;const m=sc.clone(true);m.scale.setScalar(k);m.position.z=dz;g.children.forEach(c=>c.visible=false);g.add(m);});}
const cityBldMat={glass:M(0x3c6f9e,{roughness:0.18,metalness:0.35,emissive:0x0c2238,emissiveIntensity:0.5}),base:M(0x9a968c),equip:M(0xb8bab6,{roughness:0.6})};
// o: {kind, ry, wall, w:当たり判定の幅（省略時はモデルの大きさ）, apron:歩道の幅, ground:false で床なし}。入れない建物（背景のビル）。当たり判定は四角
function cityBuilding(mp,x,z,o){o=Object.assign({kind:'building_low_5F',ry:0,wall:0xe6e0d2},o||{});
  const h=CITY_BLD[o.kind].h,w=o.w||h*0.605,wallM=M(o.wall,{roughness:0.75}),g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=o.ry;mp.g.add(g);
  const tmp=new THREE.Group();mk(BX(w,h*0.94,w),wallM,0,h*0.47,0,tmp);mk(BX(w*1.06,0.25,w*1.06),cityBldMat.base,0,0.12,0,tmp);
  for(let f=1;f<5;f++)[[0,w/2+0.02],[0,-w/2-0.02]].forEach(([px,pz])=>mk(BX(w*0.8,h*0.09,0.05),cityBldMat.glass,px,f*h*0.19+0.4,pz,tmp,false));
  g.add(tmp);mp.blocks.push([x-w/2-0.2,x+w/2+0.2,z-w/2-0.2,z+w/2+0.2]);if(o.ground!==false)cityBldGround(mp,x,z,w,o.ry,o.apron);
  cityBldParts(o.kind).then(r=>{if(!r)return;let attached=false;for(let p=mp.g;p;p=p.parent)if(p===fieldScene){attached=true;break;}if(!attached)return;
    try{const real=new THREE.Group();r.parts.forEach(p=>mk(p.geo,p.role==='wall'?wallM:cityBldMat[p.role],0,0,0,real));g.add(real);tmp.visible=false;}catch(e){console.warn('ビル: 仮ビルのまま',e);}});
  return g;}
// ビルのまわりの床：歩道（タイル）と縁石、正面（入口側）の石畳、入口わきの植え込み、角の街灯、裏の角の植木
// ry は 0・±π/2・π（入口は ry=0 で南＝+z 向き）。ap：歩道の幅（既定1.8。せまい場所は小さく）
function cityBldGround(mp,x,z,w,ry,ap){const g=mp.g,a=w/2+(ap==null?1.8:ap),c=Math.round(Math.cos(ry||0)),s=Math.round(Math.sin(ry||0));
  const P=(u,v)=>[x+u*c+v*s,z-u*s+v*c];/* 建物の向きでの (横,前) → 地図の (x,z) */
  const R=(u0,u1,v0,v1)=>{const p=P(u0,v0),q=P(u1,v1);return[Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])];};
  paveRect(mp,[x-a,x+a,z-a,z+a],'#cbc6bb');
  const curb=M(0x9e998e);[[0,-a],[0,a]].forEach(([u,v])=>{const [px,pz]=P(u,v);const m=mk(BX(2*a+0.2,0.1,0.18),curb,px,0.05,pz,g,false);m.rotation.y=ry||0;});
  [[-a,0],[a,0]].forEach(([u,v])=>{const [px,pz]=P(u,v);const m=mk(BX(0.18,0.1,2*a+0.2),curb,px,0.05,pz,g,false);m.rotation.y=ry||0;});
  paveRect(mp,R(-w*0.22,w*0.22,w/2+0.1,a-0.1),'#b3a998');
  [[-1,1],[1,1]].forEach(([k])=>{const r=R(k*w*0.24-0.65,k*w*0.24+0.65,w/2+0.25,w/2+1.05);flowerBed(mp,r,[0xffffff,0xf2c84a,0xe86a6a]);});
  [[-1,1],[1,1]].forEach(([k,f])=>{const [px,pz]=P(k*(a-0.6),f*(a-0.6));lampPost(mp,px,pz);});
  const bush=M(0x5f9a4a);[[-1,-1],[1,-1]].forEach(([k,f])=>{const [px,pz]=P(k*(a-0.8),f*(a-0.8));const b=mk(new THREE.IcosahedronGeometry(0.75,0),bush,px,0.55,pz,g);b.scale.set(1,0.8,1);mk(CY(0.85,0.9,0.3,10),curb,px,0.15,pz,g,false);mp.circles.push([px,pz,0.9]);});
}
function addForest(mp,trees,collide){
  trees=trees.filter(t=>!inClear(mp,t[0],t[1]));
  const lc=leafMs.map(m=>m.color.clone()),normal={T:[],Cn:[[],[],[]]},points=[];
  const groups=natureTreeKinds.map(()=>({T:[],Cn:[[],[],[]],points:[]}));
  // 上限があるので、森ぜんたいに散らばるよう割合を本数に合わせて下げる（前の方だけに固まらない）
  const ratio=Math.min(mp.natureRatio||0.35,Math.max(0,(mp.natureCap||48)-(mp.natureN||0))/Math.max(1,trees.length));
  trees.forEach(([x,z,sc],i)=>{sc=sc||rnd(0.85,1.15);
    const pick=naturePick(mp,x,z,ratio),kind=pick?natureKindAt(mp,x,z):0;
    const dst=pick?groups[kind]:normal,k=Math.floor(Math.random()*4),ry=rnd(0,6.28);
    dst.T.push({m:mtx(x,0,z,0,ry,0,sc)});
    dst.Cn.forEach((a,j)=>a.push({m:mtx(x,0,z,rnd(-0.3,0.3)*0.3,rnd(0,6.28),rnd(-0.3,0.3)*0.3,sc),c:lc[(k+j)%4]}));
    if(pick){const p=[x,z,sc,ry];points.push(p);dst.points.push(p);}
    if(collide)mp.circles.push([x,z,0.55*sc]);
  });
  const draw=(par,b)=>{chunkInst(par,TG.trunk,trunkM,b.T,true);b.Cn.forEach((a,j)=>chunkInst(par,TG.can[j],canM,a,true));};
  draw(mp.g,normal);
  groups.forEach((group,i)=>{if(!group.points.length)return;const fallback=new THREE.Group();draw(fallback,group);mp.g.add(fallback);queueNatureTrees(mp,fallback,group.points,natureTreeKinds[i]);});
}
function addBushes(mp,list,collide){list=list.filter(t=>!inClear(mp,t[0],t[1]));const lc=leafMs.map(m=>m.color.clone());chunkInst(mp.g,TG.bush,canM,list.map(([x,z,sc])=>{if(collide)mp.circles.push([x,z,0.8*sc]);return{m:mtx(x,0,z,0,rnd(0,6.28),0,sc*rnd(1,1.3),sc*rnd(0.7,0.95),sc*rnd(1,1.3)),c:lc[Math.floor(Math.random()*4)].clone().multiplyScalar(rnd(0.85,1.05))};}),true,6);}
function fenceLine(mp,x0,z0,x1,z1,y){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.4)),ry=Math.atan2(x1-x0,z1-z0);mp.fp=mp.fp||[];mp.fr=mp.fr||[];for(let i=0;i<=n;i++){const k=i/n;mp.fp.push({m:mtx(x0+(x1-x0)*k,y,z0+(z1-z0)*k,0,ry,0,0.13,0.85,0.13)});}[0.36,0.68].forEach(h=>mp.fr.push({m:mtx((x0+x1)/2,y+h,(z0+z1)/2,0,ry,0,0.07,0.08,L)}));}
function finishFences(mp,m){if(mp.fp){chunkInst(mp.g,TG.box,m,mp.fp,true,12);chunkInst(mp.g,TG.box,m,mp.fr,true,14);}}
function fenceRect(mp,r,y,gaps,m){/* gaps: {w:[z0,z1],e:[..],n:[x0,x1],s:[..]} n=min z edge, s=max z edge */const t=0.25;
const side=(fixed,a0,a1,g,vert,inner)=>{const segs=g?[[a0,g[0]],[g[1],a1]]:[[a0,a1]];segs.forEach(([u0,u1])=>{if(u1-u0<0.2)return;if(vert){fenceLine(mp,fixed,u0,fixed,u1,y);mp.blocks.push(inner>0?[fixed,fixed+t,u0,u1]:[fixed-t,fixed,u0,u1]);}else{fenceLine(mp,u0,fixed,u1,fixed,y);mp.blocks.push(inner>0?[u0,u1,fixed,fixed+t]:[u0,u1,fixed-t,fixed]);}});};
side(r[0]+0.12,r[2],r[3],gaps.w,true,1);side(r[1]-0.12,r[2],r[3],gaps.e,true,-1);side(r[2]+0.12,r[0],r[1],gaps.n,false,1);side(r[3]-0.12,r[0],r[1],gaps.s,false,-1);}
function inClear(mp,x,z){return !!(mp.clear&&mp.clear.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]));}
function addTree(mp,x,z,s){if(inClear(mp,x,z))return null;const sc=s||rnd(0.8,1.15),t=makeTree(sc);t.position.set(x,0,z);mp.g.add(t);mp.circles.push([x,z,0.7*(s||1)]);if(naturePick(mp,x,z))queueNatureTrees(mp,t,[[x,z,sc,t.rotation.y]],natureTreeKinds[natureKindAt(mp,x,z)]);return t;}
function addNPC(mp,opts,x,z,ry,lines,behave){const c=makePerson(opts);c.x0=x;c.z0=z;c.grp.position.set(x,0,z);c.grp.rotation.y=ry||0;c.lines=lines;c.behave=behave;c.st.seed=Math.random()*6;mp.g.add(c.grp);mp.npcs.push(c);return c;}
function interiorRoom(mp,wallC){mp.interior=true;mp.bounds=[-4.5,4.5,-3.5,3.6];const fl=tex(64,64,(g,w,h)=>{g.fillStyle='#b98a55';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){g.fillStyle='#a87a48';g.fillRect(0,y,w,1);for(let x=(y/8%2)*16;x<w;x+=32){g.fillRect(x,y,1,8);}}noise(g,w,h,'rgba(0,0,0,0)',['#c49660','#a97b49'],0.08);},3,2.5);
const f=mk(new THREE.PlaneGeometry(10,8.4),M(0xffffff,{map:fl,flatShading:false}),0,0,0,mp.g,false);f.rotation.x=-Math.PI/2;const wm=M(wallC,{flatShading:false}),tr=M(0x7a5232);
mk(BX(10.4,3.2,0.3),wm,0,1.6,-4.2,mp.g);mk(BX(0.3,3.2,8.4),wm,-5.1,1.6,0,mp.g);mk(BX(0.3,3.2,8.4),wm,5.1,1.6,0,mp.g);mk(BX(10.4,0.25,0.32),tr,0,0.12,-4.2,mp.g);
[[-3.1],[3.1]].forEach(([x])=>mk(BX(4,0.5,0.25),wm,x,0.25,4.2,mp.g));mk(BX(1.6,0.05,0.9),M(0xc8412f),0,0.03,3.7,mp.g,false);
mk(BX(1.8,1.2,0.1),M(0xbfe8ff,{emissive:0x88c8ff,emissiveIntensity:0.6}),-1.2,1.9,-4.04,mp.g,false);mk(BX(2,1.4,0.12),tr,-1.2,1.9,-4.06,mp.g);
const L=new THREE.PointLight(0xfff0d0,0.8,16,1.6);L.position.set(0,3.2,0.5);mp.g.add(L);}

// 道路・町の出入口の門。表（+z側＝南から来る人に見える）と裏に名前の板。柱の上にランタン
function entranceGate(mp,x,z,ry,a1,b1,a2,b2){const g=new THREE.Group(),wd=M(0x8a5a32),dk=M(0x5e3a1e);
  [-2.3,2.3].forEach(s=>{mk(BX(0.34,3.3,0.34),wd,s,1.65,0,g);mk(BX(0.5,0.25,0.5),dk,s,0.12,0,g);mk(BX(0.3,0.36,0.3),M(0xfff0c0,{emissive:0xffc860,emissiveIntensity:0.9}),s,3.55,0,g,false);mk(BX(0.42,0.08,0.42),dk,s,3.78,0,g);});
  mk(BX(5.4,0.28,0.4),dk,0,3.25,0,g);mk(BX(5.9,0.14,0.62),wd,0,3.45,0,g);
  const board=(t1,t2,face)=>{if(!t1)return;const tx=tex(512,160,(c,w,h)=>{c.fillStyle='#f6ead0';c.fillRect(0,0,w,h);c.strokeStyle='#6b4422';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#3a2410';c.textAlign='center';c.textBaseline='middle';c.font='bold '+(t2?64:76)+'px sans-serif';c.fillText(t1,w/2,t2?62:h/2);if(t2){c.font='bold 36px sans-serif';c.fillText(t2,w/2,122);}},1,1);
    const p=mk(new THREE.PlaneGeometry(3.2,1),M(0xffffff,{map:tx,flatShading:false,roughness:0.9}),0,2.62,face*0.13,g,false);if(face<0)p.rotation.y=Math.PI;};
  mk(BX(3.4,1.12,0.2),dk,0,2.62,0,g);board(a1,b1,1);board(a2,b2,-1);
  g.position.set(x,0,z);g.rotation.y=ry||0;mp.g.add(g);const c=Math.cos(ry||0),s=Math.sin(ry||0);[-2.3,2.3].forEach(o=>mp.circles.push([x+o*c,z-o*s,0.32]));
  // 門の名前の板に木がかぶらないよう、門のまわり（横に4.6・前後に3）には木を植えない（2026-12-07）。門より後に植える木に効く
  {const hx=4.6*Math.abs(c)+3*Math.abs(s),hz=4.6*Math.abs(s)+3*Math.abs(c);(mp.clear=mp.clear||[]).push([x-hx,x+hx,z-hz,z+hz]);}
  return g;}
