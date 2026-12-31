// title
/* ---------- title & opening ---------- */
// Use a native dialog so mobile keyboards, IME composition and keyboard focus work.
function pickPlayerName(){
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.style.cssText='width:min(88vw,26rem);box-sizing:border-box;border:2px solid #8aaf72;border-radius:16px;background:#f7f4e5;color:#253622;padding:1.25rem;font:inherit';
    dialog.innerHTML='<form method="dialog"><label for="newPlayerName">あなたの名前は？</label><input id="newPlayerName" name="playerName" required maxlength="24" autocomplete="off" style="display:block;box-sizing:border-box;width:100%;margin:1rem 0;padding:.65rem;font-size:18px;background:#fff;color:#243b24;border:2px solid #7fae6a;border-radius:12px"><div style="display:flex;gap:12px"><button type="button" style="min-height:46px;flex:1;border:0;border-radius:12px;font:inherit;font-weight:bold;background:#d9dfcf;color:#2f4a2f">もどる</button><button type="submit" style="min-height:46px;flex:1;border:0;border-radius:12px;font:inherit;font-weight:bold;background:#d9453a;color:#fff">決定</button></div></form>';
    const form=dialog.querySelector('form'), input=form.elements.playerName;
    let name=null;
    dialog.querySelector('button').addEventListener('click',()=>dialog.close());
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const value=normalizePlayerName(input.value);
      if(!value){input.setCustomValidity('名前を入力してください。');input.reportValidity();return;}
      name=value;
      dialog.close();
      resolve(name);
    });
    input.addEventListener('input',()=>input.setCustomValidity(''));
    dialog.addEventListener('close',()=>{dialog.remove();resolve(name);},{once:true});
    document.body.append(dialog);
    dialog.showModal();
    input.focus();
  });
}

/* src を 変えると、ほかの 動画も 同じ 画面で 流せる（裏エンディング）。返り値：'end'・'skip'・'error' */
function playOpening(src,label,hint){
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.id='opening';
    dialog.setAttribute('aria-label',label||'オープニング');
    dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;overflow:hidden';
    const video=document.createElement('video');
    video.playsInline=true;
    video.muted=muted;
    video.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
    const skip=document.createElement('button');
    skip.type='button';
    skip.textContent='スキップ';
    skip.style.cssText='position:absolute;inset:auto max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) auto;padding:10px 16px;border:1px solid #fff;border-radius:8px;background:#222;color:#fff;font:inherit';
    const play=document.createElement('button');
    play.type='button';
    play.textContent='再生';
    play.style.cssText=skip.style.cssText+';inset:50% auto auto 50%;transform:translate(-50%,-50%)';
    let timeout,finished=false,attempt=0;
    function finish(why){
      if(finished)return;
      finished=true;
      stopWatching();
      clearTimeout(timeout);
      video.removeEventListener('timeupdate',resetTimeout);
      video.pause();
      video.removeAttribute('src');
      video.load();
      dialog.remove();
      resolve(why);
    }
    function resetTimeout(){
      clearTimeout(timeout);
      if(!audioPageHidden&&!play.isConnected)timeout=setTimeout(()=>finish('error'),15000);
    }
    function startPlayback(){
      if(finished||audioPageHidden)return;
      const current=++attempt;
      play.remove();
      resetTimeout();
      video.play().catch(err=>{
        if(finished||current!==attempt)return;
        if(err.name!=='NotAllowedError')return finish('error');
        clearTimeout(timeout);
        dialog.append(play);
        play.focus();
      });
    }
    const stopWatching=watchPageVisibility(hidden=>{
      if(hidden){
        // バックグラウンドへの移行で中断された再生要求と待ち時間を無効にする。
        attempt++;
        clearTimeout(timeout);
        video.pause();
      }else if(!play.isConnected&&!finished&&video.paused){
        startPlayback();
      }
    });
    play.addEventListener('click',startPlayback);
    skip.addEventListener('click',()=>finish('skip'));
    dialog.addEventListener('cancel',event=>{event.preventDefault();finish('skip');});
    video.addEventListener('ended',()=>finish('end'));
    video.addEventListener('error',()=>finish('error'));
    video.addEventListener('timeupdate',resetTimeout);
    dialog.append(video,skip);
    if(hint&&innerHeight>innerWidth){const tip=document.createElement('div');tip.textContent='よこ向きに すると 大きく 見られます';tip.style.cssText='position:absolute;left:0;right:0;top:max(24px,env(safe-area-inset-top));text-align:center;color:#cfd8e8;font-size:14px;transition:opacity 1s';dialog.append(tip);setTimeout(()=>{tip.style.opacity=0;},6000);}
    document.body.append(dialog);
    dialog.showModal();
    video.src=src||'video/kusamon3d-opening-v14.mp4';
    startPlayback();
  });
}

