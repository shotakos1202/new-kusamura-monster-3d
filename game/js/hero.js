// hero：主人公（assets/models/hero/kusamon2-hero-motion.glb）
// 見た目だけを差し替える。移動速度・入力への反応・ジャンプの軌道は field.js のまま（ここは描画と動きの見た目だけ）。
// 動き：待機・歩き/走り（足が滑らない歩幅）・ジャンプ（上昇/下降）・着地・しゃがみ・はしご。肘と膝も曲げる。
// マント：cape_physics.js（添付の物理）。肩の2段を固定し、走り出し・急停止・ジャンプで裾が遅れて揺れる。GLBに焼き込んだマントの変形（モーフ）は使わない。
const HERO={S:0.70,HIP:1.10,LT:0.441,LS:0.4004,TICK:1/60-1e-6,G_GAME:20,ready:false};
// 読み込み前は今までの主人公（makePerson）を仮に表示する
function makeHero(){const c=makePerson({cape:true,sword:true,band:true,scarf:true});c.hero=null;
  if(typeof THREE.GLTFLoader==='function')heroLoad(c).catch(e=>console.warn('主人公モデルの読み込み失敗',e));return c;}
function heroLoad(c){return Promise.all([new Promise((ok,ng)=>new THREE.GLTFLoader().load('models/hero.gltf.json'+(typeof DATA_V==='string'?DATA_V:''),ok,undefined,ng)),
  fetch('models/hero-cape.json'+(typeof DATA_V==='string'?DATA_V:'')).then(r=>r.json())]).then(([gl,capeIn])=>{c.hero=heroBuild(gl.scene,capeIn);
  while(c.inner.children.length)c.inner.remove(c.inner.children[0]);c.inner.add(c.hero.root);HERO.ready=true;});}
function heroBuild(scene,capeIn){const H={},S=HERO.S;const root=new THREE.Group();root.scale.setScalar(S);root.position.y=-0.014*S;root.add(scene);H.root=root;
  const N0={};scene.traverse(o=>{if(o.name)N0[o.name]=N0[o.name]||o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
    // 焼き込みのマント変形は無効（リアルタイム物理で動かす）
    if(o.morphTargetInfluences){o.morphTargetInfluences.fill(0);o.geometry.morphAttributes={};o.morphTargetInfluences=undefined;o.morphTargetDictionary=undefined;if(o.material)o.material.morphTargets=false;}}});
  // GLTFLoader はノード名の空白を _ に、. を消す（Leg.L → LegL）ので、元の名前で引けるようにする
  const N=new Proxy(N0,{get:(o,k)=>o[k]||o[THREE.PropertyBinding.sanitizeNodeName(k)]});const body=N['Body'];scene.updateMatrixWorld(true);
  // 上半身の軸（腰の高さ）：脚以外を入れて、前傾しても脚は立ったままにする
  const upper=new THREE.Group();upper.name='HeroUpper';upper.position.set(0,HERO.HIP,0);body.add(upper);upper.updateMatrixWorld(true);
  body.children.slice().forEach(ch=>{if(ch!==upper&&ch!==N['Leg.L']&&ch!==N['Leg.R'])upper.attach(ch);});
  const R={body,upper,head:N['Head'],legL:N['Leg.L'],legR:N['Leg.R'],kneeL:N['Knee.L'],kneeR:N['Knee.R'],ankleL:N['Ankle.L'],ankleR:N['Ankle.R'],armL:N['Arm.L'],armR:N['Arm.R'],elbowL:N['Elbow.L'],elbowR:N['Elbow.R']};
  H.rig=R;H.st={ph:0,airW:0,cw:0,land:0,landK:0,wasAir:false,vyPrev:0,gw:0,lean:0,idleT:0};
  // マント：GLBのマントの頂点を、物理の格子（16段×23列）に対応させる
  const cg=N['Cape cloth'];const capeMeshes=[];cg.traverse(o=>{if(o.isMesh)capeMeshes.push(o);});
  const V=capeIn.vertices,cols=capeIn.columns,HIP=HERO.HIP;
  const restC=V.map(p=>[p[0],p[1],p[2]-HIP]);// 物理はキャラクター空間（X右・Y後ろ・Z上）、原点は上半身の軸
  const sim=createCapePhysicsFast({vertices:restC,columns:cols,pinned:capeIn.pinned});
  upper.updateMatrixWorld(true);const inv=new THREE.Matrix4();
  const maps=capeMeshes.map(m=>{m.updateMatrixWorld(true);const rel=new THREE.Matrix4().copy(upper.matrixWorld).invert().multiply(m.matrixWorld);const toLocal=new THREE.Matrix4().copy(rel).invert();
    const pos=m.geometry.attributes.position,idx=new Int32Array(pos.count),v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(rel);// 上半身の軸から見た位置
      let best=-1,bd=1e9;for(let g=0;g<restC.length;g++){const r=restC[g],d=(r[0]-v.x)**2+(-r[1]-v.z)**2+(r[2]-v.y)**2;if(d<bd){bd=d;best=g;}}idx[i]=best;}
    m.material=m.material.clone();m.material.side=THREE.DoubleSide;m.frustumCulled=false;pos.setUsage&&pos.setUsage(THREE.DynamicDrawUsage);return{m,idx,toLocal};});
  H.cape={sim,maps,acc:0,vel:null,velS:new THREE.Vector3(),accS:new THREE.Vector3(),ryPrev:null,w:0,wS:0,prevP:null,on:true,
    // 体のあたり（キャラクター空間・上半身の軸が原点）：胴、腰まわり。腕と膝は毎フレーム位置を入れる
    col:[{center:[0,0,1.42-HIP],radii:[0.36,0.235,0.46]},{center:[0,0,1.0-HIP],radii:[0.31,0.2,0.26]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.12,0.12,0.12]},{center:[0,0,0],radii:[0.12,0.12,0.12]},
      {center:[0,0,0],radii:[0.15,0.15,0.15]},{center:[0,0,0],radii:[0.15,0.15,0.15]},{center:[0,0,2.06-HIP],radii:[0.3,0.3,0.36]},{center:[0,0,0],radii:[0.2,0.25,0.18]},{center:[0,0,0],radii:[0.2,0.25,0.18]}],// 二の腕・頭（マントが頭の上を越えて前へ回らないように）
    tmp:new THREE.Vector3(),m4:new THREE.Matrix4()};
  heroCapeApply(H);if(!window.HERO_NOMERGE)heroMerge(R,new Set(capeMeshes));return H;}
