(function(){
function mkAny(){const store={};const f=function(){};return new Proxy(f,{
 get(t,k){if(k===Symbol.toPrimitive)return ()=>0;if(k==='then')return undefined;if(k in store)return store[k];const v=mkAny();store[k]=v;return v;},
 set(t,k,v){store[k]=v;return true;},apply(){return mkAny();},construct(){return mkAny();}});}
class Clock{constructor(){this.last=performance.now();this.elapsedTime=0;}getDelta(){const n=performance.now(),d=(n-this.last)/1000;this.last=n;this.elapsedTime+=d;return d;}}
/* 色だけは 本物に 近い 動き（canvas の 模様づくりで 文字の 色コードを 使うため） */
class Color{constructor(c,g,b){this.isColor=true;this.r=this.g=this.b=1;if(b!=null){this.r=c;this.g=g;this.b=b;}else if(c!=null)this.set(c);}
 set(c){if(c&&c.isColor)return this.copy(c);if(typeof c==='string')c=parseInt(c.replace('#','').replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16)||0;return this.setHex(+c||0);}setHex(h){this.r=(h>>16&255)/255;this.g=(h>>8&255)/255;this.b=(h&255)/255;return this;}setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this;}setHSL(h,s,l){return this.setRGB(l,l,l);}
 getHSL(o){o=o||{};o.h=0;o.s=0;o.l=(this.r+this.g+this.b)/3;return o;}clone(){return new Color(this.r,this.g,this.b);}copy(c){this.r=c.r;this.g=c.g;this.b=c.b;return this;}multiplyScalar(k){this.r*=k;this.g*=k;this.b*=k;return this;}multiply(){return this;}lerp(){return this;}offsetHSL(){return this;}convertSRGBToLinear(){return this;}convertLinearToSRGB(){return this;}
 getHex(){const q=v=>Math.max(0,Math.min(255,Math.round(v*255)));return q(this.r)<<16|q(this.g)<<8|q(this.b);}getHexString(){return ('000000'+this.getHex().toString(16)).slice(-6);}}
const cache={Color};
window.THREE=new Proxy({},{get(t,k){if(k==='WebGLRenderer')return function(){const a=mkAny();a.domElement=document.createElement('canvas');return a;};if(k==='Clock')return Clock;if(!cache[k])cache[k]=mkAny();return cache[k];}});
})();
