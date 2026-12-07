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

const SONGS={town:{bpm:120,mel:[[76,.5],[79,.5],[84,1],[83,.5],[81,.5],[79,1],[77,.5],[76,.5],[74,.5],[76,.5],[77,1],[79,1],[81,.5],[79,.5],[77,.5],[76,.5],[74,1],[72,.5],[74,.5],[76,2],[79,.5],[81,.5],[83,1],[84,.5],[83,.5],[81,1],[79,.5],[77,.5],[76,.5],[74,.5],[72,2]],bass:[[48,1],[52,1],[55,1],[52,1],[53,1],[57,1],[55,1],[52,1],[50,1],[53,1],[55,1],[59,1],[48,2],[55,2],[48,1],[52,1],[55,1],[57,1],[53,1],[55,1],[48,2]]},
gym:{bpm:138,mel:[[69,.5],[69,.5],[72,.5],[69,.5],[74,.5],[72,.5],[71,1],[69,.5],[69,.5],[72,.5],[74,.5],[76,1],[74,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,.5],[71,.5],[69,1],[67,.5],[69,.5],[71,.5],[72,.5],[71,1],[69,1]],bass:[[45,.5],[45,.5],[52,.5],[45,.5],[45,.5],[45,.5],[52,.5],[45,.5],[43,.5],[43,.5],[50,.5],[43,.5],[41,.5],[41,.5],[48,.5],[41,.5],[40,.5],[40,.5],[47,.5],[40,.5],[45,.5],[45,.5],[52,.5],[45,.5],[45,1]]},
village:{bpm:112,mel:[[72,.5],[76,.5],[79,1],[77,.5],[76,.5],[74,1],[72,.5],[74,.5],[76,.5],[79,.5],[77,2],[76,.5],[77,.5],[79,1],[81,.5],[79,.5],[77,1],[76,.5],[74,.5],[72,.5],[74,.5],[72,2]],bass:[[48,1],[55,1],[53,1],[55,1],[48,1],[55,1],[53,2],[53,1],[60,1],[55,1],[52,1],[53,1],[55,1],[48,2]]},
battle:{bpm:150,mel:[[69,.5],[72,.5],[76,.5],[72,.5],[74,.5],[77,.5],[76,1],[69,.5],[72,.5],[76,.5],[79,.5],[77,.5],[76,.5],[74,1],[71,.5],[74,.5],[77,.5],[74,.5],[76,.5],[79,.5],[81,1],[79,.5],[77,.5],[76,.5],[74,.5],[72,.5],[71,.5],[69,1]],bass:[].concat(Array(8).fill([45,.5]),Array(8).fill([41,.5]),Array(8).fill([43,.5]),Array(4).fill([40,.5]),Array(4).fill([44,.5]))},
beach:{bpm:124,mel:[[72,.5],[76,.5],[79,1],[77,.5],[76,.5],[74,1],[72,.5],[74,.5],[76,1],[72,1],[69,.5],[72,.5],[74,1],[76,.5],[74,.5],[72,2],[79,.5],[81,.5],[79,.5],[76,.5],[77,1],[76,.5],[74,.5],[72,3]],bass:[[48,1],[55,1],[53,1],[55,1],[48,1],[55,1],[57,1],[55,1],[53,1],[57,1],[55,1],[52,1],[53,1],[55,1],[48,2]]},
forest:{bpm:88,mel:[[69,1],[72,.5],[76,.5],[74,1],[72,1],[71,.5],[72,.5],[74,1],[69,2],[67,1],[69,.5],[72,.5],[71,1],[67,1],[64,.5],[67,.5],[69,2.5],[76,.5],[77,1],[76,.5],[74,.5],[72,1],[74,.5],[76,.5],[69,3]],bass:[[45,2],[41,2],[43,2],[45,2],[45,2],[40,2],[41,2],[45,2],[45,2],[41,2],[43,2],[45,2]]},
inside:{bpm:96,mel:[[67,1],[72,1],[71,.5],[69,.5],[67,1],[65,1],[67,.5],[69,.5],[67,2],[64,1],[65,1],[67,.5],[69,.5],[71,1],[72,3]],bass:[[48,2],[53,2],[55,2],[48,2],[45,2],[50,2],[43,2],[48,2]]}};
function note(m,t,d,type,g){if(!AC||muted||audioPageHidden)return;const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+0.01);v.gain.exponentialRampToValueAtTime(0.0008,t+d*0.95);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d);}
function bgm(name){if(bgmName===name)return;bgmName=name;if(bgmT){clearInterval(bgmT);bgmT=null;}if(!AC||!name)return;const s=SONGS[name],sp=60/s.bpm;const tr=[{a:s.mel,i:0,t:AC.currentTime+0.1,ty:'triangle',g:0.07},{a:s.bass,i:0,t:AC.currentTime+0.1,ty:'square',g:0.025}];
bgmT=setInterval(()=>{if(audioPageHidden)return;tr.forEach(k=>{while(k.t<AC.currentTime+0.25){const [m,b]=k.a[k.i];note(m,k.t,b*sp*0.9,k.ty,k.g);k.t+=b*sp;k.i=(k.i+1)%k.a.length;}});},80);}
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
function sfx(n){if(!AC||muted||audioPageHidden)return;const t=AC.currentTime;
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

$('mute').onclick=()=>{muted=!muted;$('mute').classList.toggle('off',muted);$('mute').title=muted?'音：オフ':'音：オン';const n=bgmName;bgmName='';if(!muted)bgm(n);else if(bgmT){clearInterval(bgmT);bgmT=null;}};
