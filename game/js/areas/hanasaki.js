// areas/hanasaki：ハナサキタウン（花の町・ジム1）と、その建物の中
// 町の座標：南（z=0）が1ばんどうろ、北（z=-48）が まよいの もり。道は石畳。

/* ---------- 町の中で使う部品 ---------- */
// 石畳（道として登録するので、草むら・エンカウントは出ない）
/* 石畳の 模様（色ごとに 1枚 作って 使い回す）。砂浜の 色なら 砂の 模様 */
const paveTex={};function paveT(col){if(paveTex[col])return paveTex[col];const c0=new THREE.Color(col),sand=col==='#e8d8a8';const css=(k)=>'#'+c0.clone().multiplyScalar(k).getHexString();const nz=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.globalAlpha=a;g.fillStyle=i%2?'#ffffff':'#4a4030';g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(0.6,2),0,7);g.fill();}g.globalAlpha=1;};
  return paveTex[col]=tex(col==='#e8d8a8'?256:512,col==='#e8d8a8'?256:512,(g,w,h)=>{if(sand){g.fillStyle=col;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.globalAlpha=0.10;g.strokeStyle=y%32?'#ffffff':'#a8895a';g.lineWidth=5;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x/w*Math.PI*4+y)*5);g.stroke();}g.globalAlpha=1;nz(g,w,h,900,0.14);return;}
    g.fillStyle=css(0.50);g.fillRect(0,0,w,h);/* 目地の 土と コケ */for(let i=0;i<900;i++){g.globalAlpha=0.35;g.fillStyle=i%3?'#4a4a34':'#5a7a38';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,4));}g.globalAlpha=1;
    /* 大きさの ちがう 石を 1枚ずつ。角は 少し 欠け、面に むら・ひび・上の ふちの 光 */const rows=5,rh=h/rows;for(let j=0;j<rows;j++){const n=[4,3,4,5,3][j],ws=[];let sum=0;for(let i=0;i<n;i++){const q=0.75+Math.random()*0.6;ws.push(q);sum+=q;}let x0=(j*37)%60;for(let i=0;i<n;i++){const bw=ws[i]/sum*w;for(const ox of[0,-w]){const X=x0+ox+2.5,Y=j*rh+2.5,W1=bw-5,H1=rh-5;if(X>w||X+W1<0)continue;const sd=(i*7+j*13)%11/11,k=0.84+sd*0.26,cr=[0,1,2,3].map(q=>4+((i*5+j*3+q*7)%9));const path=()=>{g.beginPath();g.moveTo(X+cr[0],Y);g.lineTo(X+W1*0.5,Y+1.5*((i+j)%2));g.lineTo(X+W1-cr[1],Y);g.lineTo(X+W1,Y+cr[1]*0.8);g.lineTo(X+W1-1,Y+H1*0.5);g.lineTo(X+W1,Y+H1-cr[2]);g.lineTo(X+W1-cr[2]*0.9,Y+H1);g.lineTo(X+W1*0.45,Y+H1-1);g.lineTo(X+cr[3],Y+H1);g.lineTo(X,Y+H1-cr[3]*0.8);g.lineTo(X+1,Y+H1*0.45);g.lineTo(X,Y+cr[0]*0.9);g.closePath();};
      const tint=[css(k),c0.clone().multiplyScalar(k).lerp(new THREE.Color('#a8987c'),0.18).getHexString(),c0.clone().multiplyScalar(k).lerp(new THREE.Color('#8a94a0'),0.18).getHexString()];const tc=(i+j*2)%3;g.fillStyle=tc?'#'+tint[tc]:tint[0];path();g.fill();g.save();path();g.clip();let s1=(i+1)*977+(j+1)*131;const rr=()=>{s1=(s1*16807)%2147483647;return s1/2147483647;};for(let q=0;q<26;q++){g.globalAlpha=0.10;g.fillStyle=q%2?css(k*1.25):css(k*0.66);g.beginPath();g.ellipse(X+rr()*W1,Y+rr()*H1,4+rr()*18,3+rr()*9,rr()*3,0,7);g.fill();}for(let q=0;q<90;q++){g.globalAlpha=0.22;g.fillStyle=q%2?css(k*1.3):css(k*0.5);g.fillRect(X+rr()*W1,Y+rr()*H1,1+rr()*1.6,1+rr()*1.6);}
      if((i*3+j)%4===0){g.globalAlpha=0.5;g.strokeStyle=css(k*0.45);g.lineWidth=1.3;g.beginPath();let px=X+rr()*W1,py=Y;g.moveTo(px,py);for(let q=0;q<5;q++){px+=(rr()-0.5)*20;py+=H1/5;g.lineTo(px,py);}g.stroke();}g.globalAlpha=0.55;g.strokeStyle=css(Math.min(1.5,k*1.35));g.lineWidth=3;g.beginPath();g.moveTo(X,Y+H1);g.lineTo(X,Y);g.lineTo(X+W1,Y);g.stroke();g.globalAlpha=0.5;g.strokeStyle=css(k*0.55);g.beginPath();g.moveTo(X+W1,Y);g.lineTo(X+W1,Y+H1);g.lineTo(X,Y+H1);g.stroke();g.restore();}x0+=bw;}}});}