// 描画の回数を減らす：同じ骨（頭・上半身・腕・脚…）に付いた部品を、マテリアルごとに1つにまとめる（形は変わらない）
function heroMerge(R,skip){const bones=[R.head,R.upper,R.armL,R.armR,R.elbowL,R.elbowR,R.legL,R.legR,R.kneeL,R.kneeR,R.ankleL,R.ankleR,R.body],bs=new Set(bones);R.body.updateMatrixWorld(true);
  const groups=new Map();R.body.traverse(o=>{if(!o.isMesh||skip.has(o))return;let b=o.parent;while(b&&!bs.has(b))b=b.parent;if(!b)return;const k=b.uuid+'|'+o.material.uuid;if(!groups.has(k))groups.set(k,{b,mat:o.material,ms:[]});groups.get(k).ms.push(o);});
  const inv=new THREE.Matrix4(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
  groups.forEach(({b,mat,ms})=>{if(ms.length<2)return;inv.copy(b.matrixWorld).invert();let nv=0,ni=0;ms.forEach(o=>{const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});
    const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),I=new Uint32Array(ni);let ov=0,oi=0;
    ms.forEach(o=>{const g=o.geometry,pa=g.attributes.position,na=g.attributes.normal;m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);
      for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);P[(ov+i)*3]=v.x;P[(ov+i)*3+1]=v.y;P[(ov+i)*3+2]=v.z;if(na){v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();Nn[(ov+i)*3]=v.x;Nn[(ov+i)*3+1]=v.y;Nn[(ov+i)*3+2]=v.z;}}
      if(g.index){for(let i=0;i<g.index.count;i++)I[oi+i]=g.index.getX(i)+ov;oi+=g.index.count;}else{for(let i=0;i<pa.count;i++)I[oi+i]=ov+i;oi+=pa.count;}ov+=pa.count;o.parent.remove(o);g.dispose();});
    const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(P,3));ng.setAttribute('normal',new THREE.BufferAttribute(Nn,3));ng.setIndex(new THREE.BufferAttribute(I,1));
    const mesh=new THREE.Mesh(ng,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.name='merged';b.add(mesh);});}

