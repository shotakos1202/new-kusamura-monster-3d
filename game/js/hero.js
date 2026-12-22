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
  // 肌：色白のまま、ほんの少し肌色に寄せる（そのままだとゲームの光で白っぽく見える）
  // ゲームの画面は ACES のトーンマップで明るい色ほど色が抜けるので、元の色（明るい肌）では白っぽく見える。少し濃いめの肌色にしておく
  const warm=new THREE.Color(0.70,0.40,0.26),skinDone=new Set();
  if(typeof personLook==='function')personLook(scene,true);/* 体はカクカク・顔だけ滑らか（肌の色寄せはこのあと。顔用に分けたマテリアルにも効く） */
  const N0={};scene.traverse(o=>{if(o.name)N0[o.name]=N0[o.name]||o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
    if(o.material&&/^(Skin|Ear)$/.test(o.material.name)&&!skinDone.has(o.material)){o.material.color.lerp(warm,o.material.name==='Ear'?0.6:0.85);skinDone.add(o.material);}
    // 焼き込みのマント変形は無効（リアルタイム物理で動かす）
    if(o.morphTargetInfluences){o.morphTargetInfluences.fill(0);o.geometry.morphAttributes={};o.morphTargetInfluences=undefined;o.morphTargetDictionary=undefined;if(o.material)o.material.morphTargets=false;}}});
  // GLTFLoader はノード名の空白を _ に、. を消す（Leg.L → LegL）ので、元の名前で引けるようにする
  const N=new Proxy(N0,{get:(o,k)=>o[k]||o[THREE.PropertyBinding.sanitizeNodeName(k)]});const body=N['Body'];scene.updateMatrixWorld(true);
  // 上半身の軸（腰の高さ）：脚以外を入れて、前傾しても脚は立ったままにする
  const upper=new THREE.Group();upper.name='HeroUpper';upper.position.set(0,HERO.HIP,0);body.add(upper);upper.updateMatrixWorld(true);
  body.children.slice().forEach(ch=>{if(ch!==upper&&ch!==N['Leg.L']&&ch!==N['Leg.R'])upper.attach(ch);});
  const R={body,upper,head:N['Head'],legL:N['Leg.L'],legR:N['Leg.R'],kneeL:N['Knee.L'],kneeR:N['Knee.R'],ankleL:N['Ankle.L'],ankleR:N['Ankle.R'],armL:N['Arm.L'],armR:N['Arm.R'],elbowL:N['Elbow.L'],elbowR:N['Elbow.R']};
  H.rig=R;H.face=typeof faceFind==='function'?faceFind(scene):null;H.st={ph:0,airW:0,cw:0,land:0,landK:0,wasAir:false,vyPrev:0,gw:0,lean:0,idleT:0};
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
function heroMerge(R,skip){const fx=[];R.head.traverse(o=>{if(o.name==='Eyes'||/^Face_[a-z]+$/.test(o.name))fx.push(o);});/* 表情の 部品は まとめない */const bones=[...fx,R.head,R.upper,R.armL,R.armR,R.elbowL,R.elbowR,R.legL,R.legR,R.kneeL,R.kneeR,R.ankleL,R.ankleR,R.body],bs=new Set(bones);R.body.updateMatrixWorld(true);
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
// 2本の骨（腿・すね）の逆運動学：腰から見た足首の位置（前 z・下 h）→ 腿の角度 a（前がプラス）と膝の曲げ k
function heroIK(z,h){const Lt=HERO.LT,Ls=HERO.LS,d=Math.min(Math.hypot(z,h),0.999*(Lt+Ls)),ck=Math.max(-1,Math.min(1,(Lt*Lt+Ls*Ls-d*d)/(2*Lt*Ls))),k=Math.PI-Math.acos(ck),
  ca=Math.max(-1,Math.min(1,(Lt*Lt+d*d-Ls*Ls)/(2*Lt*Math.max(1e-4,d))));return{a:Math.atan2(z,h)+Math.acos(ca),k};}
// u：0〜1（足ごとの周期）。β までが接地、残りが振り出し。腰の高さ H はほぼ一定（上下のブレを小さく）にして、足の位置から膝と腿を決める。
// 接地中は「実際に進んだ距離」だけ足を後ろへ送る（足が地面に止まったまま）。振り出しは3次曲線で前へ（着く時は接地中と同じ速さで後ろへ動き、地面に対して止まる）
function heroLeg(g,u,beta,z0,dz,m,H,hc){const zmax=0.9*Math.sqrt(Math.max(0.01,(0.999*(HERO.LT+HERO.LS))**2-H*H));
  if(u<beta){g.lock=false;if(!g.inSt){g.inSt=true;g.z=z0;}else g.z=Math.max(-zmax,g.z-dz);const q=heroIK(g.z,H);return{a:q.a,k:q.k,st:true,s:u/beta};}
  // 振り出しの最後で足が地面に着いたら、そこで止める（その後は接地と同じに後ろへ送る）
  if(g.lock){g.z=Math.max(-zmax,g.z-dz);const q=heroIK(g.z,H);return{a:q.a,k:q.k,st:true,s:0};}
  if(g.inSt||g.z0==null){g.inSt=false;g.z0=g.z==null?-z0:g.z;}const s=(u-beta)/(1-beta),s2=s*s,s3=s2*s,m1=Math.max(m,-2.5*Math.max(0.05,z0-g.z0));
  const z=(2*s3-3*s2+1)*g.z0+(-2*s3+3*s2)*z0+(s3-s2)*m1;g.z=z;const lift=hc*Math.pow(Math.sin(Math.PI*s),0.7);
  if(s>0.75&&lift<0.006){g.lock=true;g.inSt=true;}const q=heroIK(Math.max(-zmax,Math.min(zmax,z)),H-lift);return{a:q.a,k:q.k,st:g.lock,s};}
const heroMix=(a,b,w)=>a+(b-a)*w;

/* ---------- 毎フレームの動き（field.js の animRig のかわり） ---------- */
function heroAnim(c,dt,t,spd,air,cr,dash){const H=c.hero,R=H.rig,st=H.st,S=HERO.S,s=c.st,k=Math.min(1,dt*14);
  const v=air?0:spd,runF=Math.max(0,Math.min(1,(v-2.2)/4)),cw=(st.cw+=((cr&&!air?1:0)-st.cw)*Math.min(1,dt*10));
  // 着地：空中→地面になった瞬間、落ちる速さで膝を沈める
  if(st.wasAir&&!air){st.landK=Math.min(1,Math.max(0,(-st.vyPrev-2)/12));st.land=st.landK>0.02?1:0;}st.wasAir=air;st.vyPrev=s.vy||0;st.land=Math.max(0,st.land-dt/0.32);
  st.airW+=((air?1:0)-st.airW)*Math.min(1,dt*(air?16:22));st.gw+=((v>0.25?1:0)-st.gw)*Math.min(1,dt*10);
  // 歩幅と足の回転：接地中に足が動く範囲（±z0）を小さめにおさえ、そのぶん歩数で速さを出す（大股だと腰が上下に大きく揺れる）
  let beta=v<1.6?0.6:heroMix(0.6,0.36,Math.min(1,(v-1.6)/1.8));if(v>3.4)beta=heroMix(0.36,0.3,Math.min(1,(v-3.4)/2.8));
  let cad=0.95+0.17*v,z0=0;const z0max=0.32+0.03*v;
  if(v>0.05){z0=v*beta/cad/S/2;if(z0>z0max){z0=z0max;cad=v*beta/(2*z0*S);}st.ph=(st.ph+cad*dt)%1;}
  // 腰の高さ：接地の端（足がいちばん前・後ろ）でも足が届く高さ。速さが変わってもなめらかに変える。上下の揺れはごく小さく
  const L0=0.985*(HERO.LT+HERO.LS),Ht=Math.sqrt(Math.max(0.2,L0*L0-z0*z0))-0.2*cw;st.H=st.H==null?Ht:st.H+(Ht-st.H)*Math.min(1,dt*5);
  const Hg=st.H-(0.006+0.006*runF)/S*(0.5-0.5*Math.cos(st.ph*Math.PI*4));// 1歩ごとに少しだけ沈む（約1cm）
  const hc=(0.05+0.04*runF+0.02*cw)/S;
  if(v>0.25&&!st.moving){st.moving=true;st.ph=beta*0.5;st.gL={inSt:true,z:0};st.gR={inSt:false,z0:0,z:0};}
  if(v<0.05){st.stopT=(st.stopT||0)+dt;if(st.stopT>0.25)st.moving=false;}else st.stopT=0;
  st.gL=st.gL||{};st.gR=st.gR||{};const dz=v*dt/S,mz=-(v/S)*(1-beta)/Math.max(0.1,cad);
  const L=heroLeg(st.gL,st.ph,beta,z0,dz,mz,Hg,hc),Rr=heroLeg(st.gR,(st.ph+0.5)%1,beta,z0,dz,mz,Hg,hc),gw=st.gw,kb=0.12+0.95*cw;
  // 待機（止まっている）：重心を少し動かし、呼吸する
  st.idleT=v>0.25?0:st.idleT+dt;const br=Math.sin(t*2.1),idleA=0.03*Math.sin(t*0.6),ck=0.12+0.95*cw;
  let aL=heroMix(0.45*cw,L.a,gw),kL=heroMix(ck,L.k,gw),aR=heroMix(0.45*cw,Rr.a,gw),kR=heroMix(ck,Rr.k,gw);// 待機中の脚は動かさない（足が地面からずれない）
  // 空中：上昇は膝を抱え、下降は脚をのばして着地にそなえる
  const up=(s.vy||0)>0;const aw=st.airW;aL=heroMix(aL,up?0.85:0.38,aw);kL=heroMix(kL,up?1.3:0.5,aw);aR=heroMix(aR,up?-0.12:-0.05,aw);kR=heroMix(kR,up?0.65:0.22,aw);
  // 着地の沈み込み
  const le=st.land>0?Math.sin(Math.min(1,st.land*1.15)*Math.PI*0.5)*st.landK:0;aL+=0.42*le;aR+=0.42*le;kL+=0.95*le;kR+=0.95*le;
  // 脚へ反映（腿は前がマイナス、膝は後ろへ曲がるのがプラス、足首は足裏を地面と平行に）
  R.legL.rotation.x=-aL;R.kneeL.rotation.x=kL;R.legR.rotation.x=-aR;R.kneeR.rotation.x=kR;
  // 振り出しの後半はつま先を少し上げる（つま先を下げると地面をこする）
  const toeL=(!L.st&&gw>0.5&&aw<0.5)?-0.14*Math.sin(Math.PI*L.s)*L.s:0,toeR=(!Rr.st&&gw>0.5&&aw<0.5)?-0.14*Math.sin(Math.PI*Rr.s)*Rr.s:0;// 着く瞬間には足裏が平らに戻る
  R.ankleL.rotation.x=(aL-kL)*(1-aw*0.6)+toeL+aw*0.35;R.ankleR.rotation.x=(aR-kR)*(1-aw*0.6)+toeR+aw*0.35;
  // 体の高さ：接地している足が地面にのるように（腰を下げる）
  let drop=0.84;if(aw<0.99){const dl=heroFootDrop(aL,kL),dr=heroFootDrop(aR,kR),fk=Math.max(dl,dr);
    // 歩き・走りは一定に近い腰の高さ（Hg）。止まる・着地は脚の形から（どちらの足も地面より下に行かない高さ）
    drop=heroMix(fk,Hg,Math.max(0,Math.min(1,gw*1.2-0.2))*(1-le));}
  const bodyY=heroMix(drop-0.84,0,aw);
  // 上半身：走ると前傾、しゃがむと前かがみ、加速・急停止で少し前後へ
  const accF=H.cape.accF||0;st.lean+=((0.04+0.2*runF+0.32*cw+Math.max(-0.12,Math.min(0.12,accF*0.012)))-st.lean)*k;
  R.body.position.y=bodyY;R.upper.rotation.x=st.lean+(air?(up?-0.06:0.05):0);R.upper.rotation.y=-gw*(0.03+0.06*runF)*Math.cos(st.ph*Math.PI*2);/* 前へ出た腕の側の肩が少し前へ */R.upper.position.y=HERO.HIP+(1-gw)*br*0.006*(1-aw);
  R.head.rotation.x=-st.lean*0.55;R.head.rotation.y+=(-R.upper.rotation.y-R.head.rotation.y)*k;
  // 腕：歩く周期に合わせてなめらかに振る（右脚が前に出たとき左腕が前）。前へは大きく、後ろへは小さく（肩口がマントを突き抜けない）。
  // 走るほど振りを大きく・肘を深く。前へ振るときに肘を少し曲げ、腕を少し内へ。速さが変わっても振り幅はなめらかに変える
  const armA=(st.armA=(st.armA||0)+(((v>0.25?0.28+0.1*Math.min(v,3.4)+0.12*runF:0)*(1-0.5*cw))-(st.armA||0))*Math.min(1,dt*6));
  const cyc=Math.cos(Math.PI*2*st.ph),cL=-cyc,cR=cyc,fw=c=>0.75*c+0.25*c*c;// fw：前は1、後ろは半分（つなぎ目もなめらか）
  const fL=(armA*fw(cL)+0.02*br*(1-gw))*(1-aw),fR=(armA*fw(cR)-0.02*br*(1-gw))*(1-aw);
  const ex=0.18+0.25*Math.min(1,v/3.4)+0.75*runF+0.3*cw;
  R.armL.rotation.x=heroMix(-fL,up?-0.55:-0.25,aw)-0.1*le;R.armR.rotation.x=heroMix(-fR,up?0.15:-0.2,aw)-0.1*le;
  R.armL.rotation.y=0.25*Math.max(0,fL)*(1-aw);R.armR.rotation.y=-0.25*Math.max(0,fR)*(1-aw);
  R.armL.rotation.z=-(0.06+0.04*runF+aw*(up?0.32:0.55)+0.15*le);R.armR.rotation.z=(0.06+0.04*runF+aw*(up?0.32:0.55)+0.15*le);
  R.elbowL.rotation.x=-Math.max(0.1,heroMix(ex+Math.max(0,fL)*0.45,up?0.9:0.55,aw));R.elbowR.rotation.x=-Math.max(0.1,heroMix(ex+Math.max(0,fR)*0.45,up?0.9:0.55,aw));
  heroCape(c,dt,t,v);}
// はしご：手を交互に上へ、膝を曲げて足をかける
function heroClimb(c,dt,ph){const R=c.hero.rig,sn=Math.sin(ph);R.armL.rotation.y=R.armR.rotation.y=0;R.legL.rotation.x=-(0.55+sn*0.4);R.legR.rotation.x=-(0.55-sn*0.4);R.kneeL.rotation.x=0.95+sn*0.45;R.kneeR.rotation.x=0.95-sn*0.45;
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
