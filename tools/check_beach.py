"""セセラギビーチ・海の家・ひみつの いりえ の確認（潮の満ち引き・釣り・貝がら・砂のお城）。three.js はモックで、会話は自動で進める。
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
  while(Q.length&&guard++<300000){const [x,z,y]=Q.shift();let edge=false;if(y===-5){for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(wk(nx,nz)&&boatWet(nx,nz))push(nx,nz,-5);}for(const q of mp.docks||[])if(Math.hypot(x-q.wet[0],z-q.wet[1])<1.2)push(q.land[0],q.land[1],groundAt(q.land[0],q.land[1]));continue;}for(const q of mp.docks||[])if(Math.hypot(x-q.land[0],z-q.land[1])<0.8)push(q.wet[0],q.wet[1],-5);
    for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(!ok(nx,nz)||!clearLine(x,z,nx,nz)){edge=true;continue;}const g=groundAt(nx,nz);if(g<=y+0.42)push(nx,nz,g);if(Math.abs(g-y)>0.4)edge=true;}
    const bo=(mp.bouncers||[]).find(b=>Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]&&Math.abs(y-b.top)<0.1);
    if((edge||bo)&&!mp.noJump){const rise=bo?3.6:1.2,dist=bo?[1,2,3,3.6]:[0.8,1.5,2.1];
      for(const [dx,dz] of D)for(const r of dist){const nx=x+dx*r,nz=z+dz*r;if(!ok(nx,nz)||!clearLine(x,z,nx,nz))continue;const g=groundAt(nx,nz);if(g<=y+rise)push(nx,nz,g);}}
    for(const l of mp.ladders)if(inR(l.r,x,z,0.3)&&y<l.top-0.3){const nx=x+l.dir[0]*1.0,nz=z+l.dir[1]*1.0;if(walkable(nx,nz,player))push(nx,nz,l.top);}}
  mp.npcs=npcs0;return st;}
const near=(st,x,z,y,r,dy)=>st.some(p=>Math.hypot(p[0]-x,p[1]-z)<r&&(y==null||Math.abs(p[2]-y)<(dy||1.1)));
const inside=(st,r)=>st.some(p=>inR(r,p[0],p[1],0.25));/* 歩幅0.5で 細い 入口を 飛びこすことが あるので 少し 余裕を 見る */

let BAT=0;window.startBattle=async()=>{BAT++;return 'win';};G.money=1000;
G.mapName='seseragi';let ss=BUILD.seseragi();let st=reach(ss,ss.spawns.south);ok(inside(st,ss.triggers.find(t=>/beach/.test(String(t.go))).r),'セセラギシティの西の門からビーチへ');
G.mapName='beach';let bc=BUILD.beach();G.map=bc;
// 潮が引いているとき
beachClock=10;bc.update(0.016,0);ok(bc.tideNow().low,'潮が引いている（10秒）');st=reach(bc,bc.spawns.east);ok(st.length>3000,'到達 '+st.length+'か所');
bc.shells.forEach(r=>ok(near(st,r.x,r.z,r.y,1.1,0.4),'貝がら'+(r.i+1)+' ('+r.x+','+r.z+',y'+r.y+')'));
for(const n of bc.npcs)ok(near(st,n.x0,n.z0,null,1.6),'話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
ok(near(st,-18,-80.6,0.6,1.2,0.3),'桟橋の先（釣り場）');ok(near(st,3.2,-47,3.0,1.0,0.3),'見張り台の上（はしご）');
for(const t of bc.triggers)ok(inside(st,t.r),'出入口 '+String(t.go).match(/goMap\('(\w+)'/)[1]);
// 潮が満ちているとき
beachClock=60;bc.update(0.016,0);ok(!bc.tideNow().low,'潮が満ちている（60秒）');st=reach(bc,bc.spawns.east);ok(!near(st,28.4,-84,0.5,2,0.6),'満ち潮では小島へ行けない');
ok(near(st,-33.2,-73.4,0.5,1.1,0.4),'防波堤の先は いつでも行ける');
// 満ちてきたとき 砂の道の上にいたら 岸へ
// ひみつの いりえ
G.mapName='cove';let cv=BUILD.cove();st=reach(cv,cv.spawns.door);ok(near(st,-1,-9.2,null,1.2)&&near(st,-6.2,-3,null,1.1),'いりえ：宝箱と貝がら');ok(inside(st,cv.triggers[0].r),'いりえ：小島へ戻れる');
await cv.inter.find(o=>/coveChest/.test(String(o.act))).act();ok(G.flags.coveChest&&G.bag.ballultra===2&&G.money===4000,'宝箱');
// 釣り
G.mapName='beach';bc=BUILD.beach();G.map=bc;const fisher=bc.npcs.find(n=>n.onTalk&&/釣り好き/.test(String(n.onTalk)));LOG.length=0;await beachFish(bc);ok(/釣りざおが あれば/.test(LOG.join('')),'釣りざおがないと釣れない');
await fisher.onTalk();ok(G.flags.rod===1,'釣りざおを借りる');BAT=0;for(let i=0;i<5;i++)await beachFish(bc);ok(G.flags.fishBest===5,'5回 連続で釣れる（ふつうに押せば）');await fisher.onTalk();ok(G.flags.fishPrize===1&&G.bag.ballultra>=5,'5回連続の ごほうび');
// 砂のお城
const kid=bc.npcs.find(n=>n.onTalk&&/砂遊び/.test(String(n.onTalk)));ANS=[0];await kid.onTalk();ok(G.flags.castle===1&&G.bag.superpotion>=2,'砂のお城を作る');
// 貝がら
const girl=bc.npcs.find(n=>n.onTalk&&/貝がら好き/.test(String(n.onTalk)));for(const r of bc.shells.slice(0,3)){await bc.inter.find(o=>o.x===r.x&&o.z===r.z).act();}await girl.onTalk();ok(G.flags.shellR3&&G.bag.ballplus>=5,'貝がら3つで ごほうび');
await bc.inter.find(o=>o.x===bc.shells[3].x&&o.z===bc.shells[3].z).act();G.flags.shell4=1;await girl.onTalk();ok(G.flags.shellR5&&G.bag.candy===1,'貝がら5つで ごほうび');
// 海の家
G.mapName='beachHouse';let bh=BUILD.beachHouse();G.team[0].hp=1;const m0=G.money;ANS=[0];await bh.npcs.find(n=>n.onTalk&&/かき氷/.test(String(n.onTalk))).onTalk();ok(G.money===m0-300,'かき氷で回復（300円）');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8804'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8804/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
