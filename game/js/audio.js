// audio
/* ---------- audio ---------- */
let AC=null,muted=false,bgmT=null,bgmName='';
let audioPageHidden=document.hidden;

function watchPageVisibility(onChange){
  const visibility=()=>onChange(document.hidden);
  const hide=()=>onChange(true);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',visibility);
  return ()=>{
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',visibility);
  };
}

function syncAudioVisibility(){
  if(!AC||AC.state==='closed')return;
  (audioPageHidden?AC.suspend():AC.resume()).catch(()=>{});
}
watchPageVisibility(hidden=>{
  if(audioPageHidden===hidden)return;
  audioPageHidden=hidden;
  syncAudioVisibility();
});

function note(m,t,d,type,g){if(!AC||muted||audioPageHidden)return;const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+0.01);v.gain.exponentialRampToValueAtTime(0.0008,t+d*0.95);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d);}
/* ---------- BGM（2026-12-22 作り直し：tools/bgm/ で 作曲・演奏した 曲の ファイルを ながす） ----------
   曲の 一覧と 長さは bgm_list.js（tools/bgm/make_bgm.py が 書きだす）。ファイルは くり返し1周＋のりしろ なので、
   なかほどの 0.3秒〜0.3秒＋1周 を くり返すと つなぎ目が 聞こえない。フィールドの 曲は バトルから もどると つづきから 鳴る */
