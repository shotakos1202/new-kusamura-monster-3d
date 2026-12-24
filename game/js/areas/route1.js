// areas/route1
function mergeRoute(mp){const OZ=-15.2,r=buildRoute(true);r.g.position.z=OZ;mp.g.add(r.g);const sh=a=>[a[0],a[1],a[2]+OZ,a[3]+OZ];
r.lowPassages.forEach(pass=>mp.lowPassages.push(sh(pass)));r.subareas.forEach(a=>mp.subareas.push({name:a.name,r:sh(a.r)}));
r.blocks.forEach(b=>mp.blocks.push(sh(b)));r.circles.forEach(([x,z,q])=>mp.circles.push([x,z+OZ,q]));r.tall.forEach(t=>mp.tall.push(shA(t,OZ)));r.deep.forEach(d=>mp.deep.push({a:shA(d.a,OZ),y:d.y}));r.walk.forEach(w=>mp.walk.push(shA(w,OZ)));r.trails.forEach(w=>mp.trails.push(shA(w,OZ)));if(mp.walk.length)mp.walk.push({r:mp.bounds});r.paths.forEach(t=>mp.paths.push(sh(t)));
r.solids.forEach(q=>mp.solids.push(q.c?{c:[q.c[0],q.c[1]+OZ,q.c[2]],top:q.top}:{r:sh(q.r),top:q.top}));r.water.forEach(w=>mp.water.push(w.e?{e:[w.e[0],w.e[1]+OZ,w.e[2],w.e[3]]}:{r:sh(w.r)}));r.ladders.forEach(l=>mp.ladders.push({r:sh(l.r),dir:l.dir,top:l.top}));
r.triggers.forEach(t=>t.go&&String(t.go).includes('hanasaki')&&mp.triggers.push({r:sh(t.r),go:t.go}));mp.spawns.hanasakiSouth=[0,-148.4+OZ,0];
r.inter.forEach(o=>mp.inter.push(Object.assign({},o,{z:o.z+OZ,fz:o.fz!=null?o.fz+OZ:undefined})));
r.npcs.slice().forEach(n=>{r.g.remove(n.grp);n.grp.position.z+=OZ;mp.g.add(n.grp);mp.npcs.push(n);});mp.areas=[mp.bounds,[-28,28,-166.2,-14.6]];
// 村と 1ばんどうろは 1枚の マップ。場所の 名前（バトルの 背景・野生の 表）と 曲は、北の 出口（z=-15.2）で 切りかえる
mp.area='とよっちょむら';mp.zones=[{r:[-32,32,-170,-15.2],area:'1ばんどうろ'}];
Object.defineProperty(mp,'song',{get(){return areaAt(mp,player.grp.position.x,player.grp.position.z)==='1ばんどうろ'?'route':'village';},configurable:true});
const u0=mp.update;mp.update=(dt,t)=>{if(u0)u0(dt,t);if(G.mode==='field')bgm(mp.song);};}
function buildRoute(merged){const mp=newMap();mp.natureCap=40;mp.clear=[[-7,7,-9,1],[-7,7,-151,-139]];entranceGate(mp,0,-1.6,0,'1ばんどうろ','ハナサキタウン まで 一本道','とよっちょむら','');entranceGate(mp,0,-147.6,0,'ハナサキタウン','この先','1ばんどうろ','');mp.area='1ばんどうろ';mp.deepArea='まよいの もり';mp.bounds=[-28,28,-150,0.9];if(!merged)groundPlane(mp,70,170,0,-75);const g=mp.g;
const rockT=rockMap('#8a7e6a',2,1),rockM=M(0xffffff,{map:rockT}),stoneM=M(0x9a958a),woodM=M(0x9a6e44),woodD=M(0x6b4422),fenceM=M(0xa07650),grassTop=tex(32,32,(gg,w,h)=>noise(gg,w,h,'#4f9a38',['#5fb043','#468a30']),1,1);
const water=M(0x3f8fe0,{transparent:true,opacity:0.86,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a3a80,emissiveIntensity:0.25});
const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
const box=(r,top,mat,cap)=>{mp.solids.push({r,top});mk(BX(r[1]-r[0],top,r[3]-r[2]),mat,(r[0]+r[1])/2,top/2,(r[2]+r[3])/2,g);if(cap){const c=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),cap,(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,g,false);c.rotation.x=-Math.PI/2;}};
const capM=(w,h)=>{const t=grassClone();t.needsUpdate=true;t.repeat.set(w/4,h/4);return M(0xffffff,{map:t,flatShading:false});};
mp.keep=[[1.3,4,-10.5,-7.5],[-4,-1.3,-23.5,-20.5],[1.3,4,-61.5,-58.5],[-4,-1.3,-101.5,-98.5],[-4,0,-143,-140]];/* rects kept clear of decoration */
/* road + side trails */
mp.paths=[[-1.2,1.2,-34.6,merged?0.2:2],[-1.2,1.2,-148,-43.4]];addPaths(mp);
mp.trails=[C(1.2,-60.5,2.2,-60.5,0.8),C(-1.2,-56.5,-16.5,-57.4,0.8),C(1.2,-121.5,13.5,-121.5,0.8),C(-1.2,-134.6,-8.2,-134.6,0.78),C(-1.2,-95,-10,-96,0.8),C(-1.2,-20,-8,-24,0.7)];addTrails(mp);
/* river, lake, bridge, stepping stones, island */
mp.water.push({r:[-28,28,-41.5,-36.5]},{e:[-17,-40,9,7]});
mk(BX(56,0.04,5),water,0,0.03,-39,g,false);const lk=mk(CY(1,1,0.04,40),water,-17,0.035,-40,g,false);lk.scale.set(9,1,7);
mk(BX(56,0.03,0.5),M(0x6a5a3a,{flatShading:false}),0,0.02,-36.4,g,false);mk(BX(56,0.03,0.5),M(0x6a5a3a,{flatShading:false}),0,0.02,-41.6,g,false);
mp.solids.push({r:[-1.5,1.5,-42,-36],top:0.45},{r:[-1.5,1.5,-36,-35.3],top:0.3},{r:[-1.5,1.5,-35.3,-34.6],top:0.15},{r:[-1.5,1.5,-42.7,-42],top:0.3},{r:[-1.5,1.5,-43.4,-42.7],top:0.15});
spPlanks(g,[-1.5,1.5,-42,-36],0.45,{lx:false,rail:0.82,ph:0.1});[[-35.65,0.3],[-34.95,0.15],[-42.35,0.3],[-43.05,0.15]].forEach(([z,t])=>spPlanks(g,[-1.5,1.5,z-0.35,z+0.35],t,{lx:false,piles:false}));mp.blocks.push([-1.8,-1.45,-42.2,-35.8],[1.45,1.8,-42.2,-35.8]);
const stone=(x,z)=>{mp.solids.push({c:[x,z,0.55],top:0.25});mk(CY(0.55,0.6,0.32,10),stoneM,x,0.12,z,g);};
[[10,-37.4],[10.3,-39.1],[9.9,-40.8]].forEach(q=>stone(...q));[[-15.6,-34.3],[-16.7,-35.9],[-17.7,-37.5]].forEach(q=>stone(...q));
mp.solids.push({c:[-19.5,-40.2,2.3],top:0.18});mk(CY(2.3,2.5,0.36,24),M(0xffffff,{map:grassTop,flatShading:false}),-19.5,0.05,-40.2,g);
mp.keep.push([-28,28,-48,-33]);
/* hill: plateau with stairs, ladder and fence */
const PLT=[6,26,-85,-55];box(PLT,2.4,rockM,capM(20,30));
for(let i=0;i<8;i++){const t=(i+1)*0.3;mp.solids.push({r:[2+i*0.5-0.02,2.5+i*0.5+0.02,-62,-59],top:t});mk(BX(0.5,t,3),stoneM,2.25+i*0.5,t/2,-60.5,g);}
[-62.1,-58.9].forEach(z=>{for(let i=0;i<8;i++)mk(BX(0.5,(i+1)*0.3+0.15,0.12),stoneM,2.25+i*0.5,((i+1)*0.3+0.15)/2,z,g);});mp.blocks.push([1.9,6,-62.4,-62.05],[1.9,6,-58.95,-58.6]);
mp.ladders.push({r:[17.9,19.1,-55.1,-54.3],dir:[0,-1],top:2.4});[17.95,19.05].forEach(x=>mk(BX(0.08,2.7,0.08),woodD,x,1.35,-54.9,g));for(let y=0.3;y<2.6;y+=0.32)mk(BX(1.1,0.06,0.06),woodM,18.5,y,-54.9,g);
fenceRect(mp,PLT,2.4,{w:[-62,-59],s:[17.8,19.2]},fenceM);mp.keep.push([0.5,27,-87,-52]);
/* ledge terrace: too high to jump up, so reach it by the north stairs and hop down the south edge */
const TER=[10,26,-118,-100];box(TER,1.8,rockM,capM(16,18));mk(BX(16,0.12,0.5),M(0xc8b890),18,1.8,-100.2,g);
for(let i=0;i<6;i++){const t=(i+1)*0.3,z1=-118-0.5*(5-i);mp.solids.push({r:[12,15,z1-0.52,z1+0.02],top:t});mk(BX(3,t,0.5),stoneM,13.5,t/2,z1-0.25,g);}
mp.blocks.push([11.6,11.95,-121.2,-118],[15.05,15.4,-121.2,-118]);[11.78,15.22].forEach(x=>mk(BX(0.12,1.2,3),stoneM,x,0.6,-119.5,g));
fenceRect(mp,TER,1.8,{n:[11.9,15.1],s:[TER[0],TER[1]]},fenceM);mp.keep.push([8,27,-123,-98]);
/* parkour pillars to a fenced platform */
[[-12,-96,0.6],[-14.2,-98.4,1.2],[-16.4,-100.4,1.8],[-18.2,-102.7,2.4]].forEach(([x,z,t])=>{mp.solids.push({c:[x,z,0.7],top:t});mk(CY(0.7,0.8,t,10),rockM,x,t/2,z,g);mk(CY(0.7,0.7,0.04,10),M(0x5fb043),x,t+0.01,z,g,false);});
const PLF=[-25,-18.6,-110,-102];box(PLF,2.4,rockM,M(0x5fb043,{flatShading:false}));fenceRect(mp,PLF,2.4,{e:[-104.4,-102]},fenceM);mp.keep.push([-26,-9,-112,-93]);
/* hedge maze (fixed seed, always solvable) */
const MX=-24,MZ=-58,CS=3,NW=6,NH=5;let seed=7;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;const vis=new Set(),open=new Set(),st=[[2,0]];vis.add('2,0');
while(st.length){const [cx,cz]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[cx+a,cz+b]).filter(([a,b])=>a>=0&&a<NW&&b>=0&&b<NH&&!vis.has(a+','+b));if(!nb.length){st.pop();continue;}const [nx,nz]=nb[Math.floor(rr()*nb.length)];open.add([cx,cz,nx,nz].join());open.add([nx,nz,cx,cz].join());vis.add(nx+','+nz);st.push([nx,nz]);}
const hedge=[],hw=(x0,z0,x1,z1)=>{const r=[Math.min(x0,x1)-0.4,Math.max(x0,x1)+0.4,Math.min(z0,z1)-0.4,Math.max(z0,z1)+0.4];mp.blocks.push(r);hedge.push({m:mtx((r[0]+r[1])/2,0,(r[2]+r[3])/2,0,0,0,r[1]-r[0],1.15,r[3]-r[2]),c:new THREE.Color().setHSL(rnd(0.3,0.33),0.55,rnd(0.28,0.33))});};
const X=c=>MX+c*CS,Z=c=>MZ-c*CS;
for(let cz=0;cz<NH;cz++)for(let cx=0;cx<NW;cx++){if(cx<NW-1&&!open.has([cx,cz,cx+1,cz].join()))hw(X(cx+1),Z(cz),X(cx+1),Z(cz+1));if(cz<NH-1&&!open.has([cx,cz,cx,cz+1].join()))hw(X(cx),Z(cz+1),X(cx+1),Z(cz+1));}
hw(X(0),Z(0),X(2),Z(0));hw(X(3),Z(0),X(NW),Z(0));hw(X(0),Z(NH),X(NW),Z(NH));hw(X(0),Z(0),X(0),Z(NH));hw(X(NW),Z(0),X(NW),Z(NH));
chunkInst(g,TG.box,M(0xffffff,{roughness:0.95}),hedge,true,16);
let far=[2,0],dist={'2,0':0},qq=[[2,0]];while(qq.length){const [a,b]=qq.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{const k=(a+u)+','+(b+v);if(dist[k]==null&&open.has([a,b,a+u,b+v].join())){dist[k]=dist[a+','+b]+1;if(dist[k]>dist[far.join()])far=[a+u,b+v];qq.push([a+u,b+v]);}});}
const mzItem=[X(far[0])+CS/2,Z(far[1])-CS/2];mp.keep.push([MX-1.5,X(NW)+1.5,Z(NH)-1.5,MZ+2]);
/* fallen log (jump over it) and boulders */
mp.solids.push({r:[-15,-8.5,-29.3,-28.7],top:0.6});const lg=mk(CY(0.32,0.34,6.5,10),woodD,-11.75,0.3,-29,g);lg.rotation.z=Math.PI/2;
const rocks=[[-20,-8,1.1],[17,-6,0.9],[22,-30,1.2],[-23,-50,1.0],[14,-48,0.8],[-4,-78,0.9],[24,-92,1.1],[-24,-88,1.0],[3,-112,0.9],[-6,-140,1.1],[22,-143,1.0],[-26,-120,1.2]];
rocks.forEach(([x,z,sc])=>{const r=mk(new THREE.DodecahedronGeometry(sc,0),rockM,x,sc*0.55,z,g);r.rotation.set(rnd(0,3),rnd(0,3),0);r.scale.y=0.75;mp.circles.push([x,z,sc*0.95]);});
/* しゃがみでくぐる岩の割れ目と、奥の小さな空き地 */
mp.subareas.push({name:'こもれびの くぼみ',r:[-13,-5.2,-138.9,-130.1]});
mp.keep.push([-15,-2.1,-141.5,-129.2]);
mp.clear.push([-14,-3,-139.8,-129.8]);
const ledges=[
  [-13.7,-12.9,-139.3,-130],[-13.7,-4.3,-139.3,-138.6],
  [-13.7,-4.3,-130.5,-129.8],[-5.2,-3.6,-139.3,-135.7],
  [-5.2,-3.6,-133.5,-129.8]
];
for(const r of ledges){
  mp.blocks.push(r);
  mk(BX(r[1]-r[0],1.95,r[3]-r[2]),rockM,(r[0]+r[1])/2,0.98,(r[2]+r[3])/2,g);
}
mp.lowPassages.push([-5.2,-3.6,-135.7,-133.5]);
mk(BX(1.6,0.58,2.3),rockM,-4.4,1.27,-134.6,g);
for(const [x,z,scale] of [[-4.4,-135.5,0.72],[-4.5,-133.8,0.66],[-4.4,-134.65,0.57],[-6,-138.8,0.71],[-9.1,-130.2,0.64]]){
  const cap=mk(new THREE.DodecahedronGeometry(1,0),rockM,x,1.75,z,g);
  cap.scale.set(scale,scale*0.40,scale*0.74);
  cap.rotation.y=x*0.4;
}