function paveRect(mp,r,col){mp.paths.push(r);col=col||'#bdb3a2';(mp.paveC=mp.paveC||{})[mp.paths.length-1]=col;/* 水の 都の 中は seFloor が 描く */if(CITY_ON==='aqua'&&r[0]>-27.4&&r[1]<34.2&&r[2]>-130.4&&r[3]<-60.5){mp.paveC[mp.paths.length-1]='#city';r.nofx=1;return;}const t=paveT(col).clone();t.needsUpdate=true;t.repeat.set((r[1]-r[0])/3.4,(r[3]-r[2])/3.4);
  const m=lkFx(M(0xffffff,{map:t,flatShading:false,roughness:0.95}),'land');/* 重なる石畳がちらつかないよう、下に ある 石畳の 数だけ 上げる。街ぜんたいで 数えると、物の 足もとが 埋まる（2026-12-26 花壇の めりこみの 原因） */const PL=mp.paveL=mp.paveL||[],k=1+PL.reduce((a,q)=>q[0]<r[1]&&q[1]>r[0]&&q[2]<r[3]&&q[3]>r[2]?Math.max(a,q[4]):a,0);PL.push([r[0],r[1],r[2],r[3],k]);m.polygonOffset=true;m.polygonOffsetFactor=-0.5;m.polygonOffsetUnits=-1-k;const p=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),m,(r[0]+r[1])/2,(mp.city?0.020:0.008)+k*0.004,(r[2]+r[3])/2,mp.g,false);p.renderOrder=k;p.rotation.x=-Math.PI/2;}
// 建物。face は入口の向き（s 南・n 北・e 東・w 西）。入口の前に出入りの判定を置く
function townHouse(mp,o){const {x,z,w,d,h,roof,wall,face}=o;const kind=o.model?'gym':/かいふく/.test(o.label||'')?'center':/どうぐや/.test(o.label||'')?'shop':/ジム/.test(o.label||'')?'gym':'';const g=CITY_ON==='sea'?kmHouse(w,d,h,roof,wall,{kind}):CITY_ON==='aqua'&&kind!=='gym'?seHouse(w,d,h,roof,wall,{kind}):CITY_ON==='hana'&&kind!=='gym'?hnHouse(w,d,h,roof,wall,{kind}):CITY_ON==='dragon'?boHouse(w,d,h,roof,wall,{kind}):CITY_ON==='wind'?tkHouse(w,d,h,roof,wall,{kind}):CITY_ON==='onsen'?yhHouse(w,d,h,roof,wall,{kind:/おんせん/.test(o.label||'')?'spa':kind}):/^(conc|dark)$/.test(CITY_ON)?cityHouse(w,d,h,roof,wall,{kind}):makeHouse(w,d,h,roof,wall,{kind});if(g.userData.house)g.userData.house.kind=kind;const ry={s:0,n:Math.PI,e:Math.PI/2,w:-Math.PI/2}[face||'s'];g.position.set(x,0,z);g.rotation.y=ry;mp.g.add(g);
  const ns=face==='e'||face==='w';const hw=(ns?d:w)/2;let hd=(ns?w:d)/2;const hb=hd;
  /* o.model：ジムの 外観モデル（南向きだけ）。幅を w に合わせ、後ろを そろえる。正面が 出っぱるぶん 入口を 前へ */
  if(o.model&&(face||'s')==='s'&&typeof GYM_MODELS!=='undefined'&&GYM_MODELS[o.model]){const Mo=GYM_MODELS[o.model],k=w/Mo.w,dz=-hd-Mo.z0*k;gymSwap(g,o.model,k,dz);if(gymModelOn())hd=dz+Mo.z1*k;}
  const blk={s:[x-hw-0.3,x+hw+0.3,z-hb-0.3,z+hd+0.1],n:[x-hw-0.3,x+hw+0.3,z-hd-0.1,z+hd+0.3],e:[x-hw-0.3,x+hw+0.1,z-hd-0.3,z+hd+0.3],w:[x-hw-0.1,x+hw+0.3,z-hd-0.3,z+hd+0.3]}[face||'s'];mp.blocks.push(blk);
  const door={s:[x,z+hd],n:[x,z-hd],e:[x+hw,z],w:[x-hw,z]}[face||'s'];const out={s:[0,1],n:[0,-1],e:[1,0],w:[-1,0]}[face||'s'];
  const trig=out[1]?[door[0]-0.8,door[0]+0.8,Math.min(door[1],door[1]+out[1]*0.7),Math.max(door[1],door[1]+out[1]*0.7)]:[Math.min(door[0],door[0]+out[0]*0.7),Math.max(door[0],door[0]+out[0]*0.7),door[1]-0.8,door[1]+0.8];
  const spawn=[door[0]+out[0]*1.5,door[1]+out[1]*1.5,Math.atan2(out[0],out[1])];
  if(o.go)mp.triggers.push({r:trig,go:o.go});else mp.inter.push({x:door[0]+out[0]*0.9,z:door[1]+out[1]*0.9,r:1.1,act:()=>say(o.locked||['鍵が かかっている。'])});
  if(o.label){const sg=makeSign(o.label,o.label2||'');sg.scale.setScalar(0.9);const sx=door[0]+out[0]*1.9+(out[1]?2.05:0),sz=door[1]+out[1]*0.85+(out[0]?1.9:0);sg.position.set(sx,0,sz);mp.g.add(sg);mp.blocks.push([sx-0.45,sx+0.45,sz-0.45,sz+0.45]);}
  return {g,door,spawn,blk};}
