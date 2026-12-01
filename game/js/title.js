// title
/* ---------- title & opening ---------- */
const NARR=['ここは、とよっちょむら。','自然とモンスターに囲まれた、小さな村。','ぼくの父さんは、ずっと前に姿を消した。','兄ちゃんは父さんを探しに旅に出たまま……','もう何年も帰ってこない。','そして今日――ぼくの旅が始まる。'];
let narrI=0,narrRes=null,narrBusy=false;
async function narrNext(){if(narrBusy)return;narrBusy=true;sfx('sel');const s=$('narrT');s.style.opacity=0;await wait(450);narrI++;if(narrI>=NARR.length){narrBusy=false;if(narrRes)narrRes();return;}s.textContent=NARR[narrI];s.style.opacity=1;await wait(300);narrBusy=false;}
$('narr').addEventListener('pointerdown',e=>{e.preventDefault();narrNext();});
let started=false;
const TEST_START=true;/* 試作テスト用：OPを飛ばし御三家3体を持った状態で始める */
async function quickStart(){$('title').style.display='none';G.team=['hinokon','mizutama','happaru'].map(id=>newMon(id,5));const devT=typeof devLoadTeam==='function'&&devLoadTeam();dexSyncTeam();G.area='';G.visited={};G.flags.starter='hinokon';G.flags.elderMet=true;G.flags.allStarters=true;G.bag.ball=10;G.bag.potion=5;bagFix();
await fade(1);await goMap('village','north',true);showField(true);updHud();await fade(0);G.mode='field';toast(devT?'開発用に保存した手持ちで開始（右上「開発」で編集）':'試作テスト：御三家3体で開始（右上「開発」で手持ち編集）',2800);}
async function startGame(cont){if(started)return;started=true;try{await DATA_READY;}catch(e){started=false;return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}sfx('get');if(cont&&readSave()){bgmName='';return continueGame();}if(TEST_START){bgmName='';return quickStart();}bgmName='';bgm('inside');
$('title').style.display='none';G.mode='narr';const n=$('narr');n.style.display='flex';narrI=0;$('narrT').textContent=NARR[0];$('narrT').style.opacity=1;
await new Promise(r=>narrRes=r);await fade(1);n.style.display='none';await goMap('home','start',true);showField(true);await fade(0);G.mode='trans';
const mom=G.map.mom;await wait(600);mom.talking=true;await say(['……起きなさーい！ 朝ごはんできるわよー！'],'ママ');await wait(200);await walkPlayer(0.35,-1.55,0.55);lookAt(player,mom);await wait(250);
await say(['おはよう！ よく眠れた？','ちょっと待っててね、いま目玉焼き焼いてるところだから。'],'ママ');mom.style='face';await wait(600);
await say(['……あ、そうそう。','おじいちゃんが、あなたを呼んでたわよ。','朝ごはん食べたら、隣の緑の屋根の家に行ってらっしゃい。'],'ママ');mom.style='glance';mom.talking=false;G.mode='field';}
$('start').addEventListener('pointerdown',async e=>{e.preventDefault();if(hasSave()&&!started){if(!(await titleConfirm()))return;}startGame(false);});
$('cont').addEventListener('pointerdown',e=>{e.preventDefault();startGame(true);});
// つづきから：保存した場所から再開
async function continueGame(){$('title').style.display='none';await fade(1);const ok=await loadGame();if(!ok){started=false;$('title').style.display='';await fade(0);return;}showField(true);updHud();await fade(0);G.mode='field';const s=readSave();toast('つづきから（'+(s&&s.area||'')+'）',1800);}
function titleConfirm(){return new Promise(res=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
d.innerHTML='<div style="background:#16213f;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:16px;padding:18px;max-width:86vw;font-size:15px;line-height:1.6">はじめから遊ぶと、レポートに書いた続きは<br>次にレポートを書いたときに上書きされます。<br>はじめからにしますか？<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="big" style="font-size:15px;padding:8px 14px" id="tcN">やめる</button><button class="big" style="font-size:15px;padding:8px 14px" id="tcY">はじめから</button></div></div>';
document.body.appendChild(d);d.addEventListener('pointerdown',e=>e.stopPropagation());d.querySelector('#tcY').onclick=()=>{d.remove();res(true);};d.querySelector('#tcN').onclick=()=>{d.remove();res(false);};});}
function titleRefresh(){$('cont').style.display=hasSave()?'':'none';const s=readSave();if(s)$('cont').textContent='つづきから（'+(s.area||'')+'・'+fmtTime(s.playTime||0)+'）';}
titleRefresh();