/* ---------- 歩き・走り：足が滑らない歩幅（接地中の足が地面に対して止まるように腿の角度を決める） ---------- */
const heroFootZ=(a,k)=>HERO.LT*Math.sin(a)+HERO.LS*Math.sin(a-k);
const heroFootDrop=(a,k)=>HERO.LT*Math.cos(a)+HERO.LS*Math.cos(a-k);
function heroSolveA(z,k){let a=Math.asin(Math.max(-0.95,Math.min(0.95,z/(HERO.LT+HERO.LS))))+k*0.45;for(let i=0;i<6;i++){const f=heroFootZ(a,k)-z,d=HERO.LT*Math.cos(a)+HERO.LS*Math.cos(a-k);a-=f/Math.max(0.2,d);}return a;}
// u：0〜1（足ごとの周期）。β までが接地、残りが振り出し。
// 接地中は「実際に進んだ距離」だけ足を後ろへ送る（速さが変わっても足が地面に止まったまま）。振り出しは離れた角度から前の A へ。
// 振り出しの足の前後は3次曲線（離れる時と着く時の速さを接地中と同じにして、着く瞬間に地面に対して止まるように）
function heroLeg(g,u,A,beta,kb,dz,m){const zmax=0.95*(HERO.LT+HERO.LS);
  if(u<beta){if(!g.inSt){g.inSt=true;g.z=heroFootZ(A,kb);}else g.z=Math.max(-zmax,g.z-dz);const a=heroSolveA(g.z,kb);g.a=a;return{a,k:kb,st:true,s:u/beta};}
  if(g.inSt||g.z0==null){g.inSt=false;g.z0=g.z==null?heroFootZ(-A,kb):g.z;}const s=(u-beta)/(1-beta),z1=heroFootZ(A,kb),s2=s*s,s3=s2*s;
  const m1=Math.max(m,-2.5*Math.max(0.05,z1-g.z0));/* 離れる時は0、着く時は接地中と同じ速さで後ろへ（少し前へ出してから引き戻して着く） */const z=(2*s3-3*s2+1)*g.z0+(-2*s3+3*s2)*z1+(s3-s2)*m1;g.z=z;const a=heroSolveA(Math.max(-zmax,Math.min(zmax,z)),kb);g.a=a;return{a,k:kb,st:false,s};}
const heroMix=(a,b,w)=>a+(b-a)*w;