/* 街灯 lampPost・ベンチ bench・花だん flowerBed は objects.js */

/* ---------- 町 ---------- */
function buildHanasaki(){const mp=newMap();mp.area='ハナサキタウン';mp.bounds=[-24,24,-48.5,1];groundPlane(mp,84,252,0,-98);const g=mp.g;
  // 花の 町（2026-12-31）：床・花・時計などは hana_city.js の hnCity。道の 形は HN_PATH
  CITY_ON='hana';hnFloor(mp);
  // 広場の噴水
  spFountain(mp,0,-19.5);
  // 建物
  const C=townHouse(mp,{x:-11,z:-12.6,w:8,d:6,h:3.6,roof:0xd84848,wall:0xfff6ee,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('hanasakiC','door')});
  const S=townHouse(mp,{x:10,z:-12.1,w:6,d:5,h:3.2,roof:0x3a6ad0,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('hanasakiS','door')});
  const GY=townHouse(mp,{x:10,z:-35.6,w:10,d:8,h:4.4,roof:0x7a6450,wall:0xd8cfc0,face:'s',model:'gym_grass',label:'ハナサキジム',label2:'リーダー イワイ',go:()=>goMap('hanasakiG','door')});
  {const rk=M(0x8d8578);[[3.8,-33,0.8],[16.2,-33,0.8],[3.7,-36.6,0.6],[16.3,-36.6,0.6]].forEach(([x,z,s])=>{const r=mk(new THREE.DodecahedronGeometry(s,0),rk,x,s*0.6,z,g);r.rotation.set(rnd(0,3),rnd(0,3),0);mp.circles.push([x,z,s*0.9]);});}
  const H=townHouse(mp,{x:-10,z:-34.1,w:6,d:5,h:3,roof:0x4a9a5a,wall:0xfff1dc,face:'s',go:()=>goMap('hanasakiH','door')});
  const H1=townHouse(mp,{x:-18.5,z:-11.6,w:5,d:4,h:2.8,roof:0xe09a3a,wall:0xfff4e0,face:'s',label:'交換の家',label2:'モンスターを 交換',go:()=>goMap('hsLaugh','door')});
  const H2=townHouse(mp,{x:18.5,z:-11.6,w:5,d:4,h:2.8,roof:0xa05ab0,wall:0xf4ecf8,face:'s',label:'花屋の家',label2:'フラワーショップ',go:()=>goMap('hsFlower','door')});
  const H3=townHouse(mp,{x:-14.5,z:-21,w:6,d:5,h:3,roof:0x3a8a9a,wall:0xeef6f4,face:'s',go:()=>goMap('hsDex','door')});
  const H4=townHouse(mp,{x:14.5,z:-21,w:6,d:5,h:3,roof:0xc85a5a,wall:0xfbefe4,face:'s',go:()=>goMap('hsNap','door')});
  const H5=townHouse(mp,{x:-15,z:-44.6,w:5,d:4,h:2.8,roof:0x6a7ad0,wall:0xf0f0ff,face:'s',go:()=>goMap('hsWood','door')});
  // 建物から道へのつなぎ
  // 花壇・ベンチ・街灯
  const beds=[flowerBed(mp,[-5.8,-3.6,-24.8,-23.2],[0xff6a8a,0xffd84a,0xffffff]),flowerBed(mp,[3.6,5.8,-24.8,-23.2],[0xff9a3a,0xff6a8a,0xc89aff]),flowerBed(mp,[-5.8,-3.6,-15.8,-14.2],[0xffd84a,0xff6a8a]),flowerBed(mp,[3.6,5.8,-15.8,-14.2],[0xffffff,0xc89aff,0xff6a8a]),
  flowerBed(mp,[-4.5,-2,-6.8,-5.6],[0xff6a8a,0xffd84a]),flowerBed(mp,[2,4.5,-6.8,-5.6],[0xffffff,0xff9a3a])];
  // 花壇を調べる（花屋の家の 水やりイベント）。調べる場所は 花壇の 道側の ふち
  beds.forEach((b,i)=>{const r=b.r,F=G.flags;if(F.fwQ&&!F.fwDone&&!(F.fw&(1<<i)))b.wilt();const cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2;mp.inter.push({x:cx,z:cz,r:Math.max(r[1]-r[0],r[3]-r[2])/2+0.9,act:flowerBedAct(i,b)});});
  bench(mp,-5.6,-17.6,Math.PI/2);bench(mp,5.6,-17.6,-Math.PI/2);bench(mp,-5.6,-21.4,Math.PI/2);bench(mp,5.6,-21.4,-Math.PI/2);bench(mp,-3,-26.3,Math.PI);bench(mp,3,-26.3,Math.PI);
  [[-2.2,-4],[2.2,-4],[-6.8,-13.2],[6.8,-13.2],[-6.8,-25.8],[6.8,-25.8],[-2.2,-33],[2.2,-33],[-2.2,-45],[2.2,-45],[-14.2,-7],[15.5,-7],[-17,-30.5],[17,-30.5]].forEach(([x,z])=>lampPost(mp,x,z));
  // 町の看板
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(4.7,1.2,0,'ハナサキタウン','花の さく 町',['看板に書いてある。','「ハナサキタウン」','花の さく 町。']);
  // 北の出口：2ばんどうろへ（柵のすき間から道が続く）
  for(let x=-24;x<=24;x+=1.5){if(Math.abs(x)<2.2)continue;fenceLine(mp,x,-48.2,Math.min(24,x+1.5),-48.2,0);}finishFences(mp,M(0xa07650));mp.blocks.push([-25,-1.8,-49,-48],[1.8,25,-49,-48]);
  // 町の人
  addNPC(mp,{style:'bun',hair:0xd89a5a,top:0xffa0b8,topD:0xe08098,dress:true,pants:0xffd2a8},2.6,-3.2,-Math.PI/2,['ようこそ、ハナサキタウンへ！','この町は、一年中 花が さいているのよ。','回復は「かいふくセンター」、買い物は「どうぐや」でね。']);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x8a6a4a,topD:0x6a4a2a,beard:true,pants:0x4a4a3a},-4.4,-27.4,0,['ジムの イワイさんは、いわタイプの 使い手じゃ。','いわタイプには みず・くさ・かくとう・エスパーが よく効く。','逆に、ほのおや ひこうでは 苦労するぞ。'],(c,dt,t)=>{c.grp.rotation.y=Math.sin(t*0.3)*0.6;});
  addNPC(mp,{model:'mob_boy',style:'spiky',hair:0x2a1a12,top:0x4ab0e0,topD:0x2a90c0,scale:0.78},3,-13,0,['噴水の まわりを 走るのが 好きなんだ！'],(c,dt)=>{c.st.a=(c.st.a||0)+dt*0.55;const r=4.4;c.grp.position.x=Math.cos(c.st.a)*r;c.grp.position.z=-19.5+Math.sin(c.st.a)*r;c.grp.rotation.y=Math.atan2(-Math.sin(c.st.a),Math.cos(c.st.a));c.walk=r*0.55;});
  addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x5aa84a,topD:0x3a8a3a,pants:0x3b3b5c},13.6,-8.5,Math.PI,['どうぐやでは、ボールや くすりが 買えるよ。','ジムの バッジが 増えると、品ぞろえも 増えるんだって。']);
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x7a5ad0,topD:0x5a3ab0,dress:true,pants:0xffd2a8},6.6,-30.5,Math.PI,['ジムの中は 岩だらけなの。','でも、リーダーの イワイさんは とっても やさしい人よ。']);
  // サブイベント：迷子のピヨット
  hanasakiLostPiyo(mp);
  // 木・草・花
  mp.clear=[[-6,6,-52,-44.5],[-6,6,-2.5,4]];entranceGate(mp,0,0.3,0,'ハナサキタウン','花の さく 町','1ばんどうろ','とよっちょむら へ');entranceGate(mp,0,-48.3,0,'2ばんどうろ','まよいの もり へ','ハナサキタウン','花の さく 町');
  const tp=[];for(let x=-23;x<=23;x+=2.4){if(Math.abs(x)>4.5)tp.push([x,-50.2+rnd(-0.3,0.3)]);tp.push([x,2.4+rnd(-0.3,0.3)]);}for(let z=0;z>-50;z-=2.4){tp.push([-25.4+rnd(-0.3,0.3),z]);tp.push([25.4+rnd(-0.3,0.3),z]);}
  const tb=[];tb.push([-21,-27],[21,-27],[21,-41],[-6,-38],[-21,-36],[19,-46],[-22,-46],[6,-44],[-6,-44],[-5.4,-46.4],[-13,-38],[-21,-45.5],[15,-44],[11,-45.6],[20,-37],[22,-44],[-21,-4],[-17,-26],[18,-26.4]);{/* 花の 木：町の 中の 木は ぜんぶ、まわりの 木は 1本おき */for(let i=tp.length-1;i>=0;i--)if((i%4===0||i%4===3)&&tp[i][1]<1.5&&tp[i][1]>-49)tb.push(tp.splice(i,1)[0]);mp.hnT=tb.filter(([x,z])=>!inClear(mp,x,z)).map(([x,z],i)=>[x,z,0.92+(i*7%5)*0.07]);mp.hnT.forEach(([x,z,s])=>mp.circles.push([x,z,0.62*s]));const ft=tp.filter(([x,z])=>!inClear(mp,x,z)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));}// まとめて描く（Quaternius の木も混ざる）
  mp.blocks.push([-27,-23.6,-48.4,2],[23.6,27,-48.4,2],[-27,-1.6,1.6,3],[1.6,27,1.6,3]);
  makeFlowers(g,70,[-23,23,-47,0],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.blocks.some(b=>inR(b,x,z,0.3)));
  addGrass(mp,[-24,24,-48,1],3400);
  mp.triggers.push({r:[-1.6,1.6,0.6,1.2],go:()=>goMap('village','hanasakiSouth')});
  mp.spawns={north:[0,-49.6,0],south:[0,-0.4,Math.PI],center:C.spawn,shop:S.spawn,gym:GY.spawn,house:H.spawn,laugh:H1.spawn,flower:H2.spawn,dex:H3.spawn,nap:H4.spawn,wood:H5.spawn,piyo:[-9,-44.6,Math.PI]};
  mp.camOff=[0,11,12];mp.song='hanasaki';hnCity(mp);CITY_ON='';mergeRoute2(mp);
  // 町と2ばんどうろで曲を切りかえる（場所で決まる）
  Object.defineProperty(mp,'song',{get(){return areaAt(mp,player.grp.position.x,player.grp.position.z)==='2ばんどうろ'?'route':'hanasaki';},configurable:true});
  {const u0=mp.update;mp.update=(dt,t)=>{if(u0)u0(dt,t);twTick(mp);if(G.mode==='field')bgm(mp.song);};}
  return mp;}

