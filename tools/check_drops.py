"""光る落とし物の 確認：マップごとの 個数・置いた 場所が 歩いて 行けるか・中身の 段・建物の 出入りで 置き直さないか・セーブ。
使い方: python3 tools/build_game.py && THREE_DIR=/tmp/kf python3 tools/check_drops.py"""
import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
TH=open(os.path.join(os.environ.get('THREE_DIR','/tmp/kf'),'three.min.js')).read()
JS=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',60)];G.party=G.team[0];Object.assign(G.flags,{starter:'hinokon',elderMet:1,uppy:1,villageAttack:1,raidSeen:1,momRaid:1,minezouSeen:1,r7done:1,towerDone:1,gameClear:1,ending:1,sazanami:1});G.flags.badges={hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1,oami:1,bousou:1,kamogawa:1};DEV.noEnc=true;G.bag.boat=1;
document.getElementById('title').style.display='none';showField(true);POST.render=()=>{};window.say=()=>Promise.resolve();window.fade=()=>Promise.resolve();window.choose=()=>Promise.resolve(1);const ok=(n,c,x)=>console.log('#'+(c?'○ ':'× ')+n+' '+(x||''));
const go=(m,s)=>Promise.race([goMap(m,s||null,true),new Promise(r=>setTimeout(r,5000))]);
const val={copperShard:300,silverShard:700,goldShard:1500,copperNugget:2500,silverNugget:5000,goldNugget:10000,rareCard:25000,maxrevive:0,candy:0},avg=[];for(let t=0;t<6;t++){let s=0;for(let i=0;i<60000;i++){const r=dropReward(t);s+=r.kind==='money'?r.n:val[r.kind];}avg.push(Math.round(s/60000));}ok('先へ 進むほど 良い 中身',avg.every((v,i)=>!i||v>avg[i-1]),'1個の 平均 '+avg.join('→')+'円');
const mx=[];for(let t=0;t<6;t++){let a=1e9,b=0;for(let i=0;i<20000;i++){const r=dropReward(t);if(r.kind==='money'){a=Math.min(a,r.n);b=Math.max(b,r.n);}}mx.push(a+'〜'+b);}ok('お金の 上限は 3,000円',mx[5]==='600〜3000'&&mx[0]==='100〜500',mx.join(' / '));
for(const [a,t] of [['とよっちょむら',0],['ひびきの どうくつ おく',4],['マウントフジ さんちょう',4],['9ばんどうろ',5],['チャンピオンスタジアム',5],['とよっちょ にしの しま',5],['いかずち水路',5],['5ばんどうろ（うみ）',3]])ok('段 '+a,dropTier(a)===t,dropTier(a));G.flags.gameClear=0;ok('段 水路（クリア前）',dropTier('いかずち水路')===3);G.flags.gameClear=1;
for(const m of ['village','route','hanasaki','forest','seseragi','beach','cove','mirai','miraiHill','route5','sea5','yunohama','route6','cave','takane','route7','oami','route8','bousou','crag','kamogawa','kamoSea','kamoRuins','fuji1','fuji2','route9','route10','route11','stadium','isleA','isleB','isleC','suiA','suiB','suiC']){await go(m);G.mode='x';await new Promise(r=>setTimeout(r,60));
 const as=[...new Set((G.map.zones||[]).map(z=>z.area).concat(m==='village'?['とよっちょむら','1ばんどうろ']:[dropArea()]))].filter(Boolean),op=DROP_OPEN.test(m);let t0=performance.now();G.map.dropC=null;if(op)dropCells(G.map);const ms=performance.now()-t0;
 for(const a of as){let n=0,z=0,bad=0,K=80;const zn=(G.map.zones||[]).find(z=>z.area===a);if(op&&zn){const sp=Object.values(G.map.spawns).find(s=>inR(zn.r,s[0],s[1]));if(sp)player.grp.position.set(sp[0],0,sp[1]);}const W=G.map.walk.length;for(let i=0;i<K;i++){G.dropMem=null;refreshFieldDrops(a);const L=G.fieldDrops?G.fieldDrops.records:[];n+=L.length;if(!L.length)z++;if(G.map.drops.length!==L.length)bad++;L.forEach(q=>{if(!walkable(q.x,q.z,player)||isWater(q.x,q.z)||(G.map.noDrop||[]).some(a=>inA(a,q.x,q.z)))bad++;});}ok(m+' '+a,n>K*0.55&&!bad,'平均'+(n/K).toFixed(2)+'こ 1こ以上'+Math.round((1-z/K)*100)+'% 段'+dropTier(a)+(op?' 歩ける所'+G.map.dropC.length+' '+ms.toFixed(0)+'ms':''));}}
/* 建物の 出入り */const sig=()=>JSON.stringify(G.fieldDrops&&G.fieldDrops.records);const full=async(m,s)=>{for(let i=0;i<40;i++){G.dropMem=null;await go(m,s);if(G.fieldDrops.records.length)return;}};
await full('oami','center');let a=sig();await go('oamiC','door');await go('oami','center');ok('建物の 出入りでは 置き直さない',sig()===a);G.map.inter.filter(q=>G.map.drops.some(d=>d.inter===q))[0].act();const L=G.map.drops.filter(d=>d.sprite.visible).length;await go('oamiS','door');await go('oami','shop');ok('拾った 物は もどらない',G.map.drops.length===L&&G.fieldDrops.records[0].taken,L+'こ');
await full('seseragi','center');a=sig();const ar=dropArea(),ot=G.map.zones.map(z=>z.area).find(z=>z!==ar);refreshFieldDrops(ot);refreshFieldDrops(ar);ok('となりの 道との 行き来でも 置き直さない',sig()===a);
let ch=0;for(let i=0;i<12;i++){a=sig();await go('route8','west');await go('seseragi','center');if(sig()!==a)ch++;}ok('べつの マップへ 行くと 新しくなる',ch>6,ch+'/12');
/* セーブ：建物の 中で 記録して 読みこんでも 同じ */await full('oami','center');a=sig();await go('oamiC','door');const S=JSON.parse(JSON.stringify(snapshot()));G.dropMem=null;G.fieldDrops=null;G.mode='field';await loadGame(S);G.mode='x';await go('oami','center');ok('建物の 中で セーブしても 同じ 物が のこる',sig()===a,G.mapName);
return 1;})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8814'],cwd=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);L=[]
  def con(m):
    if m.text.startswith('#'):L.append(m.text[1:]);print(m.text[1:],flush=True)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':700});pg.on('console',con);pg.on('pageerror',lambda e:(L.append('× ERR'),print('ERR',str(e)[:300])))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8814/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(3500)
    await pg.evaluate(JS);n=sum(l.startswith('×') for l in L);print('NG '+str(n) if n else 'OK');await b.close()
  finally:srv.terminate()
asyncio.run(main())
