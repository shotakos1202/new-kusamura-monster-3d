// areas/village
function buildHome(){const mp=newMap();interiorRoom(mp,0xf3e3c3);const g=mp.g;
const bed=new THREE.Group();mk(BX(1.6,0.45,2.4),M(0x8a5a32),0,0.22,0,bed);mk(BX(1.5,0.2,2.2),M(0xffffff),0,0.55,0,bed);mk(BX(1.52,0.14,1.4),M(0x4a7ad8),0,0.66,0.35,bed);mk(BX(0.9,0.16,0.45),M(0xfff4e0),0,0.7,-0.8,bed);mk(BX(1.6,0.9,0.15),M(0x8a5a32),0,0.45,-1.15,bed);bed.position.set(-3.6,0,-2.7);g.add(bed);mp.blocks.push([-4.5,-2.7,-4,-1.4]);
const tb=new THREE.Group();mk(CY(0.85,0.85,0.08,10),M(0xa8743f),0,0.8,0,tb);mk(CY(0.1,0.16,0.8,6),M(0x7a5232),0,0.4,0,tb);[-1,1].forEach(s=>{mk(BX(0.45,0.08,0.45),M(0xc8412f),s*1.1,0.48,0,tb);mk(BX(0.45,0.6,0.08),M(0x8a5a32),s*1.1+s*0.2,0.75,0,tb).rotation.y=Math.PI/2;});mk(CY(0.12,0.1,0.18,8),M(0xffffff),0.2,0.93,0.1,tb);tb.position.set(1.6,0,0.2);g.add(tb);mp.blocks.push([0.2,3,-0.6,1]);
const sh=new THREE.Group();mk(BX(1.8,2.2,0.6),M(0x8a5a32),0,1.1,0,sh);[0.5,1.2,1.9].forEach(y=>mk(BX(1.7,0.06,0.55),M(0x6b4422),0,y,0.02,sh));[0xd23a3a,0x2f6fd1,0x6cc04a,0xe6b84a].forEach((c,i)=>mk(BX(0.18,0.42,0.4),M(c),-0.6+i*0.25,0.75,0.05,sh));sh.position.set(3.6,0,-3.7);g.add(sh);mp.blocks.push([2.6,4.6,-4,-3.2]);
const kit=new THREE.Group();mk(BX(2.4,0.95,0.7),M(0xe8e0d0),0,0.47,0,kit);mk(BX(2.5,0.08,0.8),M(0x9a958a),0,0.98,0,kit);mk(CY(0.18,0.15,0.22,10),M(0x555a60,{metalness:0.6}),-0.5,1.12,0,kit);kit.position.set(1.2,0,-3.75);g.add(kit);mp.blocks.push([-0.1,2.5,-4,-3.3]);
const pl=new THREE.Group();mk(CY(0.3,0.22,0.5,8),M(0xc87a4a),0,0.25,0,pl);mk(new THREE.IcosahedronGeometry(0.5,0),M(0x3f9e44),0,0.9,0,pl);pl.position.set(4.2,0,3);g.add(pl);mp.circles.push([4.2,3,0.45]);
mk(CY(1.6,1.6,0.03,20),M(0x6a8ad0,{flatShading:false}),-1.2,0.02,0.8,g,false);
const mom=addNPC(mp,{style:'bun',hair:0x6b3e22,top:0xe86a8a,topD:0xc85070,dress:true,apron:0xffffff,pants:0xffd2a8,boot:0x8a5a32},0.75,-2.75,Math.PI,null,(c,dt)=>turnTo(c,Math.PI,dt,4));mom.onTalk=momTalk;mom.cook=true;mom.style='glance';mp.mom=mom;
const pan=new THREE.Group();mk(CY(0.26,0.22,0.07,14),M(0x2a2a2e,{metalness:0.5,roughness:0.4}),0,0,0,pan);mk(BX(0.32,0.03,0.05),M(0x3a2a1a),0.38,0.02,0,pan);mk(SP(0.07,8,6),M(0xfff4c0),-0.05,0.04,0,pan).scale.set(1,0.3,1);mk(SP(0.04,8,6),M(0xffb020),-0.05,0.055,0,pan);pan.position.set(0.55,1.06,-3.62);g.add(pan);
const steam=[0,1,2,3].map(i=>mk(SP(0.09,8,6),M(0xffffff,{transparent:true,opacity:0.5,flatShading:false}),0.55,1.2,-3.62,g,false));
mp.update=(dt,t)=>{steam.forEach((m,i)=>{const k=(t*0.45+i*0.25)%1;m.position.set(0.55+Math.sin(t*2+i)*0.08,1.12+k*0.9,-3.62);m.scale.setScalar(0.6+k*1.6);m.material.opacity=0.45*(1-k);});};
// パソコン（ボックス）
const pc=new THREE.Group();mk(BX(1.3,0.08,0.7),M(0xa8743f),0,0.78,0,pc);[[-0.55,-0.28],[0.55,-0.28],[-0.55,0.28],[0.55,0.28]].forEach(([x,z])=>mk(BX(0.07,0.78,0.07),M(0x7a5232),x,0.39,z,pc));mk(BX(0.62,0.42,0.06),M(0x2a2e36),0,1.12,-0.18,pc);const scr=mk(BX(0.54,0.34,0.02),M(0x5ac8fa,{emissive:0x2a8ad8,emissiveIntensity:0.8}),0,1.12,-0.145,pc);mk(BX(0.08,0.14,0.08),M(0x2a2e36),0,0.88,-0.18,pc);mk(BX(0.46,0.03,0.16),M(0x3a3e46),0,0.83,0.08,pc);
pc.position.set(3.7,0,1.3);pc.rotation.y=-Math.PI/2;g.add(pc);mp.blocks.push([3.25,4.6,0.6,2]);mp.inter.push({x:3.4,z:1.3,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});
mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('village','homeDoor')});
mp.spawns={start:[-2.4,-0.8,0],door:[0,2.9,Math.PI],mom:[0.35,-1.55,Math.PI*0.85]};mp.camOff=[0,8,8];mp.song='inside';fsHome(mp);return mp;}
function buildElder(){const mp=newMap();interiorRoom(mp,0xe8dcc0);const g=mp.g;
[-3.4,3.4].forEach(x=>{const sh=new THREE.Group();mk(BX(2,2.6,0.6),M(0x6b4422),0,1.3,0,sh);[0.5,1.2,1.9].forEach(y=>{mk(BX(1.9,0.06,0.55),M(0x4a2e16),0,y,0.02,sh);for(let i=0;i<7;i++)mk(BX(0.2,0.45,0.4),M([0x8a2a2a,0x2a4a8a,0x3a6a2a,0x8a6a2a][i%4]),-0.7+i*0.23,y+0.26,0.05,sh,false);});sh.position.set(x,0,-3.75);g.add(sh);mp.blocks.push([x-1.1,x+1.1,-4,-3.3]);});
const tb=new THREE.Group();mk(BX(4.6,0.12,1.3),M(0x8a5a32),0,0.8,0,tb);[[-2.1,-0.5],[2.1,-0.5],[-2.1,0.5],[2.1,0.5]].forEach(([x,z])=>mk(BX(0.14,0.8,0.14),M(0x6b4422),x,0.4,z,tb));tb.position.set(0,0,-1.6);g.add(tb);mp.blocks.push([-2.5,2.5,-2.4,-0.9]);
mk(BX(0.9,1.4,0.1),M(0xf3ecd8),0,2,-4.02,g,false);mk(BX(0.06,1.5,0.14),M(0x6b4422),0,2,-4.0,g);
mp.starters={};['hinokon','mizutama','happaru'].forEach((id,i)=>{const x=-1.5+i*1.5;mk(CY(0.4,0.45,0.12,12),M(0xc8412f),x,0.92,-1.6,g);if(G.flags.starter===id||(G.flags.rivalTook&&rivalStarter()===id)||G.flags.allStarters)return;const m=makeMon(id);m.scale.setScalar(0.62);m.position.set(x,0.98,-1.6);g.add(m);mp.starters[id]=m;mp.inter.push({x,z:-1.1,fz:-1.6,r:1.1,act:()=>pickStarter(id)});});
const pl=new THREE.Group();mk(CY(0.3,0.22,0.5,8),M(0x5a7aa8),0,0.25,0,pl);mk(new THREE.IcosahedronGeometry(0.5,0),M(0x3f9e44),0,0.9,0,pl);pl.position.set(-4.2,0,2.8);g.add(pl);mp.circles.push([-4.2,2.8,0.45]);
mk(CY(1.8,1.8,0.03,20),M(0xb04a3a,{flatShading:false}),0,0.02,1.2,g,false);
const el=addNPC(mp,{model:'elder',style:'bald',beard:true,top:0x6a5a8a,topD:0x4a3a6a,dress:true,pants:0xffd2a8,boot:0x5a3a1e,scale:0.95},3.3,-1.5,G.flags.elderMet?-Math.PI/2:Math.PI,null,null);el.onTalk=elderTalk;el.st.faceT=G.flags.elderMet?-Math.PI/2:Math.PI;mp.elder=el;
mp.onEnter=async()=>{if(G.flags.elderMet)return;G.mode='trans';await wait(500);el.talking=true;await say(['……ん？'],'長老');await walkTo(el,0.9,1.0,1.5);await walkPlayer(0,2.05);lookAt(player,el);
await say(['おお、来たか。','そろそろ、おまえも旅に出る年頃じゃな。','父さんと兄ちゃんを探したいんじゃろう？','……わかっておる。止めはせんよ。','こっちへ来なさい。'],'長老');el.talking=false;
await Promise.all([walkTo(el,3.3,-1.5,1.5),wait(400).then(()=>walkPlayer(0,-0.35))]);el.st.faceT=-Math.PI/2;player.st.faceT=Math.PI;await wait(350);el.talking=true;
await say(['この机の上に、3匹のモンスターがおる。','好きな1匹を選ぶがよい。そばに行って、Aで調べるんじゃ。'],'長老');el.talking=false;G.flags.elderMet=true;G.mode='field';};
mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('village','elderDoor')});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';kfElderHouse(mp);return mp;}
function buildVillage(){const mp=newMap();mp.bounds=[-25,25,-15.2,26];groundPlane(mp,84,226,0,-67);
mp.paths=[[-10.25,-7.75,11.45,17.2],[-9,9,1.6,3.6],[-1.2,1.2,-15.2,1.6],[-7.8,-6.2,1.4,2],[6.2,7.8,1.4,2],[-1.2,1.2,3.6,19],[-19,19,15.5,17.2],[-19,-17.3,3.6,15.5],[17.3,19,3.6,15.5],[-19,-9,1.6,3.6],[9,19,1.6,3.6],[13.8,16.2,-5.1,1.6]];addPaths(mp);
const h1=makeHouse(6,5,3,0xd04a38);h1.position.set(-7,0,-1);mp.g.add(h1);mp.blocks.push([-10.3,-3.7,-3.8,1.6]);
const h2=makeHouse(6,5,3,0x4a9a5a);h2.position.set(7,0,-1);mp.g.add(h2);mp.blocks.push([3.7,10.3,-3.8,1.6]);
const h3=makeHouse(5,4,2.8,0x4a6ad0);h3.position.set(-9,0,9.5);mp.g.add(h3);mp.blocks.push([-11.8,-6.2,7.2,11.8]);// タツヤの家
{const ts=makeSign('タツヤの家','');ts.scale.setScalar(0.78);ts.position.set(-12.6,0,12.3);mp.g.add(ts);mp.blocks.push([-13.3,-11.9,12.05,12.55]);mp.inter.push({x:-12.6,z:13.1,fz:12.3,r:1.2,act:()=>say(['表札に 書いてある。','「タツヤの家」'])});
const stone=M(0xc7b8a0),trim=M(0x526b94),lamp=M(0xffe3a0,{emissive:0xffc36a,emissiveIntensity:.55});
mk(BX(1.9,.12,.8),stone,-9,.06,11.92,mp.g,false);mk(BX(1.65,.15,.85),trim,-9,1.95,11.9,mp.g);[-.82,.82].forEach(dx=>{mk(BX(.13,1.8,.13),trim,-9+dx,.9,11.7,mp.g);mk(SP(.115,8,6),lamp,-9+dx,1.45,11.96,mp.g,false);});}
// 村の北東に案内の家。既存の道・家・池とは重ならない。
{const house=makeHouse(6,4.6,3,0xb67c35,0xffeed3);house.position.set(15,0,-7.5);mp.g.add(house);mp.blocks.push([11.7,18.3,-10.1,-5.05]);
const sign=makeSign('案内の家','旅の 知恵');sign.scale.setScalar(.8);sign.position.set(11.9,0,-4.45);mp.g.add(sign);mp.blocks.push([11.2,12.6,-4.7,-4.2]);mp.inter.push({x:11.9,z:-3.7,fz:-4.45,r:1.2,act:()=>say(['「案内の家」','旅の ことなら 何でも お聞きください。'])});
const trim=M(0x94602c),lamp=M(0xffe6ad,{emissive:0xffbd66,emissiveIntensity:.6});mk(BX(1.8,.12,.7),M(0xc7b8a0),15,.06,-4.85,mp.g,false);mk(BX(1.6,.15,.8),trim,15,1.95,-4.95,mp.g);[-.8,.8].forEach(dx=>mk(SP(.12,8,6),lamp,15+dx,1.5,-4.95,mp.g,false));}
const sg=makeSign('とよっちょむら','↑ 1番道路');sg.position.set(2.6,0,-10.5);sg.rotation.y=-0.2;mp.g.add(sg);mp.blocks.push([1.7,3.5,-10.8,-10.2]);mp.inter.push({x:2.6,z:-10,r:1.2,act:()=>say(['看板に書いてある。','「とよっちょむら」 ↑1番道路'])});
const pond=mk(CY(2.4,2.4,0.06,24),M(0x4a90d9,{roughness:0.15,metalness:0.1,flatShading:false}),8,0.02,9,mp.g,false);mp.circles.push([8,9,2.6]);for(let i=0;i<16;i++){const a=i/16*6.28;mk(new THREE.DodecahedronGeometry(rnd(0.25,0.4),0),M(0x8d8d95),8+Math.cos(a)*2.6,0.12,9+Math.sin(a)*2.6,mp.g);}
const fm=M(0xa07650);fenceLine(mp,-25,-15,-2.4,-15,0);fenceLine(mp,2.4,-15,25,-15,0);finishFences(mp,fm);mp.blocks.push([-25.3,-2.4,-15.25,-14.75],[2.4,25.3,-15.25,-14.75]);
const tp=[];for(const side of [-1,1]){for(let z=-13.5;z<=26;z+=1.85)for(const dx of [0,2])tp.push([side*(25+dx),z+(dx?.8:0),1.2]);}for(let x=-25;x<=25;x+=1.85)for(const z of [26,28])tp.push([x,z,1.2]);addForest(mp,tp,false);
const inner=[[-20,-9],[-19,-4],[20,-10],[21,-4],[-21,9],[21,9],[-21,21],[-12,22],[10,22],[21,21],[-13.5,-10],[10,-11.8]];inner.forEach(([x,z])=>addTree(mp,x,z,1.05));
// 南側は広場と庭。花壇は道から離し、通行を妨げない。
for(const [x,z] of [[-13,19],[13,19],[-20,-6],[20,-6]]){makeFlowers(mp.g,28,[x-1.7,x+1.7,z-1.2,z+1.2],(a,b)=>!blockedPt(mp,a,b,.3)&&!mp.paths.some(q=>inR(q,a,b,.3)));}
// 外周の森林と同じ位置に通行限界を置く。
mp.blocks.push([-27,-24.5,-15.2,26],[24.5,27,-15.2,26],[-25,25,25.5,28]);
mp.tall=[];
makeFlowers(mp.g,250,[-24,24,-14,25],(x,z)=>!mp.paths.some(r=>inR(r,x,z,0.3))&&!blockedPt(mp,x,z,0.4));
addGrass(mp,[-24,24,-15,25],9000);
const guard=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x5aa84a,topD:0x3a8a3a,cap:0x3a6ad0},2.4,-13.1,-Math.PI/2,null,null);guard.onTalk=guardTalk;guard.st.faceT=-Math.PI/2;mp.guard=guard;
addNPC(mp,{model:'mob_boy',style:'short',hair:0xd8a040,hair2:0xf0c060,top:0xf0a030,topD:0xd08020,scale:0.78},-3,7,0,['ぼく、大きくなったらモンスターマスターになるんだ！','でも、草むらはまだ怖いんだよね……'],(c,dt)=>{c.st.a=(c.st.a||0)+dt*0.45;const r=1.6;c.grp.position.x=-3.4+Math.cos(c.st.a)*r;c.grp.position.z=7+Math.sin(c.st.a)*r;c.grp.rotation.y=Math.atan2(-Math.sin(c.st.a),Math.cos(c.st.a));c.walk=1.6*0.45;});
addNPC(mp,{style:'bun',hair:0x2a1a12,top:0x7a5ad0,topD:0x5a3ab0,dress:true,pants:0xffd2a8},5.2,8.6,Math.PI/2,['この池の水は、とってもきれいなのよ。','昔はもっと大きな池だったって、長老が言ってたわ。'],(c,dt,t)=>{c.grp.rotation.y=Math.PI/2+Math.sin(t*0.4)*0.4;});
mp.triggers.push({r:[-7.8,-6.2,1.5,2.2],go:()=>goMap('home','door')},{r:[6.2,7.8,1.5,2.2],go:()=>goMap('elder','door')},{r:[-9.8,-8.2,12.12,12.7],go:()=>goMap('tatsuya','door')},{r:[14.25,15.75,-4.72,-4.08],go:()=>goMap('villageGuide','door'),to:'villageGuide',sp:'door'},{r:[-2.6,2.6,-15.2,-13.4],go:()=>{if(!G.party)blockExit();}});
mp.spawns={homeDoor:[-7,3,0],elderDoor:[7,3,0],tatsuDoor:[-9,13.5,0],guideDoor:[15,-3.5,0],north:[0,-13.6,0],title:[0,5,0]};mp.camOff=[0,11,12];mp.song='village';mergeRoute(mp);// 行商人（ショップ）：町ができるまでのお店
{const g=mp.g;const cart=new THREE.Group();mk(BX(1.6,0.7,0.9),M(0x8a5a32),0,0.6,0,cart);mk(BX(1.7,0.08,1.0),M(0x6b4422),0,0.98,0,cart);[[-0.6,0.5],[0.6,0.5],[-0.6,-0.5],[0.6,-0.5]].forEach(([x,z])=>{const w=mk(CY(0.28,0.28,0.08,12),M(0x3a2a1a),x,0.28,z,cart);w.rotation.x=Math.PI/2;});
[[-0.55,0xd23a3a],[-0.2,0x2f6fd1],[0.15,0x6cc04a],[0.5,0xe6b84a]].forEach(([x,c])=>mk(BX(0.28,0.22,0.28),M(c),x,1.13,0.1,cart));mk(BX(1.9,0.06,1.3),M(0xe8e0d0),0,1.75,0,cart);[[-0.8,-0.5],[0.8,-0.5],[-0.8,0.5],[0.8,0.5]].forEach(([x,z])=>mk(BX(0.06,0.8,0.06),M(0x6b4422),x,1.36,z,cart));
cart.position.set(12.2,0,5);cart.rotation.y=-Math.PI/2;g.add(cart);mp.blocks.push([11.6,12.8,4,6]);
const ped=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x6a8a3a,topD:0x4a6a2a,pants:0x5a4a3a,boot:0x3a2a1a,beard:true},11.1,5,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,3));
ped.onTalk=async()=>{await say(['いらっしゃい！ たびの 行商人だよ。','町に お店が できるまで、ここで 道具を 売っているんだ。'],'行商人');openShop('peddler');};
const sg2=makeSign('どうぐ','行商人の みせ');sg2.position.set(10.6,0,6.6);sg2.rotation.y=-0.4;g.add(sg2);mp.blocks.push([10.2,11,6.3,6.9]);}
kfVillage(mp);fsVillage(mp);return mp;}
