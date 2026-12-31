"""バトルの背景（venues.js）の確認：全部作れるか・切りかえ・終わったあと・マップごとの組み合わせ。
使い方: python3 tools/build_game.py && python3 tools/check_venue.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);const errs0=[];window.errLog=(e,w)=>errs0.push(w+' '+e.message);
// すべての 背景が エラーなしで 作れる・切りかえると 1つだけ 見える・4つより 多く ためない
for(const k of Object.keys(BV)){const n=errs0.length;setBattleVenue(k);for(let i=0;i<3;i++)bvTick(0.016,i);const vis=Object.keys(battleVenues).filter(q=>battleVenues[q].visible);ok(errs0.length===n&&vis.length===1&&vis[0]===k&&Object.keys(battleVenues).length<=5,'背景 '+k+(errs0[n]?' '+errs0[n]:''));}
// 終わったら マップの 設定に もどる
endBattleVenue();LK.on.value=1;LK.cloud.value=1;setBattleVenue('cave');ok(LK.on.value===0&&LK.cloud.value===0,'バトル中は マップの 水と 雲の かげを 切る');endBattleVenue();ok(LK.on.value===1&&LK.cloud.value===1,'終わると もとに もどる');
setBattleVenue('nashi');ok(battleVenues.field&&battleVenues.field.visible,'知らない 名前は 草原');endBattleVenue();
// 場所と 背景の 組み合わせ（にせの three.js では position.set が きかないので、座標は ふつうの 入れ物で 持つ）
const pp={x:0,y:0,z:0,set(x,y,z){pp.x=x;pp.y=y;pp.z=z;return pp;},copy(o){return pp.set(o.x,o.y,o.z);}};player.grp={position:pp,rotation:{y:0}};
const at=(m,x,z,deep)=>{G.mapName=m;G.map=BUILD[m]();player.grp.position.set(x,0,z);return battleVenueFor(G.map,deep);};
const T=[['hanasakiG',0,0,'gym_rock'],['sesG',0,0,'gym_water'],['miraiG',0,0,'gym_psychic'],['yunoG',0,0,'gym_fire'],['takaneG',0,0,'gym_wind'],['oamiG',0,0,'gym_elec'],['bousouG',0,0,'gym_dragon'],['kamoG',0,0,'gym_tide'],['cave',0,-20,'hibiki'],['forest',0,-20,'forest'],['beach',0,-20,'beach'],['route6',0,-10,'mountain'],['route8',0,-10,'mountain'],['crag',0,-5,'mountain'],['kamoRuins',0,-10,'ruins'],['fuji1',0,-10,'volcano'],['fuji2',0,-10,'summit'],['towerRoof',0,0,'roof'],['sea5',0,-5,'sea'],['route7',0,-4,'field'],['hanasaki',0,-20,'hana'],['bousou',0,-20,'ryu'],['oami',0,-30,'neon'],['kamogawa',0,-4,'city'],['takane',0,-40,'wind'],['yunohama',0,-40,'onsen'],['village',0,4,'sato'],['village',0,-40,'field'],['village',2,-24,'field'],['hanasaki',0,-60,'field'],['seseragi',0,-30,'field'],['seseragi',0,-90,'mizu'],['mirai',0,-30,'field'],['mirai',0,-100,'port'],['lg1',0,0,'gym_fire'],['lgF',0,0,'gym_final'],['route9',50,0,'field'],['route10',0,-10,'mountain'],['route11',50,0,'field'],['stadium',0,-10,'city'],['isleA',0,0,'beach'],['isleB',0,0,'forest'],['isleC',0,0,'volcano']];
for(const [m,x,z,k] of T){let r;try{r=at(m,x,z);}catch(e){r='エラー '+e.message;}ok(r===k,m+' → '+r+(r===k?'':'（'+k+' の はず）'));}
for(const m of Object.keys(BUILD)){let r;try{r=at(m,0,0,true);}catch(e){r=null;}if(!BV[r])ok(false,m+' の 背景が ない '+r);}ok(true,'すべての マップに 背景が ある');
// 草むらの 中では、町の 背景に ならない（町と 道路が 1枚の マップで まちがえやすい）
for(const m of Object.keys(BUILD)){let mp;try{G.mapName=m;mp=G.map=BUILD[m]();}catch(e){continue;}if(mp.interior)continue;const bad=[];let n=0;for(let x=-70;x<=100;x+=1)for(let z=-215;z<=30;z+=1)if((mp.tall||[]).some(a=>inA(a,x,z))){n++;player.grp.position.set(x,0,z);const v=battleVenueFor(mp,false);if(v==='town'||v==='city')bad.push(x+','+z);}
  if(n)ok(!bad.length,m+' の 草むら '+n+'地点は 町の 背景に ならない'+(bad.length?' '+bad.length+'地点 '+bad.slice(0,6).join(' '):''));}
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8829'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8829/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
