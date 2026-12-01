// follower: 手持ちの先頭の1体がプレイヤーの後ろをついて歩く
const FOL={g:null,id:null,want:null,trail:[],map:null,ph:0,on:true,last:null};
const FOL_H=0.8,FOL_GAP=1.15;// フィールドでの背の高さ（目安）と、プレイヤーとの間隔
function folRemove(){if(FOL.g){if(FOL.g.parent)FOL.g.parent.remove(FOL.g);FOL.g=null;}FOL.id=null;}
function folBuild(id){const m=makeMon(id),w=new THREE.Group();w.add(m);w.userData.mon=m;
const bb=new THREE.Box3().setFromObject(m),sz=new THREE.Vector3();bb.getSize(sz);const h=Math.max(0.2,sz.y||1);w.scale.setScalar(Math.max(0.3,Math.min(1,FOL_H/h)));return w;}
function folPlace(){const p=player.grp.position,r=player.grp.rotation.y,y=player.st.y!=null?player.st.y:groundAt(p.x,p.z);FOL.g.position.set(p.x-Math.sin(r)*FOL_GAP,y,p.z-Math.cos(r)*FOL_GAP);FOL.g.rotation.y=r;FOL.trail=[[p.x,y,p.z]];FOL.last=[p.x,p.z];}
function folSync(){const lead=FOL.on&&G.team.length&&G.mode!=='title'&&G.mode!=='narr'?G.team[0].id:null;
if(!lead){if(FOL.g)folRemove();FOL.want=null;return;}if(lead===FOL.id||lead===FOL.want)return;FOL.want=lead;
loadModel(lead).then(()=>{if(FOL.want!==lead)return;folRemove();FOL.g=folBuild(lead);FOL.id=lead;FOL.want=null;fieldScene.add(FOL.g);folPlace();});}
function folUpdate(dt,t){folSync();const g=FOL.g;if(!g)return;const p=player.grp.position,s=player.st;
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
const sp=Math.min(dd,Math.max(3.6,dd*6)*dt);let moving=false;
if(dd>0.03){g.position.x+=dx/dd*sp;g.position.z+=dz/dd*sp;moving=sp/dt>0.4;const ang=Math.atan2(dx,dz);let da=ang-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*10);}
else{const ang=Math.atan2(p.x-g.position.x,p.z-g.position.z);let da=ang-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*3);}
// 高さ：足あとの高さに寄せる（段差・高台でも浮かない）
const gy=Math.max(groundAt(g.position.x,g.position.z),Math.min(ty,groundAt(g.position.x,g.position.z)+0.5));
FOL.ph=moving?FOL.ph+dt*Math.min(16,6+sp/dt*2):FOL.ph*0.9;const hop=moving?Math.abs(Math.sin(FOL.ph))*0.09:0;
g.position.y+=(gy+hop-g.position.y)*Math.min(1,dt*(moving?20:10));
const m=g.userData.mon;m.rotation.z=moving?Math.sin(FOL.ph)*0.06:0;idleMon(m,t*(moving?1.4:1),3);}
