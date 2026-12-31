// save: セーブ／ロード、図鑑の記録、プレイ時間、エリア名、自動セーブ
function normalizePlayerName(value){
  return typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,12).join(''):'';
}
const SAVE_KEY='ksm3d_save_v1';
// ゲーム状態の追加分（お金・図鑑・ボックス・訪れた場所・設定）
Object.assign(G,{playerName:'',money:3000,dex:{seen:{},caught:{}},box:[],visited:{},playTime:0,savedAt:0,lastHeal:{map:'home',spawn:'mom'},area:''});
const SET={bspd:1,se:true,bgm:true,tspd:'mid',gfx:'auto',bgmV:'mid'};
// 文字の速さ（会話の1コマ＝28ミリ秒あたりに出す文字数）
const TEXT_SPD={slow:1,mid:2,fast:4,max:999};
try{Object.assign(SET,JSON.parse(localStorage.getItem('ksm3d_settings')||'{}'));}catch(e){}
if(SET.mute){muted=true;$('mute').classList.add('off');$('mute').title='音：オフ';}/* 音の オフを つぎも おぼえておく */
function saveSettings(){try{localStorage.setItem('ksm3d_settings',JSON.stringify(SET));}catch(e){}}
// 図鑑
function dexSeen(id){if(id&&MON[id])G.dex.seen[id]=1;}
function dexCaught(id){if(id&&MON[id]){G.dex.seen[id]=1;G.dex.caught[id]=1;}}
function dexSyncTeam(){G.team.concat(G.box).forEach(m=>dexCaught(m.id));}
/* 151体目（ミナモリ）は、出会うまで 図鑑に のせない */function dexList(){return DEX.filter(id=>id!=='minamori'||G.dex.seen[id]);}
function dexCount(){const L=dexList(),s=L.filter(id=>G.dex.seen[id]).length,c=L.filter(id=>G.dex.caught[id]).length;return {s,c,all:L.length};}
// いまいるエリアの名前（村の地図の北側は1ばんどうろ）
function areaName(){const p=player.grp.position,sub=G.map?.subareas?.find(a=>inR(a.r,p.x,p.z));if(sub)return sub.name;const n=G.mapName;if(n==='home'||n==='elder')return 'とよっちょむら';if(n==='village')return player.grp.position.z<-15.2?'1ばんどうろ':'とよっちょむら';if(n==='route')return '1ばんどうろ';return areaAt(G.map,player.grp.position.x,player.grp.position.z);}
const TOWNS={'とよっちょむら':1,'ハナサキタウン':1,'セセラギシティ':1,'ミライポート':1,'ユノハマシティ':1,'タカネシティ':1,'オオアミシティ':1,'ぼうそうむら':1,'カモガワシティ':1,'チャンピオンスタジアム':1};
function fmtTime(s){s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h+'時間'+String(m).padStart(2,'0')+'分';}
// セーブデータ
function packMon(m){return {id:m.id,lv:m.lv,exp:Math.floor(m.exp),hp:Math.ceil(m.hp),moves:m.moves.slice(),st:m.st||null,nick:m.nick||null,ot:m.ot||null,fr:m.fr==null?40:m.fr};}
function unpackMon(o){if(!MON[o.id])return null;const m=newMon(o.id,o.lv);m.exp=o.exp||m.exp;if(Array.isArray(o.moves)&&o.moves.length)m.moves=o.moves.filter(k=>MV[k]).slice(0,4);m.hp=Math.max(0,Math.min(stat(m).hp,o.hp==null?stat(m).hp:o.hp));m.st=o.st||null;if(o.nick)m.nick=o.nick;if(o.ot)m.ot=o.ot;if(o.fr!=null)m.fr=o.fr;return m;}
function snapshot(){const p=player.grp.position;return {v:1,playerName:G.playerName,team:G.team.map(packMon),box:G.box.map(packMon),bag:Object.assign({},G.bag),bagOrder:(G.bagOrder||[]).slice(),money:G.money,flags:G.flags,dex:G.dex,visited:G.visited,playTime:G.playTime,lastHeal:G.lastHeal,
  pos:{map:G.mapName,x:+p.x.toFixed(2),z:+p.z.toFixed(2),r:+player.grp.rotation.y.toFixed(3)},area:areaName(),savedAt:Date.now(),fieldDrops:G.fieldDrops||null,dropMem:G.dropMem||null,learnQ:(G.learnQ||[]).map(q=>({index:G.team.indexOf(q.m),id:q.id,learned:!!q.learned})).filter(q=>q.index>=0)};}
