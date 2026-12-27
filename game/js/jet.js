// jet：ジェットパック（特別な道具）。マップで 行ったことの ある 町を えらぶと、ねんりょうを 1つ 使って 飛んで いく
// 仕様は 原作と 同じ：オオアミシティの どうぐやで 50,000円、ねんりょうは 800円（ジェットパックを 買うと どの どうぐやでも 買える）
// 使えるのは 外だけ。着くのは かいふくセンターの 前（とよっちょむらは じぶんの 家の 前、カモガワシティは 海の 上の エレベーターの 前）
/* 町の名前 → [マップ, 出てくる所, 出てくる所から 前へ ずらす 向き（-1＝うしろ）] */
const JET_TO={'とよっちょむら':['village','homeDoor',1],'ハナサキタウン':['hanasaki','center',1],'セセラギシティ':['seseragi','center',1],'ミライポート':['mirai','center',1],'ユノハマシティ':['yunohama','center',1],'タカネシティ':['takane','center',1],'オオアミシティ':['oami','center',1],'ぼうそうむら':['bousou','center',1],'カモガワシティ':['kamogawa','elev',-1],'チャンピオンスタジアム':['stadium','front',1]};
/* 外でも 飛べない 所：どうくつ・塔・海の底・はざまの 世界など */
const JET_NG=/^(cave|hazama|hz\d|twFloor|kamoSea|kamoRuins|towerRoof|hisui|skyway)$/;
function jetHas(){return (G.bag.jetpack||0)>0;}
/* いま その町へ 飛べるか。飛べる＝'ok'、だめなら 理由 */
function jetCan(a){const mp=G.map;if(!JET_TO[a])return '';if(wmBase(areaName())===a&&!(a==='カモガワシティ'&&G.mapName!=='kamogawa'))return 'いま この 町に いる。';
  if(!mp||mp.interior||JET_NG.test(G.mapName))return 'ここでは 使えない。外に 出てから 使おう。';if(player.st.boat)return '水の 上では 使えない。岸に 上がってから 使おう。';if(G.flags.raidOn&&!G.flags.villageAttack)return 'いまは 村を はなれられない！';
  if((G.bag.fuel||0)<1)return 'ねんりょうが ない。どうぐやで 買える。';return 'ok';}
/* マップの 説明の 中に 出す ボタン（worldmap.js の mapInfoH から） */
function jetBtnH(a){if(!jetHas()||!JET_TO[a]||!(G.visited||{})[a])return '';const c=jetCan(a);return '<button class="btn" id="mapJet" data-nav data-a="'+a+'" style="width:100%;margin:0 0 4px"'+(c==='ok'?'':' disabled')+'>ジェットパックで 飛ぶ</button><div class="msub" style="margin:0 0 10px">'+(c==='ok'?'ねんりょうを 1つ 使う（のこり '+G.bag.fuel+'）':c)+'</div>';}

/* ---------- 形：2本の タンクと ふき出し口、にぎり。主人公の 上半身に つける（縮める前の 大きさ） ---------- */
function jetPack(K){const bd={k:'paint',c:0xe9edf2,b:0.02,j:0},or={k:'paint',c:0xf07a26,b:0.02,j:0},dk={k:'metal',c:0x4a5260,j:0.02,b:0.015},mt={k:'metal',c:0xaeb8c4,j:0.02,b:0.01};
  K.box(0.34,0.46,0.12,0,0.30,0.03,dk);K.box(0.20,0.24,0.05,0,0.34,-0.05,or);K.box(0.10,0.05,0.03,0,0.40,-0.085,{k:'glow',c:0x8af0ff,b:0.008});
  [-1,1].forEach(s=>{K.lathe([[0,-0.02],[0.085,0.00],[0.145,0.05],[0.15,0.12]],14,s*0.20,0,-0.05,dk);K.lathe([[0.15,0.12],[0.158,0.16],[0.158,0.50]],14,s*0.20,0,-0.05,bd);K.lathe([[0.160,0.24],[0.166,0.25],[0.166,0.31],[0.160,0.32]],14,s*0.20,0,-0.05,or);K.lathe([[0.158,0.50],[0.150,0.57],[0.105,0.65],[0.045,0.69],[0,0.70]],14,s*0.20,0,-0.05,or);
    /* ふき出し口 */K.lathe([[0.07,-0.03],[0.085,-0.09],[0.125,-0.19],[0.110,-0.19],[0.06,-0.08]],14,s*0.20,0,-0.05,mt);
    /* 小さな 羽 */K.push(s*0.40,0.22,-0.06,0,0,-s*0.5);K.box(0.16,0.045,0.13,0,0,0,or);K.pop();
    /* 肩の ベルト */K.bar([s*0.13,0.52,0.06],[s*0.17,0.60,0.30],0.028,8,dk);
    /* にぎり */K.bar([s*0.33,0.10,0.00],[s*0.42,0.03,0.36],0.026,8,mt);K.bar([s*0.42,0.03,0.36],[s*0.42,0.16,0.42],0.034,8,{k:'cloth',c:0xc83a2a,j:0,b:0});});}