/* ---------- 毎フレームの動き（field.js の animRig のかわり） ---------- */
function heroAnim(c,dt,t,spd,air,cr,dash){const H=c.hero,R=H.rig,st=H.st,S=HERO.S,s=c.st,k=Math.min(1,dt*14);
  const v=air?0:spd,runF=Math.max(0,Math.min(1,(v-2.2)/4)),cw=(st.cw+=((cr&&!air?1:0)-st.cw)*Math.min(1,dt*10));
  // 着地：空中→地面になった瞬間、落ちる速さで膝を沈める
  if(st.wasAir&&!air){st.landK=Math.min(1,Math.max(0,(-st.vyPrev-2)/12));st.land=st.landK>0.02?1:0;}st.wasAir=air;st.vyPrev=s.vy||0;st.land=Math.max(0,st.land-dt/0.32);
  st.airW+=((air?1:0)-st.airW)*Math.min(1,dt*(air?16:22));st.gw+=((v>0.25?1:0)-st.gw)*Math.min(1,dt*10);
  // 歩幅と足の回転：歩数（周期/秒）と接地の割合から、接地中の足の移動量がちょうど進んだ距離になる腿の振り幅 A を決める
  const kb=0.10+0.14*runF+0.95*cw,K=0.55+0.85*runF;let cad=0.95+0.17*v,beta=v<2?0.62:heroMix(0.62,0.34,Math.min(1,(v-2)/4.2)),A=0;
  if(v>0.05){const z0=v*beta/cad/S/2;A=heroSolveA(z0,kb);const Amax=0.9;if(A>Amax){A=Amax;cad=v*beta/(2*heroFootZ(A,kb)*S);}st.ph=(st.ph+cad*dt)%1;}
  // 歩き出し：左足は体の真下で接地の途中、右足は振り出しの始めから（最初の一歩が大股にならない）
  if(v>0.25&&!st.moving){st.moving=true;st.ph=beta*0.5;st.gL={inSt:true,z:heroFootZ(0.04,kb)};st.gR={inSt:false,z0:heroFootZ(0.04,kb),z:heroFootZ(0.04,kb)};}
  if(v<0.05){st.stopT=(st.stopT||0)+dt;if(st.stopT>0.25)st.moving=false;}else st.stopT=0;
  st.gL=st.gL||{};st.gR=st.gR||{};const dz=v*dt/S,mz=-(v/S)*(1-beta)/Math.max(0.1,cad);const L=heroLeg(st.gL,st.ph,A,beta,kb,dz,mz),Rr=heroLeg(st.gR,(st.ph+0.5)%1,A,beta,kb,dz,mz),gw=st.gw;
  // 腰の高さ（歩き/走り）：接地している足の長さ。両足が浮く瞬間は、離れる時と着く時の高さをつないで少し弧を描く
  let gd;if(L.st||Rr.st)gd=Math.max(L.st?heroFootDrop(L.a,kb):0,Rr.st?heroFootDrop(Rr.a,kb):0);
  else{const f=Math.max(0,Math.min(1,((st.ph%0.5)-beta)/Math.max(0.01,0.5-beta))),tf=(0.5-beta)/Math.max(0.1,cad);gd=heroMix(heroFootDrop(-A,kb),heroFootDrop(A,kb),f)+Math.min(0.06,4.9*tf*tf*0.5)/S*Math.sin(Math.PI*f);}
  // 振り出す足：地面から一定の高さだけ上げるように膝の曲げを決める（つま先が地面をこすらない・着く直前に滑らない）
  const hc=(0.05+0.05*runF+0.03*cw)/S,swingK=lg=>{if(lg.st)return;const tgt=gd-hc*Math.pow(Math.sin(Math.PI*lg.s),0.7),x=Math.max(-1,Math.min(1,(tgt-HERO.LT*Math.cos(lg.a))/HERO.LS));/* 膝を曲げるほど足が上がるのは、すねが後ろへ倒れる向きのときだけ。前へ振り出している足は膝を kb のまま（体の高さの方で地面より上に保つ） */lg.k=(lg.a-kb<=0.02||heroFootDrop(lg.a,kb)<=tgt)?Math.max(kb,lg.a+Math.acos(x)):kb;if(heroFootDrop(lg.a,kb)<=tgt)lg.k=kb;};
  swingK(L);swingK(Rr);
  // 待機（止まっている）：重心を少し動かし、呼吸する
  st.idleT=v>0.25?0:st.idleT+dt;const br=Math.sin(t*2.1),idleA=0.03*Math.sin(t*0.6),ck=0.12+0.95*cw;
  let aL=heroMix(0.45*cw,L.a,gw),kL=heroMix(ck,L.k,gw),aR=heroMix(0.45*cw,Rr.a,gw),kR=heroMix(ck,Rr.k,gw);// 待機中の脚は動かさない（足が地面からずれない）
  // 空中：上昇は膝を抱え、下降は脚をのばして着地にそなえる
  const up=(s.vy||0)>0;const aw=st.airW;aL=heroMix(aL,up?0.85:0.38,aw);kL=heroMix(kL,up?1.3:0.5,aw);aR=heroMix(aR,up?-0.12:-0.05,aw);kR=heroMix(kR,up?0.65:0.22,aw);
  // 着地の沈み込み
  const le=st.land>0?Math.sin(Math.min(1,st.land*1.15)*Math.PI*0.5)*st.landK:0;aL+=0.42*le;aR+=0.42*le;kL+=0.95*le;kR+=0.95*le;
  // 脚へ反映（腿は前がマイナス、膝は後ろへ曲がるのがプラス、足首は足裏を地面と平行に）
  R.legL.rotation.x=-aL;R.kneeL.rotation.x=kL;R.legR.rotation.x=-aR;R.kneeR.rotation.x=kR;
  // 振り出しの終わりはつま先を少し上げる（かかとから着く。つま先を下げると地面をこする）
  const toeL=(!L.st&&gw>0.5&&aw<0.5)?-0.18*L.s*L.s:0,toeR=(!Rr.st&&gw>0.5&&aw<0.5)?-0.18*Rr.s*Rr.s:0;
  R.ankleL.rotation.x=(aL-kL)*(1-aw*0.6)+toeL+aw*0.35;R.ankleR.rotation.x=(aR-kR)*(1-aw*0.6)+toeR+aw*0.35;
  // 体の高さ：接地している足が地面にのるように（腰を下げる）
  let drop=0.84;if(aw<0.99){const dl=heroFootDrop(aL,kL),dr=heroFootDrop(aR,kR);const sl=gw>0.5?(L.st?1:0):1,sr=gw>0.5?(Rr.st?1:0):1;
    // どちらの足も地面より下に行かない高さ（接地中の足がいちばん長い）。両足が浮いている走りの一瞬は少し上へ
    drop=Math.max(dl,dr);if(gw>0.5&&!L.st&&!Rr.st)drop=Math.max(drop,heroMix(drop,gd,1-aw));}
  const bodyY=heroMix(drop-0.84,0,aw);
  // 上半身：走ると前傾、しゃがむと前かがみ、加速・急停止で少し前後へ
  const accF=H.cape.accF||0;st.lean+=((0.04+0.2*runF+0.32*cw+Math.max(-0.12,Math.min(0.12,accF*0.012)))-st.lean)*k;
  R.body.position.y=bodyY;R.upper.rotation.x=st.lean+(air?(up?-0.06:0.05):0);R.upper.rotation.y=gw*0.1*runF*Math.sin(st.ph*Math.PI*2);R.upper.position.y=HERO.HIP+(1-gw)*br*0.006*(1-aw);
  R.head.rotation.x=-st.lean*0.55;R.head.rotation.y+=(0-R.head.rotation.y)*k;
  // 腕：反対の脚と逆に振る。走るほど肘を曲げる。空中は少し広げる
  const swing=0.85+0.5*runF,fL=heroMix(0.02*br,-Rr.a*swing*0.9,gw)*(1-aw),fR=heroMix(-0.02*br,-L.a*swing*0.9,gw)*(1-aw);
  const ex=0.22+1.0*runF+0.3*cw,bk=0.4;/* 腕を後ろへ振りすぎると肩口がマントを突き抜けるので、後ろは bk まで */R.armL.rotation.x=Math.min(bk,heroMix(-fL,up?-0.55:-0.25,aw)-0.1*le);R.armR.rotation.x=Math.min(bk,heroMix(-fR,up?0.15:-0.2,aw)-0.1*le);
  R.armL.rotation.z=-(0.07+0.05*runF+aw*(up?0.32:0.55)+0.15*le);R.armR.rotation.z=(0.07+0.05*runF+aw*(up?0.32:0.55)+0.15*le);
  R.elbowL.rotation.x=-Math.max(0.1,heroMix(ex+Math.max(0,fL)*0.5,up?0.9:0.55,aw));R.elbowR.rotation.x=-Math.max(0.1,heroMix(ex+Math.max(0,fR)*0.5,up?0.9:0.55,aw));
  heroCape(c,dt,t,v);}
