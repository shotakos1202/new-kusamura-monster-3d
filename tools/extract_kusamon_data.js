const vm=require('vm'),fs=require('fs');
const src=fs.readFileSync('/home/claude/shotakos1202/kusamura-monster/src/game.js','utf8');
function P(name){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='length')return 0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k==='toString'||k==='valueOf')return()=>'';return P(name+'.'+String(k));},set(){return true},apply(){return P(name+'()')},construct(){return P('new '+name)},has(){return true}});}
const ctx={console,Math,JSON,Date,Object,Array,String,Number,Boolean,RegExp,Map,Set,Symbol,Promise,parseInt,parseFloat,isNaN,Infinity,NaN,Error,Uint8Array,Uint8ClampedArray,Float32Array,Int16Array,ArrayBuffer,setTimeout:()=>0,clearTimeout:()=>0,setInterval:()=>0,clearInterval:()=>0,requestAnimationFrame:()=>0,cancelAnimationFrame:()=>0};
ctx.window=ctx;ctx.self=ctx;ctx.globalThis=ctx;
for(const k of ['document','navigator','localStorage','sessionStorage','location','Image','AudioContext','webkitAudioContext','performance','screen','history','fetch','matchMedia','innerWidth','innerHeight','devicePixelRatio','addEventListener','removeEventListener','alert','confirm','prompt','OffscreenCanvas','indexedDB','caches','Notification','visualViewport','getComputedStyle','HTMLElement','Event','CustomEvent','URL','Blob','FileReader','TextEncoder','TextDecoder','crypto','btoa','atob','speechSynthesis','SpeechSynthesisUtterance','Audio','ResizeObserver','MutationObserver','DOMParser','XMLHttpRequest','WebSocket','firebase','gtag'])ctx[k]=P(k);
ctx.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
vm.createContext(ctx);
let body=src.replace(/\}\)\(\);\s*$/,'');body=body.replace(/^\(\(\)=>\{/,'');let code='(()=>{'+body+'\n;globalThis.__OUT={SP:typeof SP!=="undefined"?SP:null,MV:typeof MV!=="undefined"?MV:null,DEX:typeof DEX!=="undefined"?DEX:null,TN:typeof TN!=="undefined"?TN:null,MAPS:typeof MAPS!=="undefined"?MAPS:null};})();';
try{vm.runInContext(code,ctx,{timeout:20000});}catch(e){console.log('ERR',String(e).slice(0,300));}
const O=ctx.__OUT;if(!O){console.log('no out');process.exit()}
const strip=o=>{const r={};for(const k in o){const v=o[k];if(k==='spr')continue;if(typeof v==='function')continue;r[k]=v;}return r;};
const sp={};for(const k in O.SP)sp[k]=strip(O.SP[k]);
const mv={};for(const k in O.MV){const v=O.MV[k];mv[k]={};for(const kk in v)if(typeof v[kk]!=='function'&&typeof v[kk]!=='object'||Array.isArray(v[kk]))mv[k][kk]=v[kk];}
fs.writeFileSync('/tmp/ex/data.json',JSON.stringify({SP:sp,MV:mv,DEX:O.DEX,TN:O.TN},null,1));
console.log('SP',Object.keys(sp).length,'MV',Object.keys(mv).length,'DEX',O.DEX&&O.DEX.length);
console.log(JSON.stringify(sp.hinokon),JSON.stringify(sp.kazekirio));
const M=O.MAPS;if(M){const k=Object.keys(M);console.log('maps',k.length);const m=M[k[1]];console.log(k[1],Object.keys(m));
const hab={};for(const id of k){const mm=M[id];if(typeof mm.wild!=='function')continue;for(let y=0;y<(mm.h||40);y++)for(let x=0;x<(mm.w||40);x++){let l;try{l=mm.wild(x,y);}catch(e){continue;}if(!Array.isArray(l))continue;l.forEach(e=>{if(!e||!sp[e[0]])return;const r=(hab[e[0]]=hab[e[0]]||{});const nm=mm.name||id;const o=(r[nm]=r[nm]||[99,0]);o[0]=Math.min(o[0],e[1]);o[1]=Math.max(o[1],e[2]);});}}
const H=hab;fs.writeFileSync('/tmp/ex/hab.json',JSON.stringify(H,null,0));console.log('hab',Object.keys(H).length,JSON.stringify(H.piyotto));}