/* ---------- サブイベント：迷子のピヨット ---------- */
// 広場の女の子のピヨットが いなくなった。北西の木かげに隠れているのを見つけて連れて帰ると、お礼がもらえる。
function hanasakiLostPiyo(mp){const F=G.flags;const done=F.piyoDone,found=F.piyoFound;
  const girl=addNPC(mp,{model:'mob_girl',style:'bun',hair:0xe0b060,hair2:0xf0c878,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8,scale:0.8},-4,-22.6,Math.PI*0.75,null,null);
  girl.onTalk=async()=>{const N='女の子';
    if(F.piyoDone){await say(['ピヨちゃん、もう 迷子に ならないでね。','ほんとうに ありがとう！'],N);return;}
    if(F.piyoFound){await say(['あっ！ ピヨちゃん！','どこに 行ってたの！ もう……！','見つけてくれて ありがとう！','これ、お礼に あげる！'],N);F.piyoDone=1;F.piyoFound=0;G.bag.ballplus=(G.bag.ballplus||0)+3;sfx('get');await say(['ボールプラスを 3個 もらった！']);await say(['ボールプラスは、ふつうの ボールより 捕まえやすいんだって。'],N);showPiyoAtGirl();return;}
    F.piyoAsked=1;await say(['うう……。','わたしの ピヨちゃんが いなくなっちゃったの。','木の 多いところが 好きな子なんだけど……','もし 見かけたら、教えてね。'],N);};
  mp.girl=girl;mp.mons=mp.mons||[];
  const place=(x,z,ry)=>loadModel('piyotto').then(()=>{const m=makeMon('piyotto');const b=new THREE.Box3().setFromObject(m),sz=new THREE.Vector3();b.getSize(sz);const s=0.8/Math.max(0.1,sz.y||1);if(isFinite(s))m.scale.setScalar(s);m.position.set(x,0,z);m.rotation.y=ry;mp.g.add(m);mp.mons.push(m);return m;}).catch(()=>null);
  const showPiyoAtGirl=()=>place(-3.2,-23.4,Math.PI*0.75);
  if(done){showPiyoAtGirl();return;}
  if(found)return;
  // 隠れている場所：北西の木かげ
  let piyo=null;place(-9,-46.4,0.3).then(m=>piyo=m);mp.circles.push([-9,-46.4,0.5]);addBushes(mp,[[-10.4,-46.8,0.8],[-7.6,-47,0.75],[-9.2,-47.6,0.7]],true);
  mp.inter.push({x:-9,z:-45.6,fz:-46.4,r:1.4,act:async()=>{if(F.piyoFound||F.piyoDone)return;sfx('sel');
    if(!F.piyoAsked){await say(['ピヨットが いる。','首に リボンを 巻いている……。','誰かの モンスター みたいだ。']);return;}
    await say(['ピヨットが いる。','首に リボンを 巻いている。','……あの女の子の ピヨちゃんだ！','ピヨちゃんは うれしそうに ついてきた。']);F.piyoFound=1;if(piyo)piyo.visible=false;mp.circles=mp.circles.filter(c=>!(c[0]===-9&&c[1]===-46.4));}});}

