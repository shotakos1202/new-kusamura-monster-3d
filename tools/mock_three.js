(function(){
function mkAny(){const store={};const f=function(){};return new Proxy(f,{
 get(t,k){if(k===Symbol.toPrimitive)return ()=>0;if(k==='then')return undefined;if(k in store)return store[k];const v=mkAny();store[k]=v;return v;},
 set(t,k,v){store[k]=v;return true;},apply(){return mkAny();},construct(){return mkAny();}});}
class Clock{constructor(){this.last=performance.now();this.elapsedTime=0;}getDelta(){const n=performance.now(),d=(n-this.last)/1000;this.last=n;this.elapsedTime+=d;return d;}}
const cache={};
window.THREE=new Proxy({},{get(t,k){if(k==='WebGLRenderer')return function(){const a=mkAny();a.domElement=document.createElement('canvas');return a;};if(k==='Clock')return Clock;if(!cache[k])cache[k]=mkAny();return cache[k];}});
})();