/* 店に かざる ときも 同じ 形 */
function jetMesh(par){const g=new THREE.Group();const m=pkPut(g,'jetpack',jetPack,0,0,0);m.material=PROPM_MOB;/* 主人公の まわりの のぞき穴で 透けない */par.add(g);return g;}

/* ---------- 炎と けむり ---------- */
const JET={g:null,fl:[],pf:[],i:0,k:0,sm:0};
function jetG(){const R=player.hero&&player.hero.rig,par=R?R.upper:player.inner;if(!JET.g){JET.g=jetMesh(par);
    [-1,1].forEach(s=>{const f=new THREE.Group();[[0.125,1.05,0xff4a08,0.80,0],[0.085,0.70,0xffa01e,0.92,0],[0.045,0.40,0xfff0b0,1,1]].forEach(([r,l,c,o,ad],n)=>{const g2=new THREE.ConeGeometry(r,l,12,1,true);g2.rotateX(Math.PI);g2.translate(0,-l/2,0);const m=new THREE.Mesh(g2,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:ad?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=7+n;f.add(m);});
      const h=new THREE.Sprite(new THREE.SpriteMaterial({map:suiHalo(),color:0xff6a18,transparent:true,opacity:0.45,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));h.position.y=-0.10;h.scale.set(0.9,0.9,1);f.add(h);f.position.set(s*0.20,-0.18,-0.05);f.visible=false;JET.g.add(f);JET.fl.push(f);});}
  if(JET.g.parent!==par)par.add(JET.g);if(R){JET.g.position.set(0,0.02,-0.36);JET.g.scale.setScalar(1);}else{JET.g.position.set(0,0.75,-0.30);JET.g.scale.setScalar(0.7);}return JET.g;}
function jetSmoke(x,y,z,vx,vy,vz,s,l){if(JET.pf.length<26){const m=suiPuff(fieldScene,0,0xf2f4f8);m.visible=false;JET.pf.push({m,t:9,l:1});}const q=JET.pf[JET.i=(JET.i+1)%JET.pf.length];Object.assign(q,{t:0,l,s,vx,vy,vz});if(q.m.parent!==fieldScene)fieldScene.add(q.m);q.m.position.set(x,y,z);q.m.visible=true;}
function jetSmokeTick(dt){JET.pf.forEach(q=>{if(!q.m.visible)return;q.t+=dt/q.l;if(q.t>=1){q.m.visible=false;return;}q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;q.vx*=1-1.6*dt;q.vz*=1-1.6*dt;const e=q.s*(0.55+1.25*Math.sqrt(q.t));q.m.scale.set(e*1.2,e,1);q.m.material.opacity=0.85*Math.min(1,q.t*8)*(1-q.t)*(1-q.t*0.4);});}
/* 音：点火・上昇・着地 */
function jetSfx(up,sec){if(typeof AC==='undefined'||!AC||muted||audioPageHidden)return;const t=AC.currentTime,N=Math.floor(AC.sampleRate*sec),b=AC.createBuffer(1,N,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*0.7+(Math.random()*2-1)*0.3;d[i]=l;}
  [['lowpass',up?260:900,up?1500:300,0.42],['bandpass',up?700:1700,up?3200:600,0.20]].forEach(([ty,a,z,g])=>{const s=AC.createBufferSource(),v=AC.createGain(),f=AC.createBiquadFilter();s.buffer=b;f.type=ty;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(z,t+sec);v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g,t+0.10);v.gain.setValueAtTime(g,t+sec*0.55);v.gain.exponentialRampToValueAtTime(0.0008,t+sec);s.connect(f);f.connect(v);v.connect(AC.destination);s.start(t);});}

/* ---------- 姿勢と 炎（fieldUpdate から。歩きの かわりに よばれる） ---------- */
/* st.jet＝{y:高さ, air:0〜1（空中の 姿勢）, fire:0〜1（炎）, cr:しゃがむ, g0:地面, pk:0〜1（背負う）} */
function jetStep(dt,t,c){const s=c.st,J=s.jet,p=c.grp.position;s.v=[0,0];s.vy=0;s.climb=false;s.sq+=(1-s.sq)*Math.min(1,dt*10);s.y=J.y;
  if(c.hero)heroAnim(c,dt,t,0,false,!!J.cr,false);else animRig(c,dt,t,0,false,!!J.cr,false);c.inner.scale.set(1+(1-s.sq)*0.12,1-(1-s.sq)*0.2,1+(1-s.sq)*0.12);c.inner.position.x=J.fire*(Math.sin(t*37)+Math.sin(t*23))*0.006;
  const w=J.air,sw=Math.sin(t*5.2)*0.05,mx=(o,k,v)=>{o.rotation[k]+=(v-o.rotation[k])*w;};
  if(c.hero){const R=c.hero.rig,h=J.pk;c.hero.st.idleT=0;
    mx(R.legL,'x',0.30+sw);mx(R.legR,'x',0.12-sw);mx(R.kneeL,'x',0.55-sw);mx(R.kneeR,'x',0.80+sw);mx(R.ankleL,'x',0.55);mx(R.ankleR,'x',0.60);R.legL.rotation.z+=0.06*w;R.legR.rotation.z-=0.06*w;R.upper.rotation.x+=(0.16-R.upper.rotation.x)*w;R.head.rotation.x+=((J.dn?0.22:-0.34)-R.head.rotation.x)*w;R.body.position.y+=(0-R.body.position.y)*w;
    /* 手は いつも にぎりへ */const hx=(o,k,v)=>{o.rotation[k]+=(v-o.rotation[k])*h;};[[R.armL,-1],[R.armR,1]].forEach(([o,q])=>{hx(o,'x',0.20);hx(o,'y',0);hx(o,'z',q*0.20);});hx(R.elbowL,'x',-1.35);hx(R.elbowR,'x',-1.35);}
  const g=jetG(),k=J.pk;g.visible=k>0.01;g.scale.setScalar((c.hero?1:0.7)*Math.max(0.001,k));jetCapeOn(k<0.02);
  JET.fl.forEach((f,i)=>{f.visible=J.fire>0.02;const q=J.fire*(0.86+0.14*Math.sin(t*61+i*2)+0.10*Math.sin(t*43+i));f.scale.set(0.75+0.35*q,Math.max(0.01,q*(1+0.35*w)),0.75+0.35*q);});
  /* けむり：地面の 近くでは まわりへ 広がり、高い 所では あとに のこる */if(J.fire>0.3){JET.sm+=dt;while(JET.sm>0.035){JET.sm-=0.035;const h=J.y-J.g0;if(h<2.6){const a=Math.random()*6.283,v=1.6+Math.random()*1.8;jetSmoke(p.x+Math.cos(a)*0.25,J.g0+0.22,p.z+Math.sin(a)*0.25,Math.cos(a)*v,0.25,Math.sin(a)*v,0.55+Math.random()*0.35,0.85+Math.random()*0.35);}else jetSmoke(p.x+(Math.random()-0.5)*0.3,J.y+0.15,p.z-0.2,0,-1.4,0,0.45,0.7);}}
  }
/* ジェットパックを 背負って いる あいだは、マントを しまう */
function jetCapeOn(v){const C=player.hero&&player.hero.cape;if(!C)return;C.maps.forEach(q=>{q.m.visible=v;});if(v&&!C.on)C.prevP=null;C.on=v;}
function jetOff(){player.st.jet=null;if(JET.g){JET.g.visible=false;JET.fl.forEach(f=>{f.visible=false;});}jetCapeOn(true);player.inner.position.x=0;}

/* 着く 場所：出入口の 少し 前で、まわりが 平らな 所 */
function jetSpot(mp,sp,dir){const f=[Math.sin(sp[2])*dir,Math.cos(sp[2])*dir],ok=(x,z)=>walkable(x,z,player)&&!isWater(x,z);for(const d of [1.5,1.9,1.1,0.7]){const x=sp[0]+f[0]*d,z=sp[1]+f[1]*d,h=groundAt(x,z);if([[0,0],[0.5,0],[-0.5,0],[0,0.5],[0,-0.5]].every(([a,b])=>ok(x+a,z+b)&&Math.abs(groundAt(x+a,z+b)-h)<0.3)&&!mp.triggers.some(q=>inR(q.r,x,z,0.4)))return [x,z];}return [sp[0],sp[1]];}

/* ---------- 飛ぶ ---------- */
async function jetFly(a){const T=JET_TO[a];if(!T||!jetHas()||jetCan(a)!=='ok'||!(G.visited||{})[a]||G.mode!=='field')return false;const s=player.st,p=player.grp.position,eo=k=>1-(1-k)*(1-k)*(1-k);
  kfHold();inp.crouch=false;refreshPills();if(s.y==null||s.y>groundAt(p.x,p.z)+0.05)s.y=groundAt(p.x,p.z);const fo=FOL.on,J=s.jet={y:s.y,g0:s.y,air:0,fire:0,cr:0,pk:0,dn:0};G.camZoom=0.8;toast('ジェットパックで '+a+'へ！',1300);sfx('sel');
  /* 背負う → 点火 → 上へ */await tween(0.30,k=>{J.pk=eo(k);});FOL.on=false;await wait(120);G.bag.fuel--;J.cr=1;jetSfx(true,2.2);await tween(0.55,k=>{J.fire=k*0.75;});J.cr=0;await tween(0.35,k=>{J.y=J.g0+0.45*eo(k);J.air=k;J.fire=0.75+0.25*k;});
  const y0=J.y,c0=[p.x,J.g0+0.3,p.z];G.shakeT=0.5;const up=tween(1.15,k=>{J.y=y0+15*Math.pow(k,2.3);G.camAt=[c0[0],c0[1]+Math.min(4.2,(J.y-J.g0)*0.42),c0[2]];});await wait(820);await fade(1);await up;
  /* 町へ */G.jetIn=true;try{await goMap(T[0],T[1],true);}finally{G.jetIn=false;}kfHold();const mp=G.map,sp=jetSpot(mp,mp.spawns[T[1]]||Object.values(mp.spawns)[0],T[2]),g0=groundAt(sp[0],sp[1]);p.set(sp[0],0,sp[1]);player.grp.rotation.y=0;s.safe=[sp[0],sp[1]];s.hop=0;s.vy=0;
  Object.assign(J,{y:g0+11,g0,air:1,fire:0.9,cr:0,pk:1,dn:1});s.jet=J;s.y=J.y;p.y=J.y;G.lastTrig=mp.triggers.map(q=>inR(q.r,sp[0],sp[1]));G.camZoom=G.camZ=0.88;G.camAt=[sp[0],g0+0.9,sp[1]];camT.set(sp[0],g0+0.9,sp[1]);jetSfx(false,1.9);
  const dn=tween(1.55,k=>{J.y=g0+11*Math.pow(1-k,2.2);J.fire=0.7+0.3*k;});await fade(0);await dn;J.air=0;J.cr=1;J.fire=0;s.sq=0.72;G.shakeT=0.35;sfx('bump');for(let i=0;i<9;i++){const q=i/9*6.283;jetSmoke(sp[0]+Math.cos(q)*0.3,g0+0.2,sp[1]+Math.sin(q)*0.3,Math.cos(q)*2.6,0.2,Math.sin(q)*2.6,0.7,0.8);}
  await wait(260);J.cr=0;await tween(0.26,k=>{J.pk=1-k;});jetOff();FOL.on=fo;kfEnd();/* 町の 名前と 自動セーブは areaTick（save.js）が 行う */if(mp.onEnter&&G.map===mp)await mp.onEnter();return true;}
