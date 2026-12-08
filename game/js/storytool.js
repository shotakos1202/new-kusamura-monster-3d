// storytool：ストーリー管理ツール（storytool.html 専用・見るだけ）
// 物語・人物・ひみつ・未決は js/story_plan.js（チャットで決めて Claude が更新）、台本とフラグは js/story_index.js（ビルド時にゲームのコードから自動で作る）
// 「ここから遊ぶ」は index.html?scn=場面番号&s=相棒 を開き、開発モードのシナリオワープでその場面から始める（今のセーブデータは上書きしない）
(function(){
const P=STORY_PLAN,IX=(typeof STORY_INDEX!=='undefined')?STORY_INDEX:{blocks:[],flags:{}};
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dyn=s=>esc(s).replace(/〈…〉/g,'<span class="dyn">〈…〉</span>');
const ST={done:'実装済み',plan:'予定',idea:'案'};
const TABS=[['story','物語'],['script','台本'],['people','人物'],['secret','ひみつ'],['open','未決']];
const S={tab:'story',area:'',q:'',showSecret:false};
try{const o=JSON.parse(localStorage.getItem('ksm3d_storytool')||'{}');Object.assign(S,{tab:o.tab||'story',area:o.area||''});if(o.st)$('stSt').value=o.st;}catch(e){}
const save=()=>{try{localStorage.setItem('ksm3d_storytool',JSON.stringify({tab:S.tab,area:S.area,st:$('stSt').value}));}catch(e){}};
const TR_AREA={r1:'1ばんどうろ',hs:'ハナサキタウン',r2:'2ばんどうろ',fo:'まよいのもり',r3:'3ばんどうろ',sg:'セセラギシティ',bc:'セセラギビーチ'};
function tabs(){$('stTabs').innerHTML=TABS.map(([k,n])=>'<button class="stTab'+(S.tab===k?' on':'')+'" data-tab="'+k+'">'+n+'</button>').join('');$('stStarter').style.display=S.tab==='story'?'':'none';}
function playLink(i){const sc=(typeof DEV_SCN!=='undefined')&&DEV_SCN[i];if(!sc)return'';return'<a class="play" target="_blank" rel="noopener" href="index.html?scn='+i+'&s='+encodeURIComponent($('stSt').value)+'" title="'+esc(sc.n)+'">ここから遊ぶ ▶</a>';}
function story(){const all=P.chapters.flatMap(c=>c.scenes),cnt=k=>all.filter(s=>s.st===k).length;
  let h='<div class="sum"><span class="pill done">実装済み '+cnt('done')+'</span><span class="pill plan">予定 '+cnt('plan')+'</span><span class="pill idea">案 '+cnt('idea')+'</span><span class="note">更新 '+esc(P.updated)+'</span></div>';
  h+='<div class="card"><details><summary>基本方針</summary><ul>'+P.policy.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></details></div>';
  h+=P.chapters.map(c=>'<div class="card"><h2>'+esc(c.n)+'</h2><p class="flow">'+esc(c.flow)+'</p>'+c.scenes.map(s=>'<div class="scene"><span class="pill '+s.st+'">'+ST[s.st]+'</span><div><div class="t">'+esc(s.t)+'</div><div class="w">'+esc(s.where||'')+'</div></div><div>'+(s.scn!=null?playLink(s.scn):'')+'</div>'+(s.sum?'<div class="s">'+esc(s.sum)+'</div>':'')+'</div>').join('')+'</div>').join('');
  h+='<p class="note">「ここから遊ぶ」は新しいタブでゲームを開き、その場面の手持ち・バッジ・フラグで始めます。今のセーブデータは上書きしません。</p>';return h;}
// 「el に話しかけたとき」のような場面名は、その場面で話す人の名前に置きかえる
const ctxName=(b,list)=>{const m=/^(\w+) に話しかけたとき$/.exec(b.c||'');if(!m)return b.c||'';const w=(list.find(x=>x.c===b.c&&x.w&&!/〈…〉/.test(x.w))||{}).w;return w?w+'に話しかけたとき':'人に話しかけたとき';};
function script(){const areas=[...new Set(IX.blocks.map(b=>b.a))];if(!areas.includes(S.area)&&S.area!=='トレーナー')S.area='';
  let h='<input id="stQ" type="search" placeholder="セリフ・名前で探す" value="'+esc(S.q)+'">';
  h+='<div class="chips"><button class="chip'+(S.area===''?' on':'')+'" data-area="">すべて</button>'+areas.map(a=>'<button class="chip'+(S.area===a?' on':'')+'" data-area="'+esc(a)+'">'+esc(a)+'</button>').join('')+'<button class="chip'+(S.area==='トレーナー'?' on':'')+'" data-area="トレーナー">トレーナーのセリフ</button></div>';
  const q=S.q.trim(),hit=t=>!q||String(t).includes(q),mk=t=>{let s=dyn(t);if(q)s=s.split(esc(q)).join('<span class="mark">'+esc(q)+'</span>');return s;};
  let n=0;
  if(S.area!=='トレーナー'){const groups={};IX.blocks.forEach(b=>{if(S.area&&b.a!==S.area)return;if(q&&!b.l.some(hit)&&!hit(b.w)&&!hit(b.c))return;(groups[b.a]=groups[b.a]||[]).push(b);});
    for(const a in groups){h+='<div class="card"><h2>'+esc(a)+'</h2>';let last='',lastW='';groups[a].forEach(b=>{n++;const head=b.c!==last;last=b.c;
      h+='<div class="blk">'+(head?'<div class="ctx">'+esc(ctxName(b,groups[a]))+'</div>':'')+(b.k==='choose'?'<div>'+b.l.map(t=>'<span class="opt">'+mk(t)+'</span>').join('')+'</div>':(b.w?'<div class="who">'+mk(b.w)+'</div>':'')+b.l.map(t=>'<div class="ln">'+mk(t)+'</div>').join(''))+'</div>';});h+='</div>';}}
  if((S.area===''||S.area==='トレーナー')&&typeof TRAINERS!=='undefined'){const g={};for(const id in TRAINERS){const T=TRAINERS[id],txt=[T.cls,T.name].concat(T.pre||[],[T.win||''],T.after||[]);if(q&&!txt.some(hit))continue;const a=TR_AREA[id.split('_')[0]]||'その他';(g[a]=g[a]||[]).push([id,T]);}
    for(const a in g){h+='<div class="card"><h2>トレーナー：'+esc(a)+'</h2>'+g[a].map(([id,T])=>{n++;return'<div class="blk"><div class="who">'+mk(T.cls+'の '+T.name)+' <span class="ctx">'+esc(id)+'</span></div>'+(T.pre||[]).map(t=>'<div class="ln">'+mk(t)+'</div>').join('')+(T.win?'<div class="ctx">負けたとき</div><div class="ln">'+mk(T.win)+'</div>':'')+((T.after||[]).length?'<div class="ctx">勝ったあと</div>'+T.after.map(t=>'<div class="ln">'+mk(t)+'</div>').join(''):'')+'</div>';}).join('')+'</div>';}}
  if(!n)h+='<div class="card">見つかりませんでした</div>';
  h+='<p class="note">ゲームのコードから自動で集めた台本です（ビルドのたびに最新）。名前などが入るところは〈…〉で表しています。</p>';return h;}
function people(){return P.people.map(g=>'<div class="card"><h2>'+esc(g.g)+'</h2>'+g.list.map(p=>'<div class="blk"><div class="t"><b>'+esc(p.n)+'</b></div><div>'+esc(p.d)+'</div>'+(p.ex?'<div class="ex">'+esc(p.ex)+'</div>':'')+'</div>').join('')+'</div>').join('');}
function secret(){if(!S.showSecret)return'<div class="card warn"><h2>ネタバレ注意</h2><p>物語の核心（プレイヤーには最終バトルまで秘密の内容）です。</p><button class="btn" data-reveal="1">表示する</button></div>';
  return'<div class="card"><h2>物語の核心</h2><ul>'+P.secrets.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div><div class="card"><h2>伏線</h2>'+P.hints.map(x=>'<div class="scene"><span class="pill '+x.st+'">'+ST[x.st]+'</span><div><div>'+esc(x.t)+'</div><div class="w">'+esc(x.where)+'</div></div><div></div></div>').join('')+'</div>';}
function open(){const fl=IX.flags||{};
  return'<div class="card"><h2>これから考えること</h2><ul>'+P.open.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>'+
  '<div class="card"><h2>決定ログ</h2><ul>'+P.log.slice().reverse().map(([d,t])=>'<li><span class="ctx">'+esc(d)+'</span> '+esc(t)+'</li>').join('')+'</ul></div>'+
  '<div class="card"><details><summary>ゲームで使っているフラグ（'+Object.keys(fl).length+'）</summary><div class="flags" style="margin-top:6px">'+Object.keys(fl).map(k=>'<div><code>'+esc(k)+'</code> <span class="ctx">'+esc(fl[k].join('・'))+'</span></div>').join('')+'</div></details></div>';}
function render(){tabs();const f={story,script,people,secret,open}[S.tab]||story;$('stM').innerHTML=f();save();
  const q=$('stQ');if(q){q.oninput=()=>{S.q=q.value;const pos=q.selectionStart;render();const q2=$('stQ');q2.focus();try{q2.setSelectionRange(pos,pos);}catch(e){}};}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){S.tab=t.dataset.tab;render();scrollTo(0,0);return;}
  const a=e.target.closest('[data-area]');if(a){S.area=a.dataset.area;render();return;}
  if(e.target.closest('[data-reveal]')){S.showSecret=true;render();}});
$('stSt').onchange=()=>render();
render();
})();