// ---------- セーブデータ：3つ（データ1〜3）＋中断データ ----------
// G.slot＝いま遊んでいるデータの番号（0〜2）。レポートと町の自動セーブはここに書く。
// 中断データ：アプリが裏に回ったり閉じられたりしたとき自動で記録。どのデータの続きかを slot に持つ。レポートを書くと消える。
const SLOT_N=3,SLOT_KEY=i=>'ksm3d_save_s'+i,SUS_KEY='ksm3d_suspend';G.slot=null;
(()=>{try{const o=localStorage.getItem(SAVE_KEY);if(o){if(!localStorage.getItem(SLOT_KEY(0)))localStorage.setItem(SLOT_KEY(0),o);localStorage.removeItem(SAVE_KEY);}}catch(e){}})();/* 前の1つだけのセーブは データ1 へ */
function readKey(k){try{const s=JSON.parse(localStorage.getItem(k)||'null');return s&&s.v===1&&Array.isArray(s.team)?s:null;}catch(e){return null;}}
function readSlot(i){return readKey(SLOT_KEY(i));}
function readSuspend(){const s=readKey(SUS_KEY);return s&&s.slot>=0&&s.slot<SLOT_N?s:null;}
function clearSuspend(){try{localStorage.removeItem(SUS_KEY);}catch(e){}}
function deleteSlot(i){try{localStorage.removeItem(SLOT_KEY(i));}catch(e){}const s=readSuspend();if(s&&s.slot===i)clearSuspend();}
function hasSave(){if(readSuspend())return true;for(let i=0;i<SLOT_N;i++)if(readSlot(i))return true;return false;}
function readSave(){return G.slot==null?null:readSlot(G.slot);}
// データの説明（場所・プレイ時間・ずかん・記録した日時）
function slotInfo(s){if(!s)return '';const d=new Date(s.savedAt||0);return (s.area||'')+'　'+fmtTime(s.playTime||0)+'　ずかん '+Object.keys((s.dex&&s.dex.caught)||{}).length+'　'+(d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function slotLine(label,s){return '<span style="text-align:left;line-height:1.4"><b>'+label+'</b><br><span class="msub">'+(s?slotInfo(s):'（あき）')+'</span></span>';}
// 中断セーブ：画面が裏に回ったとき・閉じるとき（遊んでいる最中だけ）
let battleSuspendCheckpoint=null;
// バトル中の中断は開始直前へ戻す。経験値・捕獲・報酬の途中状態を保存しない。
function beginBattleSuspend(){battleSuspendCheckpoint=JSON.parse(JSON.stringify(snapshot()));}
function endBattleSuspend(){battleSuspendCheckpoint=null;}
function suspendSave(){if(G.devScene||G.noSuspend||!G.team.length||G.slot==null||G.mode==='title'||G.mode==='narr')return;try{const s=battleSuspendCheckpoint?JSON.parse(JSON.stringify(battleSuspendCheckpoint)):snapshot();s.slot=G.slot;s.suspend=1;localStorage.setItem(SUS_KEY,JSON.stringify(s));}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')suspendSave();});addEventListener('pagehide',suspendSave);
function saveGame(kind){if(!G.team.length||G.mode==='title')return false;if(G.devScene){if(kind==='manual')toast('シナリオワープ中は 記録しません（タイトルから始め直すと元に戻ります）',2200);return false;}if(G.slot==null)G.slot=0;try{const s=snapshot();localStorage.setItem(SLOT_KEY(G.slot),JSON.stringify(s));clearSuspend();G.savedAt=s.savedAt;if(kind==='auto')toast('自動でレポートしました',1100);return true;}catch(e){toast('レポートを書けませんでした（空き容量を確認してください）',2500);return false;}}
/* 読みこんだ あと、明るく なってから、その 場所の「着いた とき」の 話を はじめる */
async function enterLate(){const mp=G.map;if(mp&&mp.onEnter&&G.mode==='field')await mp.onEnter();}
async function loadGame(s){s=s||readSave();if(!s)return false;
  G.playerName=normalizePlayerName(s.playerName);
  battleSuspendCheckpoint=null;G.team=s.team.map(unpackMon).filter(Boolean);G.learnQ=(s.learnQ||[]).filter(q=>G.team[q.index]&&MV[q.id]).map(q=>({m:G.team[q.index],id:q.id,learned:!!q.learned}));G.box=(s.box||[]).map(unpackMon).filter(Boolean);G.bag=Object.assign({},s.bag);G.bagOrder=(s.bagOrder||[]).slice();bagFix();G.money=s.money||0;G.flags=Object.assign({items:{}},s.flags);
  G.dex={seen:Object.assign({},s.dex&&s.dex.seen),caught:Object.assign({},s.dex&&s.dex.caught)};G.visited=Object.assign({},s.visited);G.playTime=s.playTime||0;G.lastHeal=s.lastHeal||G.lastHeal;G.savedAt=s.savedAt||0;dexSyncTeam();if(boatFix())setTimeout(()=>toast('「かんいボート」が バッグに 入った！ 海は ボートで わたれる',3200),1800);
  const pos=s.pos||{map:'village',x:0,z:0,r:0};G.fieldDrops=s.fieldDrops||null;G.dropMem=s.dropMem&&s.dropMem.map&&s.dropMem.a?JSON.parse(JSON.stringify(s.dropMem)):null;G.restoringDrops=true;G.holdEnter=true;/* 着いた ときの 話は、明るく なってから（enterLate） */try{await goMap(BUILD[pos.map]?pos.map:'village','title',true);}finally{G.restoringDrops=false;G.holdEnter=false;}
  if(BUILD[pos.map]){player.grp.position.set(pos.x,0,pos.z);player.grp.rotation.y=pos.r||0;player.st.y=null;camT.copy(player.grp.position);}
  G.area=areaName();refreshFieldDrops(dropArea(),true);return true;}
// 引き継ぎコード（セーブデータを文字にして書き出す／読み込む）
function exportCode(){const s=JSON.stringify(snapshot());return 'KSM3D1.'+btoa(unescape(encodeURIComponent(s)));}
function importCode(code){try{code=(code||'').trim();if(!code.startsWith('KSM3D1.'))return null;const s=JSON.parse(decodeURIComponent(escape(atob(code.slice(7)))));return s&&s.v===1&&Array.isArray(s.team)?s:null;}catch(e){return null;}}
// エリアが変わったら名前を出し、町なら自動セーブ
let areaBannerT=null;
function showAreaBanner(name){let b=$('areaBan');if(!b){document.body.insertAdjacentHTML('beforeend','<div id="areaBan"></div>');b=$('areaBan');}b.textContent=name;b.classList.remove('show');void b.offsetWidth;b.classList.add('show');clearTimeout(areaBannerT);areaBannerT=setTimeout(()=>b.classList.remove('show'),2200);}
function areaTick(dt){if(G.mode==='title'||G.mode==='narr'||!G.team.length)return;G.playTime+=dt;if(G.mode!=='field')return;const a=areaName();if(a&&a!==G.area){const first=!G.visited[a];G.visited[a]=1;const prev=G.area;G.area=a;if(G.fieldDrops?.key!==G.mapName+':'+dropArea()&&!G.map.interior)refreshFieldDrops(dropArea());if(prev)showAreaBanner(a);if(prev&&TOWNS[a])saveGame('auto');}}
// 負けたとき：所持金の5分の1を失う
function losePenalty(){const lost=Math.floor(G.money/5);G.money-=lost;return lost;}