let started=false;
async function startGame(cont,data){if(started)return;started=true;try{await DATA_READY;}catch(e){started=false;return;}audioInit();sfx('ok');if(cont&&data){bgmName='';return continueGame(data);}bgmName='';
$('title').style.display='none';G.mode='trans';
bgm('');await playOpening();
await fade(1);await goMap('home','start',true);showField(true);bgm('inside');await fade(0);G.mode='trans';
const mom=G.map.mom;await wait(600);mom.talking=true;await say([G.playerName+'、起きなさーい！ 朝ごはんできるわよー！'],'ママ');await wait(200);await walkPlayer(0.35,-1.55,0.55);lookAt(player,mom);await wait(250);
await say(['おはよう！ よく眠れた？','ちょっと待っててね、いま目玉焼き焼いてるところだから。'],'ママ');mom.style='face';await wait(600);
await say(['……あ、そうそう。','おじいちゃんが、あなたを呼んでたわよ。','朝ごはん食べたら、隣の緑の屋根の家に行ってらっしゃい。'],'ママ');mom.style='glance';mom.talking=false;G.mode='field';}
// タイトルのボタン：データを選んでから始める
let titleBusy=false;
async function titleGo(cont){if(started||titleBusy)return;titleBusy=true;try{if(cont){const a=await pickContinue();if(a){G.slot=a.slot;await startGame(true,a.s);}}else{const i=await pickNew();if(i!=null){const name=await pickPlayerName();if(name){clearSuspend();G.slot=i;G.playerName=name;await startGame(false);}}}}finally{titleBusy=false;}}
// タップを離してから選択画面を開き、同じ操作がセーブ選択に伝わるのを防ぐ。
$('start').addEventListener('click',()=>titleGo(false));
$('cont').addEventListener('click',()=>titleGo(true));
// つづきから：中断データ（あれば）とデータ1〜3から選ぶ。1つしかなければそのまま始める
async function pickContinue(){const sus=readSuspend(),acts=[],opts=[];
if(sus){acts.push({s:sus,slot:sus.slot,sus:true});opts.push(slotLine('中断したところから（データ'+(sus.slot+1)+'）',sus));}
for(let i=0;i<SLOT_N;i++){const s=readSlot(i);if(s){acts.push({s,slot:i});opts.push(slotLine('データ'+(i+1),s));}}
if(!acts.length)return null;if(acts.length===1)return acts[0];
const c=await pickBox('<b>どのデータで 遊びますか？</b>',opts,'もどる');if(c<0)return null;const a=acts[c];
if(!a.sus&&sus){if(!(await confirmBox('中断したデータ（データ'+(sus.slot+1)+'の続き）は 消えます。<br>データ'+(a.slot+1)+'で 始めますか？','始める')))return null;clearSuspend();}return a;}
// はじめから：記録するデータを選ぶ（どれも空なら データ1）
async function pickNew(){const sl=[0,1,2].map(readSlot),sus=readSuspend();if(!sl.some(Boolean)&&!sus)return 0;
const c=await pickBox('<b>どのデータに 記録しますか？</b>',sl.map((s,i)=>slotLine('データ'+(i+1),s)),'もどる');if(c<0)return null;
const warn=[];if(sl[c])warn.push('データ'+(c+1)+'の記録は、次に レポートを書くと 上書きされます。');if(sus)warn.push('中断したデータ（データ'+(sus.slot+1)+'の続き）は 消えます。');
if(warn.length&&!(await confirmBox(warn.join('<br>')+'<br>はじめから 始めますか？','始める')))return null;return c;}
// つづきから：保存した場所から再開
async function continueGame(data){$('title').style.display='none';await fade(1);const ok=await loadGame(data);if(!ok){started=false;$('title').style.display='';await fade(0);return;}showField(true);updHud();await fade(0);G.mode='field';if(G.learnQ?.length){menuOpen('party');await menuLearnQ();}const s=data;toast((data.suspend?'中断したところから':'つづきから')+(s&&s.area?'\n'+s.area:''),1800);await enterLate();}
function titleRefresh(){$('cont').style.display=hasSave()?'':'none';$('opHelp').innerHTML=opHelpHTML('　');}
titleRefresh();