const BGM={bus:null,jbus:null,cur:null,buf:new Map(),wait:new Map(),pos:{},fail:{}};
const BGM_KEEP=['battle','victory'],BGM_FIGHT=/^(battle|trainer|leader|rival|legend|last|kuro|kanbu|kiyoshi|kamen|final|void)$/,BGM_NOPOS=/^(battle|trainer|leader|rival|legend|last|kuro|kanbu|kiyoshi|kamen|final|void|victory|shadow|title)$/;
const bgmVol=()=>({off:0,low:.2,mid:.42,high:.68})[SETV('bgmV','mid')]??.42;
function SETV(k,d){return (typeof SET!=='undefined'&&SET[k])||d;}
function audioInit(){
  if(AC)return AC;
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}
  BGM.bus=AC.createGain();BGM.bus.gain.value=bgmVol();BGM.bus.connect(AC.destination);
  BGM.jbus=AC.createGain();BGM.jbus.gain.value=.5;BGM.jbus.connect(AC.destination);
  if(audioPageHidden)syncAudioVisibility();
  for(const j of BGM_JINGLES)bgmLoad('j_'+j);
  return AC;
}
function bgmVolSet(){if(BGM.bus)BGM.bus.gain.setTargetAtTime(bgmVol(),AC.currentTime,.05);}
function bgmLoad(n){
  if(BGM.buf.has(n)){const b=BGM.buf.get(n);BGM.buf.delete(n);BGM.buf.set(n,b);return Promise.resolve(b);}
  if(BGM.wait.has(n))return BGM.wait.get(n);
  const v=n.startsWith('j_')?BGM_JV:BGM_LIST[n].v;
  const p=fetch('audio/'+n+'.m4a?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})
    .then(d=>new Promise((ok,ng)=>{const q=AC.decodeAudioData(d,ok,ng);if(q&&q.catch)q.catch(ng);}))
    .then(b=>{BGM.wait.delete(n);BGM.buf.set(n,b);bgmTrim();return b;})
    .catch(e=>{BGM.wait.delete(n);BGM.fail[n]=(BGM.fail[n]||0)+1;return null;});
  BGM.wait.set(n,p);return p;
}
// ほどいた 曲は 大きい（1曲 30MB ほど）ので、いまの曲・ひとつ前の曲・野生バトル・勝利 だけ のこす
function bgmTrim(){
  const ks=[...BGM.buf.keys()].filter(k=>!k.startsWith('j_')&&!BGM_KEEP.includes(k)&&k!==bgmName&&!(BGM.cur&&BGM.cur.n===k));
  while(ks.length>1)BGM.buf.delete(ks.shift());
}
function bgmStop(fade){
  const c=BGM.cur;if(!c)return;BGM.cur=null;const t=AC.currentTime;
  if(!BGM_NOPOS.test(c.n))BGM.pos[c.n]=(c.off+t-c.t0)%BGM_LIST[c.n].L;
  c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+fade);
  try{c.s.stop(t+fade+.05);}catch(e){}
}
function bgmPlay(n,b){
  const t=AC.currentTime+.02,L=BGM_LIST[n].L,s=AC.createBufferSource(),g=AC.createGain(),off=(BGM.pos[n]||0)%L,soft=off>0;
  s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+L;
  g.gain.setValueAtTime(soft?0:1,t);if(soft)g.gain.linearRampToValueAtTime(1,t+.8);
  s.connect(g);g.connect(BGM.bus);s.start(t,off);BGM.cur={n,s,g,t0:t,off};
}
function bgm(name){
  if(G.bgmHold&&name!==G.bgmHold)return;/* エンドロールの 間は、マップが 変わっても 曲を 切らない */if(bgmName===name)return;bgmName=name;
  if(!AC)return;
  bgmStop(BGM_FIGHT.test(name)?.12:.6);
  if(muted||!name||!BGM_LIST[name])return;
  bgmLoad(name).then(b=>{
    if(bgmName!==name||muted||BGM.cur)return;
    if(b){bgmPlay(name,b);bgmTrim();for(const k of BGM_KEEP)if(k!==name)bgmLoad(k);}
    else if(BGM.fail[name]<4)setTimeout(()=>{if(bgmName===name&&!BGM.cur){bgmName='';bgm(name);}},4000*BGM.fail[name]);
  });
}
// 短い 曲（回復・道具・レベルアップ など）。鳴っている 間は BGM を 少し 下げる。まだ 読めていなければ false
function jingle(n){
  if(!AC||muted||audioPageHidden)return false;const b=BGM.buf.get('j_'+n);if(!b)return false;
  const s=AC.createBufferSource(),t=AC.currentTime;s.buffer=b;s.connect(BGM.jbus);s.start(t);
  const v=bgmVol(),g=BGM.bus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(v*.3,t,.04);g.setTargetAtTime(v,t+Math.max(.6,b.duration-1.6),.35);return true;
}
// タイトル：音を 出してよいのは 画面に さわってから（ブラウザの きまり）
function titleBgm(){if(typeof G!=='undefined'&&G.mode==='title'&&!window.MAPTOOL&&audioInit()){if(AC.state==='suspended'&&!audioPageHidden)AC.resume().catch(()=>{});bgm('title');}}
addEventListener('pointerdown',titleBgm,{once:true,capture:true});addEventListener('keydown',titleBgm,{once:true,capture:true});
// 通常の命中音と同じノイズを使い、相性に応じて音の帯域と歯切れを変える。
function impactNoise(time,duration,volume,filter){
  const frames=Math.floor(AC.sampleRate*duration);
  const buffer=AC.createBuffer(1,frames,AC.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<frames;i++)data[i]=(Math.random()*2-1)*(1-i/frames);
  const source=AC.createBufferSource(),gain=AC.createGain();
  source.buffer=buffer;
  gain.gain.value=volume;
  if(filter){
    const tone=AC.createBiquadFilter();
    tone.type=filter.type;
    tone.Q.value=filter.q;
    tone.frequency.setValueAtTime(filter.from,time);
    tone.frequency.exponentialRampToValueAtTime(filter.to,time+duration);
    source.connect(tone);
    tone.connect(gain);
  }else{
    source.connect(gain);
  }
  gain.connect(AC.destination);
  source.start(time);
}
function battleImpactSound(eff=1){
  if(eff===1){sfx('hit');return;}
  if(!AC||muted||audioPageHidden)return;
  const t=AC.currentTime;
  if(eff>1){
    // ザ・シュ・シュンッ。短いすき間を置き、着弾と二つの斬撃を聞き分けられるようにする。
    impactNoise(t,.044,.31);
    impactNoise(t+.061,.063,.62,{type:'bandpass',from:6300,to:2150,q:.88});
    impactNoise(t+.139,.099,.65,{type:'bandpass',from:4850,to:950,q:1.02});
    impactNoise(t+.150,.063,.25,{type:'highpass',from:5900,to:2700,q:.72});
  }else{
    // ずずんっ：高域を落とした、少し遅れて重なる二発。
    impactNoise(t,.13,.46,{type:'lowpass',from:760,to:280,q:1.05});
    impactNoise(t+.058,.18,.60,{type:'lowpass',from:490,to:135,q:1.55});
  }
}
const SFX_J={get:'get',win:'win',lvl:'levelUp',levelUp:'levelUp',catch:'catch',badge:'badge',healAll:'heal'};
function sfx(n){if(!AC||muted||audioPageHidden)return;const t=AC.currentTime;
if(SFX_J[n]){if(jingle(SFX_J[n]))return;if(n==='badge')n='get';if(n==='healAll')n='heal';}
if(n==='ok')n='get';
if(n==='lvl'||n==='levelUp'){
  // 短い上昇アルペジオと明るい和音、ベルの余韻。
  const phrase=[[72,0,.18],[76,.08,.18],[79,.16,.20],[84,.25,.25],[88,.37,.48],[72,.37,.42],[79,.37,.42],[96,.49,.35]];
  for(const [m,delay,dur] of phrase){note(m,t+delay,dur,'triangle',m>=88?.045:.055);if(m>=84)note(m+12,t+delay,dur*.65,'sine',.018);}
  return;
}
const seq={sel:[[84,.06]],talk:[[79,.04]],enc:[[60,.08],[64,.08],[67,.08],[72,.08],[76,.08],[79,.2]],win:[[72,.12],[76,.12],[79,.12],[84,.4]],heal:[[72,.1],[76,.1],[79,.1],[84,.1],[88,.3]],lvl:[[76,.1],[79,.1],[84,.1],[88,.4]],get:[[67,.12],[72,.12],[76,.12],[79,.12],[84,.5]],run:[[72,.06],[67,.06],[60,.12]],bump:[[40,.06]],evo:[[60,.15],[64,.15],[67,.15],[72,.15],[64,.15],[67,.15],[72,.15],[76,.15],[67,.15],[72,.15],[76,.15],[79,.3]],lock:[[96,.04],[88,.06]],catch:[[72,.12],[72,.12],[72,.12],[76,.24],[79,.12],[84,.5]],open:[[88,.05],[76,.05]],spray:[[90,.03],[92,.03],[94,.03],[96,.05]]}[n];
if(seq){let x=t;seq.forEach(([m,d])=>{note(m,x,d*1.6,'square',0.06);x+=d;});return;}
if(n==='evoGather'||n==='evoRise'||n==='evoReveal'){
  const phases={
    evoGather:[[48,0,.44],[55,.17,.48],[62,.34,.44],[69,.57,.46],[74,.79,.39]],
    evoRise:[[62,0,.24],[66,.14,.24],[69,.28,.24],[73,.43,.26],[76,.61,.26],[81,.81,.3],[85,1.02,.34],[88,1.25,.46]],
    evoReveal:[[47,0,.38],[59,0,.56],[66,.05,.55],[71,.07,.62],[75,.12,.72],[78,.19,.76],[83,.28,.86],[90,.47,.72]]
  };
  for(const [m,delay,dur] of phases[n])note(m,t+delay/bspd(),dur/bspd(),m<65?'sine':'triangle',m<65?0.09:0.06);
  return;
}
if(n==='hit')impactNoise(t,.18,.25);}

$('mute').onclick=()=>{muted=!muted;SET.mute=muted;saveSettings();$('mute').classList.toggle('off',muted);$('mute').title=muted?'音：オフ':'音：オン';const n=bgmName;bgmName='';if(muted){if(AC)bgmStop(.1);bgmName=n;}else bgm(n);};
