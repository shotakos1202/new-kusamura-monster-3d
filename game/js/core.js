// エラーの記録：画面の左上に小さく出し、最後の20件を localStorage（ksm3d_errlog）に残す。同じエラーは1回だけ表示する
const ERRS=[],ERR_SEEN=new Set();
function errLog(e,where){try{const msg=String(e&&e.message||e),st=String(e&&e.stack||'').split('\n').slice(0,3).join(' / ').replace(/https?:\/\/[^ )]*\//g,''),key=where+msg;console.error('[err]',where,e);
  if(ERR_SEEN.has(key))return;ERR_SEEN.add(key);ERRS.push({t:new Date().toISOString(),where,msg,st});while(ERRS.length>20)ERRS.shift();try{localStorage.setItem('ksm3d_errlog',JSON.stringify(ERRS));}catch(_){}
  let box=document.getElementById('errBox');if(!box){box=document.createElement('div');box.id='errBox';box.style.cssText='position:fixed;left:4px;top:4px;max-width:70vw;z-index:9999;font:11px/1.35 sans-serif;color:#fff;background:rgba(160,20,30,.82);padding:4px 7px;border-radius:6px;pointer-events:auto;white-space:pre-wrap;word-break:break-all';box.onclick=()=>box.remove();document.body.appendChild(box);}
  box.textContent='エラー（'+where+'）：'+msg+'\n'+st.slice(0,220)+'\n（タップで閉じる）';}catch(_){}}
window.addEventListener('error',ev=>errLog(ev.error||ev.message,'error'));window.addEventListener('unhandledrejection',ev=>errLog(ev.reason,'promise'));
// core
const $=id=>document.getElementById(id);
const stage=$('stage');
if(!window.THREE){document.body.insertAdjacentHTML('beforeend','<div class="box" style="position:fixed;left:10%;right:10%;top:40%;padding:16px;z-index:99">3Dの読み込みに失敗しました。ページを再読み込みしてください。</div>');throw new Error('three');}
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.debug.checkShaderErrors=new URLSearchParams(location.search).has('shaderlog');/* 材質の 準備の たびに GPUの 返事を 待たない（待つと 一瞬 止まる）。?shaderlog で 確認あり */stage.appendChild(R.domElement);
const fieldScene=new THREE.Scene(),battleScene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(38,1,0.1,200),bcam=new THREE.PerspectiveCamera(40,1,0.1,200);
let W=1,H=1,camK=1;
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H);cam.aspect=bcam.aspect=W/H;camK=Math.pow(Math.max(1,0.95/(W/H)),0.7);bcam.fov=W/H<0.8?52:40;
// Fold7を開いた縦画面（ほぼ正方形の縦長）：少し引いて、横向きのときと同じくらいの見え方にする
const a=W/H;if(Math.min(W,H)>=700&&a>=0.8&&a<1){camK=Math.max(camK,1/a);bcam.fov=2*Math.atan(Math.tan(20*Math.PI/180)/a)*180/Math.PI;}
// Fold7を開いた画面（縦も横も）：フィールドのカメラをもう少し引く（2026-12-07 実機で近く感じたため）
if(Math.min(W,H)>=700&&a>=0.8&&a<1.3)camK*=1.18;cam.updateProjectionMatrix();bcam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const lin=c=>typeof c==='number'?new THREE.Color(c).convertSRGBToLinear():c;/* 0xRRGGBB（見たままの色）→ 光の計算用の色。THREE.Color を渡したときは変換ずみとみなす */
const M=(c,o)=>{const m=new THREE.MeshStandardMaterial(Object.assign({flatShading:true,roughness:0.85},o||{},{color:lin(c)},o&&o.emissive!=null?{emissive:lin(o.emissive)}:{}));return typeof lkAuto==='function'?lkAuto(m,c,o):m;};
function tex(w,h,fn,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.magFilter=w>=128?THREE.LinearFilter:THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;}
function noise(g,w,h,b,cs,d){g.fillStyle=b;g.fillRect(0,0,w,h);for(let i=0;i<w*h*(d||0.35);i++){g.fillStyle=cs[Math.floor(Math.random()*cs.length)];g.fillRect(Math.floor(Math.random()*w),Math.floor(Math.random()*h),1,1);}}
function mk(geo,mat,x,y,z,par,cast){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast!==false;m.receiveShadow=true;if(par)par.add(m);return m;}
const BX=(a,b,c)=>new THREE.BoxGeometry(a,b,c),SP=(r,a,b)=>new THREE.SphereGeometry(r,a||8,b||6),CY=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||8),CO=(r,h,s)=>new THREE.ConeGeometry(r,h,s||6);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clock=new THREE.Clock();
const tweens=[];function tween(d,fn){return new Promise(res=>tweens.push({t:0,d,fn,res}));}
const bspd=()=>{const v=(typeof B!=='undefined'&&B.on&&typeof SET!=='undefined')?+SET.bspd:1;return v>=1&&v<=3?v:1;};const wait=ms=>new Promise(r=>setTimeout(r,ms/bspd()));
