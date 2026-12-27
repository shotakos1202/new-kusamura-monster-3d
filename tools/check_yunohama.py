"""5ばんどうろ・5ばんどうろ（うみ）・ユノハマシティ・ユノハマジム（火の柱）の確認。three.js はモックで、会話は自動で進める。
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
const chk=(key,sp,minN,extra)=>{G.mapName=key;const mp=BUILD[key]();G.map=mp;const st=reach(mp,mp.spawns[sp]);ok(st.length>minN,key+' 到達 '+st.length);
  for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),key+' どうぐ ('+it.x+','+it.z+')');
  for(const n of mp.npcs)ok(near(st,n.x0,n.z0,null,1.6)||mp.inter.some(o=>Math.hypot(o.x-n.x0,o.z-n.z0)<2.2&&near(st,o.x,o.z,null,1.2)),key+' 話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
  for(const t of mp.triggers.filter(t=>/goMap/.test(String(t.go))))ok(inside(st,t.r),key+' 出入口 '+(String(t.go).match(/goMap\(([^,]+)/)||[])[1]);
  for(const k in mp.spawns){const q=mp.spawns[k];ok(walkable(q[0],q[1],player),key+' スポーン '+k);}return [mp,st];};
G.mapName='mirai';let m0=BUILD.mirai();G.map=m0;let s0=reach(m0,m0.spawns.south);ok(inside(s0,m0.triggers.find(t=>/route5/.test(String(t.go))).r),'ミライポートの北の門から5ばんどうろへ');
ok(wildTable('5ばんどうろ').length>=5&&wildTable('5ばんどうろ（うみ）').length>=5,'野生の表');
let [r5,st5]=chk('route5','south',3000);ok(near(st5,34,-44,1.2,1.6),'高台に 上がれる');
let [s5,sts]=chk('sea5','east',1500);ok(inside(sts,s5.triggers[0].r),'島を わたって ユノハマへ');ok(near(sts,28,0,null,1.3),'びんの 手紙');
const bu=G.bag.ballultra||0;LOG.length=0;await s5.inter.find(o=>o.x===28&&o.z===0).act();ok(G.flags.s5bottle&&G.bag.ballultra===bu+1,'びんの 手紙で ボールウルトラ');
let [yh,sty]=chk('yunohama','sea',3000);ok(!yh.triggers.some(t=>/route6/.test(String(t.go))),'バッジ前は 北へ 行けない');
G.flags.badges.yunohama=1;ok(!BUILD.yunohama().triggers.some(t=>/route6/.test(String(t.go))),'昔話の 場面までは 岩が ある');G.flags.minezouSeen=1;let [yh2,sty2]=chk('yunohama','sea',3000);ok(yh2.triggers.some(t=>/route6/.test(String(t.go))),'バッジ後は 北へ');G.flags.badges.yunohama=0;
G.flags.yhFoot=0;const sp0=G.bag.superpotion||0;await yh.inter.find(o=>o.x===0&&o.z===-43.2).act();ok(G.bag.superpotion===sp0+2,'足湯で 温泉たまご（いいくすり）');
for(const k of ['yunoC','yunoS','yunoOnsen','yunoH1','yunoH2'])chk(k,'door',20);
G.team=[newMon('mizutama',30)];let h1=BUILD.yunoH1();await h1.npcs.find(n=>n.onTalk).onTalk();ok(!G.flags.yhFire,'ほのおが いないと もらえない');G.team.push(newMon('hidane',30));const mr=G.bag.maxrevive||0;await h1.npcs.find(n=>n.onTalk).onTalk();ok(G.flags.yhFire&&G.bag.maxrevive===mr+1,'ほのおを 見せると げんきのけっしょう');
G.team[0].hp=1;let on=BUILD.yunoOnsen();G.map=on;window.choose=async()=>0;await on.inter.find(o=>o.x===0&&o.z===-0.2).act();ok(G.lastHeal&&G.lastHeal.map==='yunoOnsen','温泉で 回復（つぎの 回復場所も 温泉）');
let [gy,stg]=chk('yunoG','door',300);const hb=gy.npcs.find(n=>n.trainer&&n.trainer.id==='yg_hibana');ok(near(stg,hb.x0,hb.z0,0.5,1.8),'ヒバナの 前まで 行ける');
ok(gy.jets.length>=20&&gy.jets.every(j=>[0,1,2,3].some(i=>{for(let t=0;t<4;t+=0.05)if(!gy.jetOn(j,t))return true;return false;})),'火の柱は 消える 時間が ある');
await TRAINERS.yg_hibana.onWin();ok(G.flags.badges.yunohama===1,'ホムラバッジ');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8808'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8808/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
