// follower: 手持ちの先頭の1体がプレイヤーの後ろをついて歩く
const FOL={g:null,id:null,want:null,trail:[],map:null,ph:0,on:true,last:null};
const FOL_GAP=1.15,FOL_MINH=0.8,FOL_MAXH=1.6;// プレイヤーとの間隔、最大の高さ（主人公は約1.45）
function folRemove(){if(FOL.g){if(FOL.g.parent)FOL.g.parent.remove(FOL.g);FOL.g=null;}FOL.id=null;}
// フィールドでの背の高さ：進化の段階と系統の長さ、合計ステータスから決める（data の fsize があればそれを優先）
function folHeight(id){const m=MON[id];if(m.fsize)return Math.max(FOL_MINH,Math.min(FOL_MAXH,m.fsize));let pre=0,x=id,post=0;const prev=k=>Object.keys(MON).find(q=>MON[q].evo&&MON[q].evo.to===k);
while((x=prev(x))&&pre<3)pre++;x=id;while(MON[x].evo&&MON[MON[x].evo.to]&&post<3){x=MON[x].evo.to;post++;}const L=pre+post+1,s=pre+1,bst=m.b.reduce((a,b)=>a+b,0);
let h;if(L===1)h=bst>=415?1.45+Math.min(0.15,(bst-415)/250):bst>=380?1.0:bst>=330?0.8:0.65;
else{h=L===2?(s===1?0.62:1.15):([0.55,0.9,1.3][s-1]||1.3);h*=1+Math.max(-0.08,Math.min(0.1,(bst-[260,330,380][s-1])/600));}// 一番小さい子でも FOL_MINH（最初の連れ歩きの大きさ）、一番大きい子でも FOL_MAXH になるように並べ直す
return Math.max(FOL_MINH,Math.min(FOL_MAXH,FOL_MINH+(h-0.5)/(FOL_MAXH-0.5)*(FOL_MAXH-FOL_MINH)));}
let FOL_SHADOW=null;
function folShadowTex(){if(FOL_SHADOW)return FOL_SHADOW;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(0,0,0,0.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);FOL_SHADOW=new THREE.CanvasTexture(c);return FOL_SHADOW;}
function folBuild(id){const m=makeMon(id),w=new THREE.Group();w.add(m);w.userData.mon=m;
// 軽くするため：連れ歩きは影を落とさず（丸い影で代用）、影も受けない
m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
const bb=new THREE.Box3().setFromObject(m),sz=new THREE.Vector3();bb.getSize(sz);const h=Math.max(0.2,sz.y||1),k=Math.min(folHeight(id)/h,2.1/Math.max(0.5,sz.x||1,sz.z||1));/* 低くて 長い・横に 広い 子が 大きくなりすぎない */w.scale.setScalar(k);
const r=Math.max(0.25,Math.max(sz.x||1,sz.z||1)*k*0.55);const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:folShadowTex(),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.scale.set(r*2/k,r*2/k,1);sh.position.y=0.02/k;sh.renderOrder=1;w.add(sh);return w;}
function folPlace(){const p=player.grp.position,r=player.grp.rotation.y,y=player.st.y!=null?player.st.y:groundAt(p.x,p.z);FOL.g.position.set(p.x-Math.sin(r)*FOL_GAP,y,p.z-Math.cos(r)*FOL_GAP);FOL.g.rotation.y=r;FOL.trail=[[p.x,y,p.z]];FOL.last=[p.x,p.z];FOL.vx=FOL.vz=0;FOL.by=y;}
function folTarget(){
  if(!FOL.on||G.mode==='title'||G.mode==='narr')return null;
  return G.team.find(m=>m.hp>0)?.id||null;
}
function folSync(){
  const lead=folTarget();
  if(lead===FOL.id){FOL.want=null;return;}
  if(lead&&lead===FOL.want)return;

  // 瀕死になった連れ歩きは、次のモデルの読み込み中も表示しない。
  folRemove();
  FOL.want=lead;
  if(!lead)return;
  loadModel(lead).then(()=>{
    if(FOL.want!==lead)return;
    FOL.want=null;
    if(folTarget()!==lead)return;
    FOL.g=folBuild(lead);
    FOL.id=lead;
    fieldScene.add(FOL.g);
    folPlace();
  });
}
function folUpdate(dt,t){folSync();const g=FOL.g;if(!g)return;/* ボートの 上では ボールの 中（せまいので） */const bt=!!(player.st.boat||player.st.hop);if(bt){g.visible=false;FOL.bt=1;return;}if(FOL.bt){FOL.bt=0;g.visible=true;FOL.last=null;}const p=player.grp.position,s=player.st;
if(FOL.map!==G.map){FOL.map=G.map;folPlace();}
const py=s.y!=null?s.y:groundAt(p.x,p.z);
// 大きく瞬間移動したら（ワープ・ドア）すぐ後ろに置き直す
if(!FOL.last||Math.hypot(p.x-FOL.last[0],p.z-FOL.last[1])>3){folPlace();}FOL.last=[p.x,p.z];
const tr=FOL.trail,lt=tr[tr.length-1];if(Math.hypot(p.x-lt[0],p.z-lt[2])>0.12){tr.push([p.x,py,p.z]);if(tr.length>80)tr.shift();}
// 足あとの道すじを、プレイヤーから FOL_GAP だけ戻った点を目標にする
let need=FOL_GAP,tx=g.position.x,ty=g.position.y,tz=g.position.z,px=p.x,pz=p.z,found=false;
for(let i=tr.length-1;i>=0;i--){const q=tr[i],d=Math.hypot(px-q[0],pz-q[2]);if(d>=need){const k=need/d;tx=px+(q[0]-px)*k;tz=pz+(q[2]-pz)*k;ty=q[1];found=true;break;}need-=d;px=q[0];pz=q[2];}
if(!found&&Math.hypot(p.x-g.position.x,p.z-g.position.z)>FOL_GAP){const q=tr[0];tx=q[0];ty=q[1];tz=q[2];}
const dx=tx-g.position.x,dz=tz-g.position.z,dd=Math.hypot(dx,dz);
if(dd>8){folPlace();return;}
// なめらかに追う：目標までの距離に比例した速さ（最低速度なし・小さな遊び）を、速度ベクトルごと少しずつ変える
const want=dd<0.05?0:Math.min(9,dd*5),vx=dd>1e-6?dx/dd*want:0,vz=dd>1e-6?dz/dd*want:0,ka=1-Math.exp(-dt*10);
FOL.vx=(FOL.vx||0)+(vx-(FOL.vx||0))*ka;FOL.vz=(FOL.vz||0)+(vz-(FOL.vz||0))*ka;g.position.x+=FOL.vx*dt;g.position.z+=FOL.vz*dt;g.visible=!inLowPassage(g.position.x,g.position.z)&&!(G.noFol&&G.mode!=='field');/* noFol：終章の 場面では 前を ふさがないように かくす */
const spd=Math.hypot(FOL.vx,FOL.vz);FOL.mv=(FOL.mv||0)+(Math.min(1,spd/1.5)-(FOL.mv||0))*(1-Math.exp(-dt*6));
// 向き：歩いているときは進む向き、止まっているときはゆっくりプレイヤーの方
const ang=spd>0.3?Math.atan2(FOL.vx,FOL.vz):Math.atan2(p.x-g.position.x,p.z-g.position.z);let da=ang-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));
if(spd>0.3||Math.abs(da)>0.35){let st=da*(1-Math.exp(-dt*(spd>0.3?8:2.5)));const mx=dt*7;st=Math.max(-mx,Math.min(mx,st));g.rotation.y+=st;}
// 高さ：足あとの高さに寄せる（段差・高台でも浮かない）。ぴょこぴょこは別に足す
const gnd=groundAt(g.position.x,g.position.z),gy=Math.max(gnd,Math.min(ty,gnd+0.5));
if(FOL.by==null)FOL.by=gy;FOL.by+=(gy-FOL.by)*(1-Math.exp(-dt*12));
FOL.ph=(FOL.ph||0)+dt*(6+spd*2);const hop=Math.abs(Math.sin(FOL.ph))*0.08*FOL.mv;g.position.y=FOL.by+hop;
// 待機アニメの時計は積み上げ式（速さで切り替えても姿勢が飛ばない）
FOL.at=(FOL.at||0)+dt*(1+0.4*FOL.mv);const m=g.userData.mon;m.rotation.z=Math.sin(FOL.ph)*0.05*FOL.mv;idleMon(m,FOL.at,3);}
