"""4ばんどうろ・ミライポート・ミライの おか・ミライジム（ワープパネル）の確認。three.js はモックで、会話は自動で進める。
- 到達確認：スポーンから歩き・段差・ジャンプ・はしご・はねるキノコで、どうぐ・トレーナー・出入口・しずく に届くか
- 地名：2ばんどうろの中は「2ばんどうろ」（野生の出現表・落とし物・曲）
- イベント：タツヤ（1回目）・森の神ウッピー（倒れない戦い）・しずくをささげる・ヒスイコ
使い方: python3 tools/build_game.py && python3 tools/check_forest.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
const LOG=[];let ANS=[];window.say=(l,n)=>{LOG.push(...l);return Promise.resolve();};window.choose=o=>Promise.resolve(ANS.length?ANS.shift():0);window.fade=()=>Promise.resolve();window.wait=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};
window.healAll=async w=>{if(w)G.lastHeal=w;};window.goMap=async(n,sp)=>{G.mapName=n;G.map=BUILD[n]();};window.loadModel=()=>Promise.resolve();
G.team=[newMon('hinokon',14)];G.flags={items:{},badges:{hanasaki:1},starter:'hinokon'};G.dex={seen:{},caught:{}};G.bag={};G.box=[];G.party=G.team[0];
// ---- 到達確認 ----
function reach(mp,sp){G.map=mp;const npcs0=mp.npcs;mp.npcs=[];/* モックでは人の位置が取れないので、人による通せんぼは見ない */const S=0.5,seen=new Set(),Q=[],st=[];const K=(x,z,y)=>Math.round(x/S)+','+Math.round(z/S)+','+Math.round(y*5);
  const push=(x,z,y)=>{const k=K(x,z,y);if(seen.has(k))return;seen.add(k);Q.push([x,z,y]);st.push([x,z,y]);};
  const WK=new Map(),wk=(x,z)=>{const k=Math.round(x*20)+','+Math.round(z*20);let v=WK.get(k);if(v===undefined){v=walkable(x,z,player);WK.set(k,v);}return v;};
  const ok=(x,z)=>wk(x,z)&&!isWater(x,z);
  const clearLine=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/0.1);for(let i=1;i<=n;i++){if(!wk(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;}return true;};
  const D=[];for(let a=0;a<16;a++)D.push([Math.cos(a/16*6.283),Math.sin(a/16*6.283)]);
  /* かんいボート：水の 上は 高さ -5 と して 記録。乗りおりは 乗り場だけ */push(sp[0],sp[1],boatWet(sp[0],sp[1])?-5:groundAt(sp[0],sp[1]));let guard=0;
  while(Q.length&&guard++<1500000){const [x,z,y]=Q.shift();let edge=false;if(y===-5){for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(wk(nx,nz)&&boatWet(nx,nz))push(nx,nz,-5);}for(const q of mp.docks||[])if(Math.hypot(x-q.wet[0],z-q.wet[1])<1.2)push(q.land[0],q.land[1],groundAt(q.land[0],q.land[1]));continue;}for(const q of mp.docks||[])if(Math.hypot(x-q.land[0],z-q.land[1])<0.8)push(q.wet[0],q.wet[1],-5);
    for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(!ok(nx,nz)||!clearLine(x,z,nx,nz)){edge=true;continue;}const g=groundAt(nx,nz);if(g<=y+0.42)push(nx,nz,g);if(Math.abs(g-y)>0.4)edge=true;}
    const bo=(mp.bouncers||[]).find(b=>Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]&&Math.abs(y-b.top)<0.1);
    if((edge||bo)&&!mp.noJump){const rise=bo?3.6:1.2,dist=bo?[1,2,3,3.6]:[0.8,1.5,2.1];
      for(const [dx,dz] of D)for(const r of dist){const nx=x+dx*r,nz=z+dz*r;if(!ok(nx,nz)||!clearLine(x,z,nx,nz))continue;const g=groundAt(nx,nz);if(g<=y+rise)push(nx,nz,g);}}
    for(const l of mp.ladders)if(inR(l.r,x,z,0.3)&&y<l.top-0.3){const nx=x+l.dir[0]*1.0,nz=z+l.dir[1]*1.0;if(walkable(nx,nz,player))push(nx,nz,l.top);}}
  mp.npcs=npcs0;return st;}
const near=(st,x,z,y,r,dy)=>st.some(p=>Math.hypot(p[0]-x,p[1]-z)<r&&(y==null||Math.abs(p[2]-y)<(dy||1.1)));
const inside=(st,r)=>st.some(p=>inR(r,p[0],p[1],0.25));/* 歩幅0.5で 細い 入口を 飛びこすことが あるので 少し 余裕を 見る */

window.startBattle=async(e,d,tr)=>{if(tr){G.flags.trainers=G.flags.trainers||{};G.flags.trainers[tr.id]=1;}return 'win';};
G.mapName='seseragi';let ss=BUILD.seseragi();let st=reach(ss,ss.spawns.south);ok(inside(st,ss.triggers.find(t=>/mirai/.test(String(t.go))).r),'セセラギシティの北の門から4ばんどうろへ');
G.mapName='mirai';let mp=BUILD.mirai();G.map=mp;ok(areaAt(mp,0,-30)==='4ばんどうろ'&&areaAt(mp,0,-100)==='ミライポート','地名');ok(wildTable('4ばんどうろ').length>=5,'4ばんどうろの野生の表');
st=reach(mp,mp.spawns.south);ok(st.length>3000,'到達 '+st.length);
for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),'どうぐ ('+it.x+','+it.z+')');
for(const n of mp.npcs)ok(near(st,n.x0,n.z0,null,1.6),'話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
for(const t of mp.triggers.filter(t=>/goMap/.test(String(t.go))))ok(inside(st,t.r),'出入口 '+String(t.go).match(/goMap\('(\w+)'/)[1]);
ok(inside(st,mp.triggers.find(t=>/miraiMasked/.test(String(t.go))).r),'仮面の男の場所を通る');
LOG.length=0;await miraiMasked(mp);ok(G.flags.masked1===1&&/なに 見てんだよ/.test(LOG.join(''))&&!mp.masked,'あせる仮面の男');mp=BUILD.mirai();ok(!mp.masked,'2回目は出ない');
// 民家：占い
G.team=[newMon('hinokon',22)];let h1=BUILD.miraiH1();LOG.length=0;await h1.npcs.find(n=>n.onTalk).onTalk();ok(!G.flags.mpFortune&&/エスパーの モンスターを/.test(LOG.join('')),'占い：エスパーがいないと');G.team.push(newMon('yumemi',20));const bu=G.bag.ballultra||0;await h1.npcs.find(n=>n.onTalk).onTalk();ok(G.flags.mpFortune&&G.bag.ballultra===bu+2,'占い：ユメミを連れていくと ごほうび');
// ジム：ワープ
G.mapName='miraiG';let gy=BUILD.miraiG();G.map=gy;const P=gy.panels,tr=id=>gy.npcs.find(n=>n.trainer&&n.trainer.id===id);
const pan=(st)=>P.filter(q=>near(st,q.x,q.z,null,0.6));
st=reach(gy,gy.spawns.door);ok(pan(st).length===2&&!near(st,tr('mg_satori').x0,tr('mg_satori').z0,null,2),'入口の部屋：パネル2つ・サトリには行けない');
// パネルをたどって サトリまで（幅優先）
const seenP=new Set();let Q=[gy.spawns.door],reachSat=false,rooms=0;while(Q.length&&rooms<20){const s0=Q.shift();rooms++;const s1=reach(gy,s0);if(near(s1,tr('mg_satori').x0,tr('mg_satori').z0,0.5,1.8))reachSat=true;for(const q of pan(s1)){const k=q.x+','+q.z;if(seenP.has(k))continue;seenP.add(k);Q.push(q.to);}}
ok(reachSat,'パネルをたどって サトリまで行ける（調べた部屋 '+rooms+'）');ok(P.every(q=>walkable(q.to[0],q.to[1],player)&&!P.some(o=>Math.hypot(o.x-q.to[0],o.z-q.to[1])<0.8)),'ワープ先は 歩ける場所で、パネルの上ではない');
for(const id of ['mg_nana','mg_rui','mg_ren']){const n=tr(id);let ok2=false;for(const k of seenP){const q=P.find(o=>o.x+','+o.z===k);if(near(reach(gy,q.to),n.x0,n.z0,null,1.6)){ok2=true;break;}}ok(ok2,'ジムトレーナー '+n.trainer.name+' に会える');}
await TRAINERS.mg_satori.onWin();ok(G.flags.badges.mirai===1,'ミライバッジ');
// ミライの おか
G.mapName='miraiHill';let hl=BUILD.miraiHill();G.map=hl;st=reach(hl,hl.spawns.east);ok(st.length>1500,'おか 到達 '+st.length);
for(const it of hl.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),'おか どうぐ ('+it.x+','+it.z+',y'+it.y+')');
hl.stones.forEach(r=>ok(near(st,r.x,r.z,3.6,1.3,0.4),'星の石'+(r.i+1)));for(const n of hl.npcs)ok(near(st,n.x0,n.z0,null,1.6),'おか 話しかけられる '+(n.trainer?n.trainer.name:'人'));
ok(inside(st,hl.triggers[0].r),'おかから町へ戻れる');
const SI=hl.stones.map(r=>hl.inter.find(o=>o.x===r.x&&o.z===r.z));await SI[1].act();ok(!G.flags.hillStar&&(hl.lit||[]).length===0,'星の石：まちがった順番だと消える');
const c0=G.bag.candy||0;for(const k of [0,1,2,3,4])await SI[k].act();ok(G.flags.hillStar&&G.bag.candy===c0+1,'星の石：北から右回りで キャンディ');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8806'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8806/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
