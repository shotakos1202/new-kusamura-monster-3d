"""3ばんどうろ・セセラギシティ（民家・ジム）の確認。three.js はモックで、会話は自動で進める。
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

// 森の北の門 → 3ばんどうろ
G.mapName='forest';let fo=BUILD.forest();G.flags.uppy=0;let st=reach(fo,fo.spawns.south);ok(inside(st,fo.triggers.find(t=>/seseragi/.test(String(t.go))).r),'森の北の門から3ばんどうろへ');
G.mapName='seseragi';let ss=BUILD.seseragi();G.map=ss;
ok(areaAt(ss,0,-30)==='3ばんどうろ'&&areaAt(ss,0,-80)==='セセラギシティ','地名：3ばんどうろとセセラギシティ');ok(wildTable('3ばんどうろ').length>=5,'3ばんどうろの野生の表');
st=reach(ss,ss.spawns.south);ok(st.length>2000,'到達 '+st.length+'か所');
for(const it of ss.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),'どうぐ ('+it.x+','+it.z+')');
for(const n of ss.npcs)ok(near(st,n.x0,n.z0,null,1.6),'話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
for(const t of ss.triggers)ok(inside(st,t.r),'出入口 '+String(t.go).match(/goMap\('(\w+)'/)[1]);
ok(near(st,-25.4,-94.7,0.22,1.0,0.3),'運河の石段（指輪の場所）にジャンプで行ける');
// 民家のサブイベント
G.team=[newMon('hinokon',14),newMon('denmushi',9)];G.party=G.team[0];
let mp=BUILD.sesCanal();LOG.length=0;await mp.npcs.find(n=>n.onTalk).onTalk();ok(G.flags.scRingQ===1,'水路の家：指輪さがしを たのまれる');
ss=BUILD.seseragi();ok(ss.ring.visible!==false,'指輪が光る');const ri=ss.inter.find(o=>/scRingGot=1/.test(String(o.act)));await ri.act();ok(G.flags.scRingGot===1,'指輪を拾う');
const sp0=G.bag.superpotion||0;mp=BUILD.sesCanal();await mp.npcs.find(n=>n.onTalk).onTalk();ok(G.flags.scRingDone===1&&G.bag.superpotion===sp0+3,'指輪を返すと お礼');
mp=BUILD.sesTrade();ANS=[0];await mp.npcs.find(n=>n.onTalk).onTalk();ok(G.team[1].id==='hasagani'&&G.team[1].nick==='チョッキン'&&G.team[1].lv===13,'交換：デンムシ→チョッキン Lv'+G.team[1].lv);
mp=BUILD.sesOld();LOG.length=0;await mp.npcs.find(n=>n.onTalk).onTalk();ok(!G.flags.scOldGift&&/会えなんだ/.test(LOG.join('')),'昔話（ウッピーに会う前）');
G.flags.uppy=1;const h0=G.bag.hyperpotion||0;await mp.npcs.find(n=>n.onTalk).onTalk();ok(G.flags.scOldGift&&G.bag.hyperpotion===h0+2,'ウッピーに会っていると お礼');
// ジム：水の高さ
G.flags.badges={hanasaki:1};G.mapName='sesG';let gy=BUILD.sesG();G.map=gy;const V=gy.inter.filter(o=>/setWater/.test(String(o.act)));ok(V.length===4,'ハンドル4つ');
const vAt=(x,z)=>V.find(o=>Math.hypot(o.x-x,o.z-z)<0.3),tr=id=>gy.npcs.find(n=>n.trainer&&n.trainer.id===id);
st=reach(gy,gy.spawns.door);ok(near(st,-5.2,2,0.3,1.2),'低い水：入口→島1のハンドル');ok(!near(st,tr('sg_yuki').x0,tr('sg_yuki').z0,null,1.6),'低い水：ユキには まだ 行けない');
await vAt(-5.2,2).act();ok(gy.gymWater()===true,'島1で水を高く');st=reach(gy,[-5.2,2.4]);ok(near(st,tr('sg_yuki').x0,tr('sg_yuki').z0,null,1.6)&&near(st,5.9,-1.9,0.3,1.2),'高い水：いかだで島2（ユキ・ハンドル）');ok(!near(st,tr('sg_kai').x0,tr('sg_kai').z0,null,1.6),'高い水：カイには まだ 行けない');
await vAt(5.9,-1.9).act();st=reach(gy,[4.6,-1.2]);ok(near(st,tr('sg_kai').x0,tr('sg_kai').z0,null,1.6)&&near(st,-6,-4.9,0.3,1.2),'低い水：石の道で島3（カイ・ハンドル）');ok(!near(st,0,-10,0.6,1.5),'低い水：シズクには まだ 行けない');
await vAt(-6,-4.9).act();st=reach(gy,[-5,-5]);ok(near(st,0,-10.2,0.6,1.5),'高い水：いかだで奥の台（シズク）');
await TRAINERS.sg_shizuku.onWin();ok(G.flags.badges.seseragi===1,'アクアバッジ');st=reach(gy,[0,-10.4]);ok(inside(st,gy.triggers[0].r),'勝ったあと 入口まで 戻れる');
gy=BUILD.sesG();G.map=gy;st=reach(gy,gy.spawns.door);ok(near(st,0,-10.2,0.6,1.5),'勝ったあとは いつでも 奥まで 行ける');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8802'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8802/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