// はしご：手を交互に上へ、膝を曲げて足をかける
function heroClimb(c,dt,ph){const R=c.hero.rig,sn=Math.sin(ph);R.legL.rotation.x=-(0.55+sn*0.4);R.legR.rotation.x=-(0.55-sn*0.4);R.kneeL.rotation.x=0.95+sn*0.45;R.kneeR.rotation.x=0.95-sn*0.45;
  R.ankleL.rotation.x=0.3;R.ankleR.rotation.x=0.3;R.armL.rotation.x=-(2.55+sn*0.3);R.armR.rotation.x=-(2.55-sn*0.3);R.armL.rotation.z=-0.12;R.armR.rotation.z=0.12;R.elbowL.rotation.x=-(0.45-sn*0.3);R.elbowR.rotation.x=-(0.45+sn*0.3);
  R.upper.rotation.set(0,0,0);R.upper.position.y=HERO.HIP;R.body.position.y=heroFootDrop(0.55,0.95)-0.84;R.head.rotation.x=-0.25;heroCape(c,dt,0,0);}

/* ---------- マント（リアルタイム物理） ---------- */
function heroCape(c,dt,t,v){const H=c.hero,C=H.cape,R=H.rig;if(!C.on||dt<=0)return;const p=c.grp.position;
  // 体の速さ・加速度（世界）→ 上半身から見た向きへ。ゲームの重力は20なので、物理の9.81に合わせて縮める
  if(!C.prevP||p.distanceTo(C.prevP)>2.5){C.prevP=p.clone();C.velS.set(0,0,0);C.accS.set(0,0,0);C.ryPrev=c.grp.rotation.y;C.w=C.wS=0;C.sim.reset();C.acc=0;heroCapeApply(H);return;}
  const vel=C.tmp.copy(p).sub(C.prevP).divideScalar(dt);C.prevP.copy(p);const ks=Math.min(1,dt*20);
  const ax=(vel.x-C.velS.x)/dt,ay=(vel.y-C.velS.y)/dt,az=(vel.z-C.velS.z)/dt;C.velS.lerp(vel,ks);
  C.accS.x+=(ax*ks-C.accS.x)*0.5;C.accS.y+=(ay*ks-C.accS.y)*0.5;C.accS.z+=(az*ks-C.accS.z)*0.5;
  let dr=c.grp.rotation.y-C.ryPrev;dr=Math.atan2(Math.sin(dr),Math.cos(dr));C.ryPrev=c.grp.rotation.y;const w=dr/dt;const al=(w-C.wS)/dt;C.wS+=(w-C.wS)*ks;
  const ry=c.grp.rotation.y,cy=Math.cos(ry),sy=Math.sin(ry),kk=9.81/HERO.G_GAME,lim=v=>Math.max(-25,Math.min(25,v));
  // 世界→体（向き）：右= (cos,-sin)、前= (sin,cos)
  // 前後の急な減速はマントが頭の上まで回らないよう少し強めに抑える
  const aR=lim(C.accS.x*cy-C.accS.z*sy),aF=Math.max(-14,Math.min(18,C.accS.x*sy+C.accS.z*cy)),aU=lim(C.accS.y);C.accF=aF;
  const vF=C.velS.x*sy+C.velS.z*cy,vR=C.velS.x*cy-C.velS.z*sy;
  // 上半身の前傾 θ：重力と加速度を上半身の向きへ回す（キャラクター空間 X右・Y後ろ・Z上）
  const th=R.upper.rotation.x,ct=Math.cos(th),stt=Math.sin(th);
  const toUp=(f,u)=>[f*ct-u*stt,f*stt+u*ct];// 前・上 → 上半身の前・上
  const [gF,gU]=toUp(0,-9.81),[aF2,aU2]=toUp(aF*kk,aU*kk);
  const acc=[aR*kk,-aF2,aU2];acc[0]+=0-0;acc[1]+=-(-gF);acc[2]+=-9.81-gU;// acc = [0,0,-9.81] - g(上半身) + a(上半身)
  const br=0.35;acc[0]-=lim(al)*br*0.15;acc[1]-=C.wS*C.wS*br*0.6;
  const airflow=1.25*Math.max(0,vF)+0.4*Math.abs(vR)+0.6*Math.max(0,-C.velS.y)*0;
  // 腕・膝のあたり：毎フレーム、上半身から見た位置を入れる
  const col=C.col,up=R.upper,m4=C.m4.copy(up.matrixWorld).invert(),q=new THREE.Vector3();
  const put=(o,i,off)=>{q.set(0,off||0,0);o.localToWorld(q);q.applyMatrix4(m4);col[i].center[0]=q.x;col[i].center[1]=-q.z;col[i].center[2]=q.y;};
  c.grp.updateMatrixWorld(true);put(R.elbowL,2);put(R.elbowR,3);put(R.elbowL,4,-0.27);put(R.elbowR,5,-0.27);put(R.kneeL,6);put(R.kneeR,7);put(R.armL,8,-0.2);put(R.armR,9,-0.2);put(R.armL,11,-0.06);put(R.armR,12,-0.06);
  C.acc+=Math.min(dt,0.1);let n=0;while(C.acc>=HERO.TICK&&n<3){C.sim.step(HERO.TICK,{acceleration:acc,airflow,colliders:col});C.acc-=HERO.TICK;n++;}if(n>=3)C.acc=0;
  heroCapeApply(H);}
function heroCapeApply(H){const C=H.cape,P=C.sim.points,HIP=HERO.HIP,v=new THREE.Vector3();
  C.maps.forEach(({m,idx,toLocal})=>{const pos=m.geometry.attributes.position;for(let i=0;i<idx.length;i++){const g=P[idx[i]];v.set(g[0],g[2],-g[1]).applyMatrix4(toLocal);pos.setXYZ(i,v.x,v.y,v.z);}
    pos.needsUpdate=true;m.geometry.computeVertexNormals();});}