const moss=M(0x658c42),flowers=M(0xffdb95);
for(let i=0;i<8;i++){
  const x=-12+i%4*1.75,z=i<4?-138:-131.2;
  const plant=mk(new THREE.DodecahedronGeometry(0.39,0),moss,x,0.13,z,g,false);
  plant.scale.set(1.25,0.45,0.75);
  mk(SP(0.10,6,4),flowers,x+0.13,0.28,z-0.04,g,false);
}
/* grass */
mp.tall=[E(-6,-6,3.5,2.5),E(6.5,-12,4,3),E(-14,-17,5,3.5),E(16,-22,6,4),E(-4.5,-25,2.6,1.8),E(8,-46,5,2.4),E(-6,-50,4,2.4),E(19,-90,5,3),E(-6,-88,4,3),E(-16,-80,6,3.5),E(4,-132,5,3.5),E(18,-138,6,4),E(-20,-139,5,3.5),E(-2.8,-104,1.6,3)];
mp.deep=[{a:E(16,-70,6,8),y:2.4},{a:E(18,-109,5.5,5.5),y:1.8},{a:E(-14,-127,7,4.5),y:0}];
/* maze tall grass in a couple of cells */
mp.tall.push([X(0)+0.5,X(1)-0.5,Z(2)+0.5,Z(1)-0.5],[X(4)+0.5,X(5)-0.5,Z(3)+0.5,Z(2)-0.5]);
addTall(mp,null,18);addDeep(mp);
/* items */
const items=[['r1',-19.5,-40.2,0.18,'potion',2],['r2',22,-58.4,2.4,'ball',3],['r3',-21.8,-105,2.4,'ball',2],['r4',-21.2,-107,2.4,'potion',1],['r5',mzItem[0],mzItem[1],0,'potion',2],['r6',23.5,-102.5,1.8,'ball',3],['r7',-10.9,-134.6,0,'revive',1]];
items.forEach(([id,x,z,y,kind,n])=>{if(G.flags.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(G.flags.items[id])return;G.flags.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
/* forest: border rows + clusters in the open field */
const border=[];
// 村との接続部の左右の行き止まりを、連続した林で自然に閉じる。
for(const side of [-1,1])for(let x=merged?25.4:16.4;x<=28;x+=1.65)for(const z of [0.15,1.7])border.push([side*x,z,1.22]);
for(let z=-0.5;z>-152;z-=2.1){[-27.4,-29.6].forEach((x,k)=>border.push([x+rnd(-0.4,0.4),z+rnd(-0.5,0.5)+k,rnd(0.95,1.3)]));[27.4,29.6].forEach((x,k)=>border.push([x+rnd(-0.4,0.4),z+rnd(-0.5,0.5)-k,rnd(0.95,1.3)]));}
for(let x=-26;x<=26;x+=2.2)[-150.8,-153].forEach(z=>border.push([x+rnd(-0.5,0.5),z+rnd(-0.4,0.4),rnd(0.95,1.3)]));
mp.blocks.push([-30,-26.4,-155,1],[26.4,30,-155,1]);
// 境界の当たり判定にも見た目を合わせる。村の通路は塞がない。
const corner=merged?25.4:16.4;mp.blocks.push([-28,-corner,-0.35,0.9],[corner,28,-0.35,0.9]);
const clearOf=(x,z,m)=>!mp.paths.some(r=>inR(r,x,z,m+0.4))&&!onTrail(mp,x,z,m)&&!blockedPt(mp,x,z,m)&&!mp.keep.some(r=>inR(r,x,z,m*0.5))&&!mp.tall.some(r=>inA(r,x,z,m*0.6))&&!mp.deep.some(d=>inA(d.a,x,z,m*0.6))&&!items.some(it=>Math.hypot(x-it[1],z-it[2])<m+1.5)&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+m*0.8)&&!inClear(mp,x,z)&&x>-25&&x<25&&z<-3&&z>-146;
const clusters=[],bush=[];for(let i=0;i<300&&clusters.length<16;i++){const x=rnd(-23,23),z=rnd(-144,-5);if(clearOf(x,z,3.4)&&!clusters.some(c=>Math.hypot(c[0]-x,c[1]-z)<10))clusters.push([x,z]);}
const inner=[];clusters.forEach(([cx,cz])=>{const n=3+Math.floor(Math.random()*4);for(let j=0;j<n*3&&n>0;j++){const x=cx+rnd(-3,3),z=cz+rnd(-3,3);if(clearOf(x,z,1.3)){inner.push([x,z,rnd(0.8,1.15)]);mp.circles.push([x,z,0.6]);}}for(let j=0;j<3;j++){const x=cx+rnd(-4,4),z=cz+rnd(-4,4);if(clearOf(x,z,1))bush.push([x,z,rnd(0.8,1.1)]);}});
mp.circles=mp.circles.filter(c=>!inner.some(t=>t[0]===c[0]&&t[1]===c[1]));addForest(mp,border,false);addForest(mp,inner,true);addBushes(mp,bush,true);
/* signs */
const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
sign(2.8,-1.6,0,'1番道路','↑ ハナサキタウン',['看板に書いてある。','「1番道路」 ↑ハナサキタウン']);
sign(-2.25,-132.9,0,'岩の すきま','しゃがんで くぐろう',['足元に 低い岩の すきまがある。','しゃがんで 進めば、奥まで 行けそうだ。']);
sign(-3,-32.5,0,'この先 川','西の小島へは 飛び石で',['看板に書いてある。','「この先 川あり。橋をわたろう」','「西の小島へは、飛び石をジャンプで」']);
sign(-2.6,-58.4,0,'みどりの迷路','いちばん奥に 宝物',['看板に書いてある。','「みどりの迷路」','「いちばん奥に、宝物があるらしい」']);
sign(2.6,-63.6,0,'見晴らしの丘','階段・はしごで登れる',['看板に書いてある。','「見晴らしの丘」','「この階段か、東側のはしごで登れます」']);
sign(-9.5,-93,0.3,'岩の足場','ジャンプで登ろう',['看板に書いてある。','「岩の足場」','「ジャンプで上まで登れるかな？」']);
sign(8.2,-97.6,0,'段差に注意','飛び降りられます',['看板に書いてある。','「この先、高い段差」','「下からは登れません。北の階段を使おう」']);

for(let x=-26;x<=26;x+=1.5){if(Math.abs(x)<2.4)continue;fenceLine(mp,x,-148.6,Math.min(26,x+1.5),-148.6,0);}mp.blocks.push([-28,-1.8,-150,-148.3],[1.8,28,-150,-148.3]);mp.paths.push([-1.2,1.2,-150,-148]);addPaths(mp,[[-1.2,1.2,-150,-148]]);finishFences(mp,fenceM);
makeFlowers(g,260,[-26,26,-147,-2],(x,z)=>!mp.paths.some(r=>inR(r,x,z,0.3))&&!onTrail(mp,x,z,0.2)&&!mp.tall.some(r=>inA(r,x,z,0.3))&&!mp.deep.some(d=>inA(d.a,x,z,0.3))&&!blockedPt(mp,x,z,0.4));
addGrass(mp,[-26,26,-149,1],14000);
/* npcs */ addTrainer(mp,'r1_test',2.6,-9,-Math.PI/2,5);
addTrainer(mp,'r1_takumi',-2.6,-141.5,Math.PI/2,5);
addNPC(mp,{style:'short',hair:0x5a3a1e,top:0xe8e0c0,topD:0xc8b890,cap:0x6aa84f},-2.2,-2.6,Math.PI/2,['草むらに入ると、野生のモンスターが飛び出してくるよ！','背の高い草むらには、ふつうより強いモンスターがいるらしい。','しゃがんで歩くと、見つかりにくくなるよ。']);
addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x3a7ad0,topD:0x2a5ab0,cap:0xd8c090},-6,-35.2,Math.PI,['いい川だろう？ 橋の向こうにも、草むらが続いてるぞ。','西の小島には、何か落ちてるって話だ。']);
addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0xe080a0,topD:0xc06080},-12,-56.2,0,['この迷路、子供のころはよく迷ったわ。','いちばん奥まで行けたら、いいことがあるかも。']);
addNPC(mp,{style:'spiky',hair:0x2a2a2a,hair2:0x4a4a4a,top:0xd06030,topD:0xa04020},12,-60,0,['ここからの眺めは最高だろ！','柵があるから、落ちる心配はないぞ。','奥の背の高い草むらには、強いモンスターがいるぞ。']);
mp.triggers.push({r:[-1.6,1.6,-151,-149.6],go:()=>goMap('hanasaki','south')});mp.spawns={south:[0,-0.6,Math.PI],north:[0,-148.4,0]};if(!merged)mp.triggers.push({r:[-1.6,1.6,0.6,5],go:()=>goMap('village','north')});mp.camOff=[0,11,12];mp.song='route';return mp;}