/* ---------- かいふくセンター ---------- */
function buildHanasakiCenter(){const mp=newMap();interiorRoom(mp,0xfff4f4);const g=mp.g;mp.area='ハナサキタウン';
  // カウンター
  rmCounter(mp,0,-2.0,5.2,0xd84848);mp.blocks.push([-2.8,2.8,-4.3,-1.5]);
  // 回復の機械
  rmHealer(mp,-1.6,-3.6,0xd84848);
  const nurse=addNPC(mp,{model:'mob_nurse',style:'bun',hair:0xe08aa0,top:0xffffff,topD:0xf0e0e8,dress:true,apron:0xffd0dc,pants:0xffd2a8,boot:0xffffff},0,-2.9,0,null,(c,dt)=>turnTo(c,0,dt,3));
  nurse.onTalk=async()=>{const N='センターの お姉さん';await say(['こんにちは！ かいふくセンターへ ようこそ。','モンスターを 元気に しますか？'],N);const i=await choose(['回復する','やめておく']);
    if(i!==0){await say(['またの ご来店を お待ちしています。'],N);return;}await say(['では、モンスターを お預かりしますね。'],N);await healAll({map:'hanasakiC',spawn:'nurse'});await say(['お待たせしました！','モンスターは みんな 元気に なりましたよ。','またの ご来店を お待ちしています。'],N);};
  mp.inter.push({x:0,z:-1.1,fz:-1.5,r:1.2,act:()=>nurse.onTalk()});
  // パソコン（ボックス）
  {rmPC(mp,4.1,-1.6,-Math.PI/2);mp.blocks.push([3.6,4.6,-2.2,-1]);
    mp.inter.push({x:3.4,z:-1.6,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});}
  // ソファと観葉植物
  {rmPut(mp,'sofaH',K=>RK.sofa(K,2.4,0xd85a6a),-3.4,1.2,Math.PI/2);hmRug(mp,0,1.2,1.5,0xd86a6a);mp.blocks.push([-4.6,-2.9,-0.1,2.5]);}
  [[-4.2,-3.6],[4.2,3.0]].forEach(([x,z])=>hmPlant(mp,x,z));
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x3a7ad0,topD:0x2a5ab0,pants:0x3b3b5c},2.6,1.6,Math.PI/2,['手持ちに 入りきらない モンスターは、あの パソコンの ボックスに 送られるんだ。','ボックスから 手持ちに 戻すことも できるよ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('hanasaki','center')});mp.spawns={door:[0,2.9,Math.PI],nurse:[0,-0.8,Math.PI]};mp.camOff=[0,8,8];mp.song='center';return mp;}

/* ---------- どうぐや ---------- */
function buildHanasakiShop(){const mp=newMap();interiorRoom(mp,0xeef2ff);const g=mp.g;mp.area='ハナサキタウン';
  rmCounter(mp,-2.2,-2.2,3.4,0x3a6ad0,1);mp.blocks.push([-4.4,-0.3,-4.3,-1.7]);
  rmGoods(mp,1.2,-3.7,0);rmGoods(mp,3.4,-3.7,1);hmPlant(mp,4.1,3.0,0x4a6a9a);hmRug(mp,1.2,0.9,1.5,0x3a6ad0);pkPut(g,'p_crates',PROP.crates.f,-3.7,0,1.6,0.2);mp.blocks.push([-4.4,-3.0,1.1,2.1]);pkPut(g,'p_veg',PROP.veg.f,-3.7,0,2.8,0.1);mp.blocks.push([-4.4,-3.1,2.4,3.2]);
  const clerk=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x3a6ad0,topD:0x2a4ab0,apron:0xffffff,pants:0x3b3b5c},-2.2,-3.1,0,null,(c,dt)=>turnTo(c,0,dt,3));
  clerk.onTalk=async()=>{await say(['いらっしゃいませ！ なにを お探しですか？'],'どうぐやの 店員');openShop('town');};
  mp.inter.push({x:-2.2,z:-1.2,fz:-1.7,r:1.2,act:()=>clerk.onTalk()});
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8},2.4,0.6,-Math.PI/2,['ボールは 多めに 持っておくと 安心ね。','いいくすりは、ジムの バッジが 2つに なると 並ぶみたい。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('hanasaki','shop')});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='shop';return mp;}

/* ---------- 民家（げんきのつぶを くれる おじいさん） ---------- */
function buildHanasakiHouse(){const mp=newMap();interiorRoom(mp,0xf6ead0);const g=mp.g;mp.area='ハナサキタウン';
  rmPut(mp,'tableOj',K=>{RK.rect(K,1.8,1.1,0x5a8a6a);RK.cup(K,0.45,0.835,0.1);RK.cup(K,-0.45,0.835,-0.1,0x8a5a3a);RK.vase(K,0,0.84,-0.1);},-1.6,-1);mp.blocks.push([-2.7,-0.5,-1.7,-0.3]);
  hmShelf(mp,3.4,-3.7,true);hmKitchen(mp,0.9,-3.75);hmRug(mp,1.4,0.9,1.4,0x7a9a5a);
  hmPlant(mp,-4.2,3);
  const oj=addNPC(mp,{style:'short',hair:0xdddddd,top:0x6a8a5a,topD:0x4a6a3a,beard:true,pants:0x4a4a3a},-1.6,-2.3,0,null,(c,dt)=>turnTo(c,0,dt,2));
  oj.onTalk=async()=>{const N='おじいさん';if(G.flags.hsGift){await say(['げんきのつぶは、倒れた モンスターを 起こす 薬じゃ。','いざという時に 使うんじゃぞ。'],N);return;}
    await say(['おお、旅の トレーナーか。','わしも 若いころは、モンスターと 旅を したもんじゃ。','これを 持っていきなさい。'],N);G.flags.hsGift=1;G.bag.revive=(G.bag.revive||0)+1;sfx('get');await say(['げんきのつぶを 1個 もらった！']);await say(['倒れた モンスターを、半分の HP で 起こせる 薬じゃ。'],N);};
  addNPC(mp,{style:'bun',hair:0x6a6a6a,top:0xb07ac0,topD:0x905aa0,dress:true,pants:0xffd2a8},2.4,0.6,-Math.PI/2,['おじいさん、旅の話を すると 止まらないのよ。','うふふ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('hanasaki','house')});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';return mp;}

/* ---------- ハナサキジム（いわ） ---------- */
// 奥行きのある岩の部屋。岩の間を ジグザグに 進み、ジムトレーナーの ゴロウを越えて、奥の 台の上の イワイへ。
function buildHanasakiGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='ハナサキタウン';mp.bounds=[-7,7,-12,10];const g=mp.g;
  const rockT=tex(64,64,(gg,w,h)=>noise(gg,w,h,'#8a7e6a',['#9a8e78','#766a58','#a89c84']),4,6);const fl=mk(new THREE.PlaneGeometry(15,23),M(0xffffff,{map:rockT,flatShading:false}),0,0,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x6e6658,{flatShading:false});mk(BX(15.4,4,0.4),wm,0,2,-12.6,g);mk(BX(0.4,4,23),wm,-7.6,2,-1,g);mk(BX(0.4,4,23),wm,7.6,2,-1,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,10.6,g));
  mk(BX(1.6,0.05,0.9),M(0xc8412f),0,0.03,10,g,false);
  const L=new THREE.PointLight(0xfff0d0,0.9,30,1.4);L.position.set(0,4,0);g.add(L);const L2=new THREE.PointLight(0xffd8a0,0.8,18,1.6);L2.position.set(0,3.5,-9);g.add(L2);
  const rk=M(0x8d8578);const boulder=(x,z,s)=>{const r=mk(new THREE.DodecahedronGeometry(s,0),rk,x,s*0.62,z,g);r.rotation.set(rnd(0,3),rnd(0,3),0);mp.circles.push([x,z,s*0.92]);};
  // ジグザグの通路をつくる岩の列
  for(let x=-7;x<=3;x+=1.25)boulder(x,4.6,0.75);for(let x=-5;x<=7;x+=1.25)boulder(x,-0.6,0.75);for(let x=-7;x<=3;x+=1.25)boulder(x,-5.4,0.7);
  [[-5.6,8.4,0.6],[5.8,8.2,0.6],[6,2.4,0.5],[5.9,-7.4,0.5]].forEach(q=>boulder(...q));
  // 奥の台（リーダーの場所）と階段
  mp.solids.push({r:[-3.4,3.4,-11.8,-8.6],top:0.6},{r:[-1.2,1.2,-8.6,-7.9],top:0.3});mk(BX(6.8,0.6,3.2),M(0x9a8e7a),0,0.3,-10.2,g);mk(BX(2.4,0.3,0.7),M(0x9a8e7a),0,0.15,-8.25,g);
  // 入口の像
  const statue=(x)=>{spGymStatue(mp,x,8.6,0x9a958a,'rock',0x9a8a70);};statue(-2.2);statue(2.2);
  mp.inter.push({x:-2.2,z:9.5,fz:8.6,r:1,act:()=>say(G.flags.badges&&G.flags.badges.hanasaki?['ハナサキジム','リーダー イワイ','勝った トレーナー： きみの 名前が 刻まれている！']:['ハナサキジム','リーダー イワイ','いわの ように かたい 心の トレーナー'])});
  // ジムの案内人
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},3.6,8.4,-Math.PI/2,gymGuide('hs_iwai',['よう、挑戦者！ ここは ハナサキジムだ。','リーダーの イワイさんは いわタイプの 使い手。','みず・くさ・かくとう・エスパーの 技が よく効くぞ！','仲間に いなければ、1ばんどうろの 草むらで くさタイプの カマリーフを 探すと いい。','回復は 町の かいふくセンターで できる。がんばれよ！']));
  // ジムトレーナーと リーダー
  // 岩の切れ目（x -7〜-5.7）を抜けた先で、切れ目の方を向いて立つ。切れ目を通ると必ず目が合う
  addTrainer(mp,'hs_gorou',-6.35,-2.5,0,5.5);
  const iw=addTrainer(mp,'hs_iwai',0,-9.5,0,0);iw.grp.position.y=0.6;iw.trainer.sight=0;
  mp.triggers.push({r:[-1,1,9.8,11],go:()=>goMap('hanasaki','gym')});mp.spawns={door:[0,8.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}
