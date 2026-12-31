// guard：画面が 黒い まま 止まった ときの 安全網（2026-12-31 オーナー「暗転したまま 戻らない」）
// ふだんは 何も しない。話の とちゅうで エラーが 出た とき・25秒 以上 黒い まま なにも 起きない ときだけ、明るく して 歩ける ように もどす
const GUARD={n:0,max:25,t:null};
const guardBlack=()=>+$('fade').style.opacity===1;
function guardBusy(){if(document.hidden||!G.map||G.mode==='title'||G.mode==='narr'||dlg.open||menu||B.on||MENU.open||document.querySelector('dialog[open]'))return true;return [...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);}
function guardFix(why){errLog(new Error('止まったので もどした：'+why+' '+G.mapName+' '+G.mode),'guard');GUARD.n=0;try{if(CINE.on)cineEnd();}catch(e){errLog(e,'guard');}
  G.map.shot=null;G.map.kzRun=0;G.holdEnter=false;player.grp.visible=true;player.st.faceT=null;showField(true);$('wipe').style.display='none';$('fade').style.transition='';fade(0);kfEnd();updHud();}
function guardTick(){if(!guardBlack()||guardBusy()){GUARD.n=0;return;}if(++GUARD.n>=GUARD.max)guardFix('暗転');}
setInterval(guardTick,1000);
/* 話の とちゅうの エラー：3秒 待っても 動けない ままなら もどす */
addEventListener('unhandledrejection',()=>{clearTimeout(GUARD.t);GUARD.t=setTimeout(()=>{if(guardBusy()||G.mode==='field'&&!guardBlack())return;guardFix('エラー');},3000);});
