// areas/village
function buildHome(){const mp=newMap();interiorRoom(mp,0xf3e3c3);const g=mp.g;
rmPut(mp,'bedHome',K=>RK.bed(K,0x4a7ad8,1.6,2.4),-3.6,-2.7);mp.blocks.push([-4.5,-2.7,-4,-1.4]);
rmPut(mp,'tableHome',K=>{RK.round(K,0xe8dcc0);RK.cup(K,0.36,0.825,0.2,0xc86a50);RK.cup(K,-0.40,0.825,-0.1,0x5a86a8);RK.vase(K,0,0.83,-0.12);RK.chair(K,-1.15,0,Math.PI/2,0xb8483a);RK.chair(K,1.15,0,-Math.PI/2,0xb8483a);},1.6,0.2);mp.blocks.push([0.2,3,-0.6,1]);
rmPut(mp,'shelf1',K=>RK.shelf(K,1.8,2.2,true),3.6,-3.7);mp.blocks.push([2.6,4.6,-4,-3.2]);
rmPut(mp,'kitchen1',K=>RK.kitchen(K,true),1.2,-3.75);mp.blocks.push([-0.1,2.5,-4,-3.3]);
hmPlant(mp,4.2,3);
hmRug(mp,-1.2,0.8,1.6,0x6a8ad0);
const mom=addNPC(mp,{style:'bun',hair:0x6b3e22,top:0xe86a8a,topD:0xc85070,dress:true,apron:0xffffff,pants:0xffd2a8,boot:0x8a5a32},0.75,-2.75,Math.PI,null,(c,dt)=>turnTo(c,Math.PI,dt,4));mom.onTalk=momTalk;mom.cook=true;mom.style='glance';mp.mom=mom;
const pan=new THREE.Group();mk(CY(0.26,0.22,0.07,14),M(0x2a2a2e,{metalness:0.5,roughness:0.4}),0,0,0,pan);mk(BX(0.32,0.03,0.05),M(0x3a2a1a),0.38,0.02,0,pan);mk(SP(0.07,8,6),M(0xfff4c0),-0.05,0.04,0,pan).scale.set(1,0.3,1);mk(SP(0.04,8,6),M(0xffb020),-0.05,0.055,0,pan);pan.position.set(0.55,1.06,-3.62);g.add(pan);
const steam=[0,1,2,3].map(i=>mk(SP(0.09,8,6),M(0xffffff,{transparent:true,opacity:0.5,flatShading:false}),0.55,1.2,-3.62,g,false));
mp.update=(dt,t)=>{steam.forEach((m,i)=>{const k=(t*0.45+i*0.25)%1;m.position.set(0.55+Math.sin(t*2+i)*0.08,1.12+k*0.9,-3.62);m.scale.setScalar(0.6+k*1.6);m.material.opacity=0.45*(1-k);});};
// パソコン（ボックス）
rmPC(mp,3.7,1.3,-Math.PI/2);mp.blocks.push([3.25,4.6,0.6,2]);mp.inter.push({x:3.4,z:1.3,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});
mp.triggers.push({r:[-1,1,3.55,5],go:viLeave});
mp.spawns={start:[-2.4,-0.8,0],door:[0,2.9,Math.PI],mom:[0.35,-1.55,Math.PI*0.85]};mp.camOff=[0,8,8];mp.song='inside';fsHome(mp);return mp;}
function buildElder(){const mp=newMap();interiorRoom(mp,0xe8dcc0);const g=mp.g;
[-3.4,3.4].forEach(x=>{rmPut(mp,'shelfE'+x,K=>RK.shelf(K,2,2.6,true,0x6b4422),x,-3.75);mp.blocks.push([x-1.1,x+1.1,-4,-3.3]);});
rmPut(mp,'tableE',K=>{K.push(0,0.035,0);RK.rect(K,4.6,1.3,0);K.pop();},0,-1.6);mp.blocks.push([-2.5,2.5,-2.4,-0.9]);
mk(BX(0.9,1.4,0.1),M(0xf3ecd8),0,2,-4.02,g,false);mk(BX(0.06,1.5,0.14),M(0x6b4422),0,2,-4.0,g);
mp.starters={};['hinokon','mizutama','happaru'].forEach((id,i)=>{const x=-1.5+i*1.5;pkPut(g,'cushion',K=>{K.lathe([[0.36,0],[0.44,0.05],[0.40,0.11],[0.30,0.125]],14,0,0,0,{k:'cloth',c:0xb03a30});K.lathe([[0.445,0.035],[0.455,0.055],[0.445,0.07]],14,0,0,0,{k:'gold',c:0xd8b050,open:true});for(let i=0;i<4;i++){const a=i*1.571+0.78;K.ball(0.045,Math.cos(a)*0.46,0.05,Math.sin(a)*0.46,{k:'gold',c:0xd8b050,lo:1});}},x,0.865,-1.6);if(G.flags.starter===id||(G.flags.rivalTook&&rivalStarter()===id)||G.flags.allStarters)return;const m=makeMon(id);m.scale.setScalar(0.62);m.position.set(x,0.98,-1.6);g.add(m);mp.starters[id]=m;mp.inter.push({x,z:-1.1,fz:-1.6,r:1.1,act:()=>pickStarter(id)});});
hmPlant(mp,-4.2,2.8,0x5a7aa8);
hmRug(mp,0,1.2,1.8,0xb04a3a);
const el=addNPC(mp,{model:'elder',style:'bald',beard:true,top:0x6a5a8a,topD:0x4a3a6a,dress:true,pants:0xffd2a8,boot:0x5a3a1e,scale:0.95},3.3,-1.5,G.flags.elderMet?-Math.PI/2:Math.PI,null,null);el.onTalk=elderTalk;el.st.faceT=G.flags.elderMet?-Math.PI/2:Math.PI;mp.elder=el;
mp.onEnter=async()=>{if(G.flags.elderMet)return;G.mode='trans';await wait(500);el.talking=true;await say(['……ん？'],'長老');await walkTo(el,0.9,1.0,1.5);await walkPlayer(0,2.05);lookAt(player,el);
await say(['おお、来たか。','そろそろ、おまえも旅に出る年頃じゃな。','父さんと兄ちゃんを探したいんじゃろう？','……わかっておる。止めはせんよ。','こっちへ来なさい。'],'長老');el.talking=false;
await Promise.all([walkTo(el,3.3,-1.5,1.5),wait(400).then(()=>walkPlayer(0,-0.35))]);el.st.faceT=-Math.PI/2;player.st.faceT=Math.PI;await wait(350);el.talking=true;
await say(['この机の上に、3匹のモンスターがおる。','好きな1匹を選ぶがよい。そばに行って、Aで調べるんじゃ。'],'長老');el.talking=false;G.flags.elderMet=true;G.mode='field';};
mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('village','elderDoor')});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';kfElderHouse(mp);return mp;}
function buildVillage(){const mp=newMap();mp.bounds=[-25,25,-15.2,26];groundPlane(mp,84,226,0,-67);
/* ふるさとの 里山（2026-12-31）：床・田んぼ・水車などは sato_city.js の viCity。道の 形は VI_PATH */mp.paths=[];viFloor(mp);
const h1=viHouse(6,5,3,0xd04a38,0,{id:'home'});h1.position.set(-7,0,-1);mp.g.add(h1);mp.blocks.push([-10.3,-3.7,-3.8,1.6]);
const h2=viHouse(6,5,3,0x4a9a5a,0,{id:'elder'});h2.position.set(7,0,-1);mp.g.add(h2);mp.blocks.push([3.7,10.3,-3.8,1.6]);
const h3=viHouse(5,4,2.8,0x4a6ad0,0,{id:'tatsuya'});h3.position.set(-9,0,9.5);mp.g.add(h3);mp.blocks.push([-11.8,-6.2,7.2,11.8]);// タツヤの家
{const ts=makeSign('タツヤの家','');ts.scale.setScalar(0.78);ts.position.set(-12.6,0,12.3);mp.g.add(ts);mp.blocks.push([-13.3,-11.9,12.05,12.55]);mp.inter.push({x:-12.6,z:13.1,fz:12.3,r:1.2,act:()=>say(['表札に 書いてある。','「タツヤの家」'])});
}
// 村の北東に案内の家。既存の道・家・池とは重ならない。
{const house=viHouse(6,4.6,3,0xb67c35,0,{id:'guide'});house.position.set(15,0,-7.5);mp.g.add(house);mp.blocks.push([11.7,18.3,-10.1,-5.05]);
const sign=makeSign('案内の家','旅の 知恵');sign.scale.setScalar(.8);sign.position.set(11.9,0,-4.45);mp.g.add(sign);mp.blocks.push([11.2,12.6,-4.7,-4.2]);mp.inter.push({x:11.9,z:-3.7,fz:-4.45,r:1.2,act:()=>say(['「案内の家」','旅の ことなら 何でも お聞きください。'])});
}
const sg=makeSign('とよっちょむら','↑ 1ばんどうろ');sg.position.set(2.6,0,-10.5);sg.rotation.y=-0.2;mp.g.add(sg);mp.blocks.push([1.7,3.5,-10.8,-10.2]);mp.inter.push({x:2.6,z:-10,r:1.2,act:()=>say(['看板に書いてある。','「とよっちょむら」 ↑1ばんどうろ'])});
mk(CY(2.55,2.55,0.05,28),spPondM(),8,0.025,9,mp.g,false);mp.circles.push([8,9,2.6]);spPond(mp,8,9,2.5);
const fm=M(0xa07650);fenceLine(mp,-25,-15,-2.4,-15,0);fenceLine(mp,2.4,-15,25,-15,0);finishFences(mp,fm);mp.blocks.push([-25.3,-2.4,-15.25,-14.75],[2.4,25.3,-15.25,-14.75]);
/* 西の 入り江：かんいボートで「ほむら水路」へ（2026-12-27） */{const g=mp.g;mp.water.push({e:[-23.4,8.6,3.7,3.5]},{r:[-34,-23,6.4,10.8]});const p=mk(CY(1,1,0.04,28),yhWaterM(),-23.4,0.03,8.6,g,false);p.scale.set(3.7,1,3.5);mk(BX(18,0.04,4.4),yhWaterM(),-33,0.034,8.6,g,false);mp.sea=(X,Z)=>X<-24.4&&Math.abs(Z-8.6)<3.2;mp.boat=[{e:[-23.4,8.6,3.7,3.5]},[-26,-23,6.4,10.8]];mp.boatArea='ほむら水路';
  /* 水路の 岸：石と 草で ふちを かくす */for(let i=0;i<16;i++){const x=-26.6-(i>>1)*1.25,s=i%2?1:-1;pkPut(g,'sviBank'+(i%4),K=>{for(let k=0;k<4;k++)K.rock(K.r(0.45,0.85),K.r(0.26,0.5),K.r(0.32,0.55),(k-1.5)*0.42,0.04,K.r(-0.14,0.14),{c:[0x9a9284,0x8a8478,0xa49a88][k%3],j:0.10});},x+(i%3)*0.16,0,8.6+s*(2.32+(i%4)*0.07),i,1);if(i%3===0)pkPut(g,'p_wild'+(i%3),PROP.wild.f,x,0,8.6+s*3.1,i,1);}
  boatDock(mp,{x:-19.8,z:8.6,d:'w',len:1.0,sign:['ボート乗り場','西：ほむら水路',-21.0,4.0],lines:['看板に書いてある。','「村の ボート乗り場」 西の 入り江は「ほむら水路」へ 続いています。','流れが 速いので ご注意を。かんいボートは、ミライポートの どうぐやへ。']});mp.triggers.push({r:[-25,-23.9,6.2,11],go:()=>goMap('suiC','south')});}
const tp=[];for(const side of [-1,1]){for(let z=-13.5;z<=26;z+=1.85)for(const dx of [0,2]){if(side<0&&z>3.6&&z<16.4)continue;if((dx&&Math.round((z+13.5)/1.85)%2)||(z>16&&!dx))continue;tp.push([side*(25+dx),z+(dx?.8:0),1.2]);}}for(let x=-25;x<=25;x+=1.85)for(const z of [26.4,28.4]){if(Math.round((x+25)/1.85)%2===(z>27?1:0)||(z<27&&Math.abs(x)<18.5&&Math.abs(x)>3.6))continue;tp.push([x,z,1.2]);}addForest(mp,tp,false);
const inner=[[-23,-4.4],[21,-2],[21.6,10.4]];inner.forEach(([x,z])=>addTree(mp,x,z,1.05));
// 南側は広場と庭。花壇は道から離し、通行を妨げない。
for(const [x,z] of [[-13,19],[13,19],[-20,-6],[20,-6]]){makeFlowers(mp.g,28,[x-1.7,x+1.7,z-1.2,z+1.2],(a,b)=>!blockedPt(mp,a,b,.3)&&!mp.paths.some(q=>inR(q,a,b,.3)));}
// 外周の森林と同じ位置に通行限界を置く。
mp.blocks.push([-27,-24.5,-15.2,26],[24.5,27,-15.2,26],[-25,25,25.5,28]);
mp.tall=[];
makeFlowers(mp.g,120,[-24,24,-14,25],(x,z)=>!mp.paths.some(r=>inR(r,x,z,0.3))&&!blockedPt(mp,x,z,0.4));
addGrass(mp,[-24,24,-15,25],6400);
const guard=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x5aa84a,topD:0x3a8a3a,cap:0x3a6ad0},2.4,-13.1,-Math.PI/2,null,null);guard.onTalk=guardTalk;guard.st.faceT=-Math.PI/2;mp.guard=guard;
addNPC(mp,{model:'mob_boy',style:'short',hair:0xd8a040,hair2:0xf0c060,top:0xf0a030,topD:0xd08020,scale:0.78},-3,7,0,['ぼく、大きくなったらモンスターマスターになるんだ！','でも、草むらはまだ怖いんだよね……'],(c,dt)=>{c.st.a=(c.st.a||0)+dt*0.45;const r=1.6;c.grp.position.x=-3.4+Math.cos(c.st.a)*r;c.grp.position.z=7+Math.sin(c.st.a)*r;c.grp.rotation.y=Math.atan2(-Math.sin(c.st.a),Math.cos(c.st.a));c.walk=1.6*0.45;});
addNPC(mp,{style:'bun',hair:0x2a1a12,top:0x7a5ad0,topD:0x5a3ab0,dress:true,pants:0xffd2a8},5.2,8.6,Math.PI/2,['この池の水は、とってもきれいなのよ。','昔はもっと大きな池だったって、長老が言ってたわ。'],(c,dt,t)=>{c.grp.rotation.y=Math.PI/2+Math.sin(t*0.4)*0.4;});
mp.triggers.push({r:[-7.8,-6.2,1.5,2.2],go:()=>goMap('home','door')},{r:[6.2,7.8,1.5,2.2],go:()=>goMap('elder','door')},{r:[-9.8,-8.2,12.12,12.7],go:()=>goMap('tatsuya','door')},{r:[14.25,15.75,-4.72,-4.08],go:()=>goMap('villageGuide','door'),to:'villageGuide',sp:'door'},{r:[-2.6,2.6,-15.2,-13.4],go:()=>{if(!G.party)blockExit();}});
mp.spawns={homeDoor:[-7,3,0],elderDoor:[7,3,0],tatsuDoor:[-9,13.5,0],guideDoor:[15,-3.5,0],north:[0,-13.6,0],title:[0,5,0],sui:[-22.4,8.6,Math.PI/2]};mp.camOff=[0,11,12];mp.song='village';mergeRoute(mp);// 行商人（ショップ）：町ができるまでのお店
{const g=mp.g;const cart=spCart();
cart.position.set(12.2,0,5);cart.rotation.y=-Math.PI/2;g.add(cart);mp.blocks.push([11.6,12.8,4,6]);
const ped=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x6a8a3a,topD:0x4a6a2a,pants:0x5a4a3a,boot:0x3a2a1a,beard:true},11.1,5,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,3));
ped.onTalk=async()=>{await say(['いらっしゃい！ たびの 行商人だよ。','町に お店が できるまで、ここで 道具を 売っているんだ。'],'行商人');openShop('peddler');};
const sg2=makeSign('どうぐ','行商人の みせ');sg2.position.set(10.6,0,6.6);sg2.rotation.y=-0.4;g.add(sg2);mp.blocks.push([10.2,11,6.3,6.9]);}
viCity(mp);{const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);twTick(mp);};}kfVillage(mp);fsVillage(mp);return mp;}
