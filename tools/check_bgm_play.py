"""BGMが 実際の ゲームで 鳴るか：全曲を 読めるか・くり返しの 長さ・マップと バトルの 曲・ミュート・音量・つづきから。画面の 写真は /tmp/bgm_*.png
three.js は本物（/tmp/th に r128 を置く）。使い方: python3 tools/build_game.py && python3 tools/check_bgm_play.py"""
import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TH=open('/tmp/th/build/three.min.js').read()
JS=r"""(async()=>{const out=[],ok=(n,v,x)=>out.push((v?'○ ':'× ')+n+(x==null?'':' '+x)),wt=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms)=>{const t=Date.now();while(!f()&&Date.now()-t<ms)await wt(50);return f();};
const an=AC.createAnalyser();an.fftSize=8192;BGM.bus.connect(an);const buf=new Float32Array(8192);const rms=async()=>{let m=0;for(let i=0;i<12;i++){await wt(60);an.getFloatTimeDomainData(buf);m=Math.max(m,Math.sqrt(buf.reduce((a,v)=>a+v*v,0)/8192));}return m;};
ok('AudioContext',AC.state==='running',AC.state);
await until(()=>BGM.cur,9000);ok('タイトルの曲',BGM.cur&&BGM.cur.n==='title');ok('音が 出ている',await rms()>.005);
let bad=[];for(const n of Object.keys(BGM_LIST)){const b=await bgmLoad(n);if(!b||b.duration<.3+BGM_LIST[n].L+.02)bad.push(n+':'+(b&&b.duration));}
ok('全'+Object.keys(BGM_LIST).length+'曲を 読める・くり返せる',!bad.length,bad.join());ok('のこす曲は 少しだけ',[...BGM.buf.keys()].filter(k=>!k.startsWith('j_')).length<=4,[...BGM.buf.keys()].filter(k=>!k.startsWith('j_')).join());
ok('短い曲',BGM_JINGLES.every(j=>BGM.buf.has('j_'+j)),BGM_JINGLES.length);
await DATA_READY;G.team=[newMon('hinokon',12)];G.party=G.team[0];G.flags.starter='hinokon';G.flags.elderMet=1;G.flags.rival=1;G.flags.badges={};G.flags.items={};G.slot=0;DEV.noEnc=true;$('title').style.display='none';
const M={};for(const k of Object.keys(BUILD)){try{const mp0=G.map;G.mode='trans';const e=await Promise.race([goMap(k,Object.keys((window.SPAWN_OF&&SPAWN_OF[k])||{})[0]||'south',true).then(()=>0),wt(20000).then(()=>'時間')]);if(e)throw e;const s=G.map.song;(M[s]=M[s]||[]).push(k);if(!BGM_LIST[s])ok(k+' の 曲が ない',false,s);}catch(e){(M['読めず']=M['読めず']||[]).push(k+'('+String(e&&e.message||e).slice(0,40)+')');}}
out.push('曲ごとの マップ：'+JSON.stringify(M));
await goMap('village','start',true);showField(true);G.mode='field';await until(()=>BGM.cur&&BGM.cur.n==='village',5000);ok('むらの曲',BGM.cur&&BGM.cur.n==='village');await wt(1500);
const W=window.beginBattleSuspend,LM=window.loadModels;
for(const [n,tr,op] of [['battle',null,{}],['trainer',{cls:'ジムトレーナー'}],['leader',{cls:'ジムリーダー'}],['rival',{cls:'ライバル'}],['kuro',{cls:'黒服の'}],['kuro',{cls:'下っ端の'}],['kanbu',TRAINERS.t54_morita],['kiyoshi',TRAINERS.t55_kiyoshi],['kamen',TRAINERS.r7_kamen],['final',TRAINERS.lgF],['legend',null,{god:true}]]){
  window.beginBattleSuspend=()=>{};window.setBattleVenue=()=>{};window.showField=()=>{};window.loadModels=()=>{throw 0;};
  const src=startBattle.toString();const m=src.match(/bgm\((opt\.god.*?)\);sfx/);const opt=op||{};bgm(eval(m[1]));await until(()=>BGM.cur&&BGM.cur.n===n,6000);ok('バトルの曲 '+n,BGM.cur&&BGM.cur.n===n);}
bgm('village');await until(()=>BGM.cur&&BGM.cur.n==='village',5000);ok('もどると つづきから',BGM.cur.off>1,BGM.cur.off.toFixed(2));
$('mute').onclick();await wt(300);ok('ミュートで 止まる',!BGM.cur&&await rms()<.001);$('mute').onclick();await until(()=>BGM.cur,3000);ok('ミュート解除で もどる',BGM.cur&&BGM.cur.n==='village');
await wt(1200);SET.bgmV='high';bgmVolSet();await wt(400);ok('音量 大',Math.abs(BGM.bus.gain.value-.68)<.02);SET.bgmV='mid';bgmVolSet();await wt(400);
sfx('healAll');await wt(300);ok('回復の曲で BGMが 下がる',BGM.bus.gain.value<.2,BGM.bus.gain.value.toFixed(2));await wt(5000);ok('BGMが もどる',BGM.bus.gain.value>.38,BGM.bus.gain.value.toFixed(2));
bgm('shop');bgm('inside');bgm('gym');await until(()=>BGM.cur,6000);await wt(300);ok('つづけて 切りかえても 最後の曲だけ',BGM.cur.n==='gym');
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8816'],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':300});pg.set_default_timeout(300000)
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));GL=open('/tmp/th/examples/js/loaders/GLTFLoader.js').read();await pg.route('**/GLTFLoader.js',lambda r:r.fulfill(body=GL,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8816/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(3000)
    await pg.mouse.click(5,295);print(await pg.evaluate(JS))
    if 'nophoto' not in sys.argv:
     await pg.reload();await pg.wait_for_timeout(3000)
     await pg.evaluate("(async()=>{await DATA_READY;G.team=[newMon('hinokon',12)];G.party=G.team[0];G.flags.starter='hinokon';G.slot=0;document.getElementById('title').style.display='none';await goMap('village','start',true);showField(true);G.mode='field';menuOpen('settings');})()")
     for n,w,h in [('tate',412,915),('yoko',915,412),('fold',884,1104)]:
      await pg.set_viewport_size({'width':w,'height':h});await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/tmp/bgm_set_{n}.png')
      await pg.evaluate("musicRoom();0");await pg.wait_for_timeout(1200);await pg.screenshot(path=f'/tmp/bgm_room_{n}.png');await pg.evaluate("$('mnuConfB').querySelector('[data-pk=\"-1\"]').click();0")
    await b.close()
  finally:srv.terminate()
asyncio.run(main())
