// core
const $=id=>document.getElementById(id);
const stage=$('stage');
if(!window.THREE){document.body.insertAdjacentHTML('beforeend','<div class="box" style="position:fixed;left:10%;right:10%;top:40%;padding:16px;z-index:99">3Dの読み込みに失敗しました。ページを再読み込みしてください。</div>');throw new Error('three');}
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;stage.appendChild(R.domElement);
const fieldScene=new THREE.Scene(),battleScene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(38,1,0.1,200),bcam=new THREE.PerspectiveCamera(40,1,0.1,200);
let W=1,H=1,camK=1;
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H);cam.aspect=bcam.aspect=W/H;camK=Math.pow(Math.max(1,0.95/(W/H)),0.7);bcam.fov=W/H<0.8?52:40;
// Fold7を開いた縦画面（ほぼ正方形の縦長）：少し引いて、横向きのときと同じくらいの見え方にする
const a=W/H;if(Math.min(W,H)>=700&&a>=0.8&&a<1){camK=Math.max(camK,1/a);bcam.fov=2*Math.atan(Math.tan(20*Math.PI/180)/a)*180/Math.PI;}
// Fold7を開いた画面（縦も横も）：フィールドのカメラをもう少し引く（2026-12-07 実機で近く感じたため）
if(Math.min(W,H)>=700&&a>=0.8&&a<1.3)camK*=1.18;cam.updateProjectionMatrix();bcam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,flatShading:true,roughness:0.85},o||{}));
function tex(w,h,fn,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;}
function noise(g,w,h,b,cs,d){g.fillStyle=b;g.fillRect(0,0,w,h);for(let i=0;i<w*h*(d||0.35);i++){g.fillStyle=cs[Math.floor(Math.random()*cs.length)];g.fillRect(Math.floor(Math.random()*w),Math.floor(Math.random()*h),1,1);}}
function mk(geo,mat,x,y,z,par,cast){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast!==false;m.receiveShadow=true;if(par)par.add(m);return m;}
const BX=(a,b,c)=>new THREE.BoxGeometry(a,b,c),SP=(r,a,b)=>new THREE.SphereGeometry(r,a||8,b||6),CY=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||8),CO=(r,h,s)=>new THREE.ConeGeometry(r,h,s||6);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clock=new THREE.Clock();
const tweens=[];function tween(d,fn){return new Promise(res=>tweens.push({t:0,d,fn,res}));}
const bspd=()=>{const v=(typeof B!=='undefined'&&B.on&&typeof SET!=='undefined')?+SET.bspd:1;return v>=1&&v<=3?v:1;};const wait=ms=>new Promise(r=>setTimeout(r,ms/bspd()));
